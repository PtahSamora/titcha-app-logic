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
