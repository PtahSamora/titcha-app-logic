import { config as dotenvConfig } from 'dotenv';

// Load environment variables
dotenvConfig();

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  aiGatewayUrl: string;
  openaiApiKey: string;
  llmModel: string;
  jwtSecret: string;
  jwtExpiration: string;
  logLevel: string;
}

function validateEnv(): EnvConfig {
  const requiredVars = ['DATABASE_URL', 'AI_GATEWAY_URL', 'OPENAI_API_KEY', 'JWT_SECRET'];

  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      throw new Error(`Missing required environment variable: ${varName}`);
    }
  }

  return {
    port: parseInt(process.env.PORT || '5100', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    databaseUrl: process.env.DATABASE_URL!,
    aiGatewayUrl: process.env.AI_GATEWAY_URL!,
    openaiApiKey: process.env.OPENAI_API_KEY!,
    llmModel: process.env.LLM_MODEL || 'gpt-4o-mini',
    jwtSecret: process.env.JWT_SECRET!,
    jwtExpiration: process.env.JWT_EXPIRATION || '7d',
    logLevel: process.env.LOG_LEVEL || 'debug',
  };
}

export const envConfig = validateEnv();
