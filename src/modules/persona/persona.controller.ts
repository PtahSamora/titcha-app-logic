import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { PersonaService } from './persona.service';

@Controller('api/persona')
export class PersonaController {
  constructor(private readonly personaService: PersonaService) {}

  @Post()
  create(@Body() data: any) {
    return this.personaService.create(data);
  }

  @Get()
  findAll() {
    return this.personaService.findAll();
  }

  @Post(':id/test')
  testPersona(@Param('id') id: string, @Body() body: { testPrompt: string }) {
    return this.personaService.testPersona(id, body.testPrompt);
  }
}
