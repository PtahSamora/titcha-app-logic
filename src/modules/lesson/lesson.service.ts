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
