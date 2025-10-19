# Node App-Logic Implementation Guide

This guide contains all the code needed to complete the NestJS App-Logic service.

## Setup Steps

1. **Install dependencies:**
```bash
cd node-app-logic
npm install
```

2. **Create `.env` file:**
```bash
cp .env.example .env
# Edit .env with your actual values
```

3. **Setup database:**
```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. **Create log directory:**
```bash
mkdir logs
```

5. **Start the service:**
```bash
npm run start:dev
```

## Files to Create

### 1. src/services/jwt.service.ts

```typescript
import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { envConfig } from '../config/env.config';

@Injectable()
export class JwtService {
  constructor(private readonly jwtService: NestJwtService) {}

  sign(payload: any): string {
    return this.jwtService.sign(payload, {
      secret: envConfig.jwtSecret,
      expiresIn: envConfig.jwtExpiration,
    });
  }

  verify(token: string): any {
    try {
      return this.jwtService.verify(token, { secret: envConfig.jwtSecret });
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  decode(token: string): any {
    return this.jwtService.decode(token);
  }
}
```

### 2. src/services/aiGatewayClient.ts

```typescript
import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { envConfig } from '../config/env.config';
import { AppLogger } from './logger';

@Injectable()
export class AiGatewayClient {
  private client: AxiosInstance;

  constructor(private readonly logger: AppLogger) {
    this.client = axios.create({
      baseURL: envConfig.aiGatewayUrl,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async callOcr(file: Express.Multer.File, metadata: any) {
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('file', file.buffer, file.originalname);
    Object.keys(metadata).forEach(key => formData.append(key, metadata[key]));

    const startTime = Date.now();
    try {
      const response = await this.client.post('/api/ocr', formData, {
        headers: formData.getHeaders(),
      });
      const latency = Date.now() - startTime;
      this.logger.log(`OCR call completed in ${latency}ms`);
      return response.data;
    } catch (error) {
      this.logger.error('OCR call failed', error.message);
      throw error;
    }
  }

  async callEmbed(data: any) {
    const startTime = Date.now();
    try {
      const response = await this.client.post('/api/embed', data);
      const latency = Date.now() - startTime;
      this.logger.log(`Embed call completed in ${latency}ms`);
      return response.data;
    } catch (error) {
      this.logger.error('Embed call failed', error.message);
      throw error;
    }
  }

  async callSearch(params: any) {
    const startTime = Date.now();
    try {
      const response = await this.client.get('/api/search', { params });
      const latency = Date.now() - startTime;
      this.logger.log(`Search call completed in ${latency}ms`);
      return response.data;
    } catch (error) {
      this.logger.error('Search call failed', error.message);
      throw error;
    }
  }
}
```

### 3. src/services/llmService.ts

```typescript
import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { envConfig } from '../config/env.config';
import { AppLogger } from './logger';

@Injectable()
export class LlmService {
  private openai: OpenAI;

  constructor(private readonly logger: AppLogger) {
    this.openai = new OpenAI({ apiKey: envConfig.openaiApiKey });
  }

  async generateResponse(prompt: string, options: any = {}): Promise<string> {
    const startTime = Date.now();
    try {
      const response = await this.openai.chat.completions.create({
        model: options.model || envConfig.llmModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 1500,
      });

      const latency = Date.now() - startTime;
      this.logger.log(`LLM call completed in ${latency}ms`, 'LlmService');

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      this.logger.error('LLM generation failed', error.message, 'LlmService');
      throw error;
    }
  }
}
```

### 4. src/services/promptBuilder.ts

```typescript
import { Injectable } from '@nestjs/common';

export interface PromptContext {
  teacher: any;
  student: any;
  topic: string;
  goal?: string;
  additionalContext?: string;
}

@Injectable()
export class PromptBuilder {
  buildLessonPrompt(context: PromptContext): string {
    const { teacher, student, topic, goal, additionalContext } = context;

    let prompt = `You are ${teacher.name}, a ${teacher.style} ${teacher.subject} teacher`;

    if (teacher.tone) {
      prompt += ` with a ${teacher.tone} tone`;
    }

    if (teacher.language && teacher.language !== 'English') {
      prompt += `. You can communicate in ${teacher.language}`;
    }

    prompt += `.\\n\\nYou're tutoring ${student.name}, a ${student.grade} student`;

    if (student.school) {
      prompt += ` from ${student.school}`;
    }

    prompt += ` who learns best through ${student.learningLevel} methods`;

    if (student.preferredTone) {
      prompt += ` and prefers ${student.preferredTone} communication`;
    }

    prompt += `.\\n\\n`;

    if (goal) {
      prompt += `Your goal: ${goal}\\n\\n`;
    }

    prompt += `Topic: ${topic}\\n\\n`;

    if (additionalContext) {
      prompt += `Additional Context: ${additionalContext}\\n\\n`;
    }

    prompt += `Please provide a clear, engaging explanation suitable for this learner. Include examples and encourage understanding.`;

    return prompt;
  }

  buildAssessmentPrompt(content: string, rubric?: string): string {
    let prompt = `Please evaluate the following student work:\\n\\n${content}\\n\\n`;

    if (rubric) {
      prompt += `Use this rubric for evaluation:\\n${rubric}\\n\\n`;
    }

    prompt += `Provide:\\n1. A score (0-100)\\n2. Detailed feedback\\n3. Strengths\\n4. Areas for improvement`;

    return prompt;
  }
}
```

### 5. src/middleware/auth.guard.ts

```typescript
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '../services/jwt.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');

    try {
      const payload = this.jwtService.verify(token);
      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

### 6. src/modules/student/student.service.ts

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

@Injectable()
export class StudentService {
  async create(data: any) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return prisma.student.create({ data });
  }

  async findAll(filters?: any) {
    return prisma.student.findMany({ where: filters });
  }

  async findOne(id: string) {
    return prisma.student.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return prisma.student.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.student.delete({ where: { id } });
  }

  async getProgress(studentId: string) {
    const lessons = await prisma.lessonLog.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    return { studentId, lessonCount: lessons.length, recentLessons: lessons };
  }
}
```

### 7. src/modules/student/student.controller.ts

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { StudentService } from './student.service';

@Controller('api/student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  create(@Body() data: any) {
    return this.studentService.create(data);
  }

  @Get()
  findAll(@Query() filters: any) {
    return this.studentService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.studentService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.studentService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.studentService.delete(id);
  }

  @Get(':id/progress')
  getProgress(@Param('id') id: string) {
    return this.studentService.getProgress(id);
  }
}
```

### 8. src/modules/student/student.module.ts

```typescript
import { Module } from '@nestjs/common';
import { StudentController } from './student.controller';
import { StudentService } from './student.service';

@Module({
  controllers: [StudentController],
  providers: [StudentService],
  exports: [StudentService],
})
export class StudentModule {}
```

### 9. Teacher Module (Similar to Student)

Create these files with similar structure:
- `src/modules/teacher/teacher.service.ts`
- `src/modules/teacher/teacher.controller.ts`
- `src/modules/teacher/teacher.module.ts`

Replace `student` with `teacher` and use `prisma.teacher` instead.

### 10. src/modules/lesson/lesson.service.ts

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { LlmService } from '../../services/llmService';
import { PromptBuilder } from '../../services/promptBuilder';
import { AppLogger } from '../../services/logger';

const prisma = new PrismaClient();

@Injectable()
export class LessonService {
  constructor(
    private readonly llmService: LlmService,
    private readonly promptBuilder: PromptBuilder,
    private readonly logger: AppLogger,
  ) {}

  async generateLesson(data: { studentId: string; teacherId: string; topic: string; goal?: string }) {
    const startTime = Date.now();

    // Fetch student and teacher
    const [student, teacher] = await Promise.all([
      prisma.student.findUnique({ where: { id: data.studentId } }),
      prisma.teacher.findUnique({ where: { id: data.teacherId } }),
    ]);

    if (!student || !teacher) {
      throw new Error('Student or Teacher not found');
    }

    // Build prompt
    const prompt = this.promptBuilder.buildLessonPrompt({
      student,
      teacher,
      topic: data.topic,
      goal: data.goal,
    });

    this.logger.log(`Generated prompt for lesson: ${data.topic}`);

    // Call LLM
    const content = await this.llmService.generateResponse(prompt);

    const duration = Date.now() - startTime;

    // Save lesson log
    const lessonLog = await prisma.lessonLog.create({
      data: {
        studentId: data.studentId,
        teacherId: data.teacherId,
        topic: data.topic,
        content,
        prompt,
        llmModel: 'gpt-4o-mini',
        duration,
      },
    });

    return { success: true, lessonLog, content, duration: `${duration}ms` };
  }

  async getHistory(filters: any) {
    return prisma.lessonLog.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
      include: { student: true, teacher: true },
    });
  }
}
```

### 11. src/modules/lesson/lesson.controller.ts

```typescript
import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { LessonService } from './lesson.service';

@Controller('api/lesson')
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Post('generate')
  generate(@Body() data: { studentId: string; teacherId: string; topic: string; goal?: string }) {
    return this.lessonService.generateLesson(data);
  }

  @Get('history')
  getHistory(@Query() filters: any) {
    return this.lessonService.getHistory(filters);
  }
}
```

### 12. src/modules/lesson/lesson.module.ts

```typescript
import { Module } from '@nestjs/common';
import { LessonController } from './lesson.controller';
import { LessonService } from './lesson.service';
import { LlmService } from '../../services/llmService';
import { PromptBuilder } from '../../services/promptBuilder';
import { AppLogger } from '../../services/logger';

@Module({
  controllers: [LessonController],
  providers: [LessonService, LlmService, PromptBuilder, AppLogger],
})
export class LessonModule {}
```

### 13. src/modules/persona/persona.service.ts

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { LlmService } from '../../services/llmService';

const prisma = new PrismaClient();

@Injectable()
export class PersonaService {
  constructor(private readonly llmService: LlmService) {}

  async create(data: any) {
    return prisma.persona.create({ data });
  }

  async findAll() {
    return prisma.persona.findMany();
  }

  async testPersona(id: string, testPrompt: string) {
    const persona = await prisma.persona.findUnique({ where: { id } });
    if (!persona) throw new Error('Persona not found');

    const prompt = `${persona.description}\\n\\n${testPrompt}`;
    const response = await this.llmService.generateResponse(prompt);

    return { persona, testPrompt, response };
  }
}
```

### 14. src/app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { StudentModule } from './modules/student/student.module';
import { TeacherModule } from './modules/teacher/teacher.module';
import { LessonModule } from './modules/lesson/lesson.module';
import { PersonaModule } from './modules/persona/persona.module';
import { AppLogger } from './services/logger';
import { JwtService } from './services/jwt.service';
import { AiGatewayClient } from './services/aiGatewayClient';
import { envConfig } from './config/env.config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      secret: envConfig.jwtSecret,
      signOptions: { expiresIn: envConfig.jwtExpiration },
    }),
    StudentModule,
    TeacherModule,
    LessonModule,
    PersonaModule,
  ],
  providers: [AppLogger, JwtService, AiGatewayClient],
})
export class AppModule {}
```

### 15. src/main.ts

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AppLogger } from './services/logger';
import { envConfig } from './config/env.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new AppLogger(),
  });

  app.useGlobalPipes(new ValidationPipe());
  app.enableCors();

  const logger = app.get(AppLogger);

  await app.listen(envConfig.port);

  logger.log('='.repeat(60));
  logger.log('App Logic Service Starting...');
  logger.log('='.repeat(60));
  logger.log(`Environment: ${envConfig.nodeEnv}`);
  logger.log(`Server listening on port: ${envConfig.port}`);
  logger.log(`AI Gateway URL: ${envConfig.aiGatewayUrl}`);
  logger.log(`LLM Model: ${envConfig.llmModel}`);
  logger.log('='.repeat(60));
}

bootstrap();
```

## Quick Start

```bash
# Install
npm install

# Setup database
cp .env.example .env
# Edit .env with your values
npx prisma generate
npx prisma migrate dev --name init

# Run
mkdir logs
npm run start:dev
```

## API Endpoints

- `POST /api/student` - Create student
- `GET /api/student` - List students
- `GET /api/student/:id` - Get student
- `GET /api/student/:id/progress` - Get student progress
- `POST /api/teacher` - Create teacher
- `POST /api/lesson/generate` - Generate lesson
- `GET /api/lesson/history` - Get lesson history
- `POST /api/persona` - Create persona
- `GET /api/persona` - List personas
- `POST /api/persona/:id/test` - Test persona

The service will be available at http://localhost:5100
