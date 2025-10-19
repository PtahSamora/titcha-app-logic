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
