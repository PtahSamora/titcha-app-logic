import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

@Injectable()
export class TeacherService {
  async create(data: any) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return prisma.teacher.create({ data });
  }

  async findAll(filters?: any) {
    return prisma.teacher.findMany({ where: filters });
  }

  async findOne(id: string) {
    return prisma.teacher.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return prisma.teacher.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.teacher.delete({ where: { id } });
  }
}
