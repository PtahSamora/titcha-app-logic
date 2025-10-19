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
