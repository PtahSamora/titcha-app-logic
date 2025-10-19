import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AppLogger } from './services/logger';
import { envConfig } from './config/env.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new AppLogger(),
  });

  app.useGlobalPipes(new ValidationPipe());
  app.enableCors();

  const logger = app.get(AppLogger);

  await app.listen(envConfig.port);

  logger.log('='.repeat(60));
  logger.log('App Logic Service Starting...');
  logger.log('='.repeat(60));
  logger.log(`Environment: ${envConfig.nodeEnv}`);
  logger.log(`Server listening on port: ${envConfig.port}`);
  logger.log(`AI Gateway URL: ${envConfig.aiGatewayUrl}`);
  logger.log(`LLM Model: ${envConfig.llmModel}`);
  logger.log('='.repeat(60));
}

bootstrap();
