import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { envConfig } from '../config/env.config';
import { AppLogger } from './logger';

@Injectable()
export class AiGatewayClient {
  private client: AxiosInstance;

  constructor(private readonly logger: AppLogger) {
    this.client = axios.create({
      baseURL: envConfig.aiGatewayUrl,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async callOcr(file: any, metadata: any) {
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('file', file.buffer, file.originalname);
    Object.keys(metadata).forEach(key => formData.append(key, metadata[key]));

    const startTime = Date.now();
    try {
      const response = await this.client.post('/api/ocr', formData, {
        headers: formData.getHeaders(),
      });
      const latency = Date.now() - startTime;
      this.logger.log(`OCR call completed in ${latency}ms`);
      return response.data;
    } catch (error) {
      this.logger.error('OCR call failed', error.message);
      throw error;
    }
  }

  async callEmbed(data: any) {
    const startTime = Date.now();
    try {
      const response = await this.client.post('/api/embed', data);
      const latency = Date.now() - startTime;
      this.logger.log(`Embed call completed in ${latency}ms`);
      return response.data;
    } catch (error) {
      this.logger.error('Embed call failed', error.message);
      throw error;
    }
  }

  async callSearch(params: any) {
    const startTime = Date.now();
    try {
      const response = await this.client.get('/api/search', { params });
      const latency = Date.now() - startTime;
      this.logger.log(`Search call completed in ${latency}ms`);
      return response.data;
    } catch (error) {
      this.logger.error('Search call failed', error.message);
      throw error;
    }
  }
}
