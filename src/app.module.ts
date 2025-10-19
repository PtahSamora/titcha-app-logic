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
