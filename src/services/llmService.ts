import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { envConfig } from '../config/env.config';
import { AppLogger } from './logger';

@Injectable()
export class LlmService {
  private openai: OpenAI;

  constructor(private readonly logger: AppLogger) {
    this.openai = new OpenAI({ apiKey: envConfig.openaiApiKey });
  }

  async generateResponse(prompt: string, options: any = {}): Promise<string> {
    const startTime = Date.now();
    try {
      const response = await this.openai.chat.completions.create({
        model: options.model || envConfig.llmModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 1500,
      });

      const latency = Date.now() - startTime;
      this.logger.log(`LLM call completed in ${latency}ms`, 'LlmService');

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      this.logger.error('LLM generation failed', error.message, 'LlmService');
      throw error;
    }
  }
}
