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

    const prompt = `${persona.description}\n\n${testPrompt}`;
    const response = await this.llmService.generateResponse(prompt);

    return { persona, testPrompt, response };
  }
}
