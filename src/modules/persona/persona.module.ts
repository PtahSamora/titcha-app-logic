import { Module } from '@nestjs/common';
import { PersonaController } from './persona.controller';
import { PersonaService } from './persona.service';
import { LlmService } from '../../services/llmService';
import { AppLogger } from '../../services/logger';

@Module({
  controllers: [PersonaController],
  providers: [PersonaService, LlmService, AppLogger],
})
export class PersonaModule {}
