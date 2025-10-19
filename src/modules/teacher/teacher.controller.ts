import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { TeacherService } from './teacher.service';

@Controller('api/teacher')
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Post()
  create(@Body() data: any) {
    return this.teacherService.create(data);
  }

  @Get()
  findAll(@Query() filters: any) {
    return this.teacherService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.teacherService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.teacherService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.teacherService.delete(id);
  }
}
