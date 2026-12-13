import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import type { SignOptions } from 'jsonwebtoken';

dotenv.config({ quiet: true });

const requiredEnvVars = [
  'MONGO_URL',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'NODE_ENV',
] as const;

const PLACEHOLDER_VALUES: Record<string, string[]> = {
  MONGO_URL: ['your_mongo_url'],
  JWT_SECRET: ['your_jwt_secret', 'your_jwt_password'],
  JWT_REFRESH_SECRET: ['your_jwt_refresh_secret', 'your_jwt1_password'],
};

export const validateEnv = (): void => {
  const issues: string[] = [];
  const hasEnvFile = fs.existsSync(path.resolve(process.cwd(), '.env'));

  for (const envVar of requiredEnvVars) {
    const rawValue = process.env[envVar]?.trim();

    if (!rawValue) {
      issues.push(`${envVar}: missing`);
      continue;
    }

    const placeholders = PLACEHOLDER_VALUES[envVar];
    if (placeholders?.includes(rawValue)) {
      issues.push(`${envVar}: still set to example placeholder`);
      continue;
    }

    if (envVar === 'MONGO_URL' && !/^mongodb(\+srv)?:\/\//i.test(rawValue)) {
      issues.push('MONGO_URL: must start with mongodb:// or mongodb+srv://');
    }
  }

  if (issues.length > 0) {
    if (!hasEnvFile) {
      console.error('Configuration error: .env file not found and required environment variables are not set.');
    } else {
      console.error('Configuration error: Environment variables are not properly configured.');
    }
    for (const issue of issues) {
      console.error(`  - ${issue}`);
    }
    console.error(
      hasEnvFile
        ? 'Update .env with valid values and restart.'
        : 'Copy .env.example to .env, set valid values, and restart.'
    );
    process.exit(1);
  }
};

const PORT = parseInt(process.env.PORT || '4000', 10);
const API_PREFIX = process.env.API_PREFIX || '/api/v1';

export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  API_PREFIX: string;
  MONGO_URL: string;
  MONGO_MAX_POOL_SIZE: number;
  MONGO_SERVER_SELECTION_TIMEOUT: number;
  MONGO_SOCKET_TIMEOUT: number;
  JWT_SECRET: string;
  JWT_EXPIRE: SignOptions['expiresIn'];
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRE: SignOptions['expiresIn'];
  ALLOWED_ORIGINS: string[];
  BCRYPT_SALT_ROUNDS: number;
  BODY_PARSER_LIMIT: string;
  COMPRESSION_THRESHOLD: number;
  COMPRESSION_LEVEL: number;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  RATE_LIMIT_AUTH_WINDOW_MS: number;
  RATE_LIMIT_AUTH_MAX: number;
  RATE_LIMIT_SLOW_DOWN_DELAY_AFTER: number;
  RATE_LIMIT_SLOW_DOWN_MAX_DELAY: number;
  LOG_LEVEL: string;
  FRONTEND_URL: string;
  MONGO_MAX_RETRIES: number;
  MONGO_RETRY_DELAY_MS: number;
  TEST_BASE_URL: string;
  TEST_TIMEOUT_MS: number;
  TEST_REQUEST_DELAY_MS: number;
  TEST_RATE_LIMIT_MAX_ATTEMPTS: number;
}

export const env: EnvConfig = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT,
  API_PREFIX,

  MONGO_URL: process.env.MONGO_URL || '',
  MONGO_MAX_POOL_SIZE: parseInt(process.env.MONGO_MAX_POOL_SIZE || '10', 10),
  MONGO_SERVER_SELECTION_TIMEOUT: parseInt(process.env.MONGO_SERVER_SELECTION_TIMEOUT || '5000', 10),
  MONGO_SOCKET_TIMEOUT: parseInt(process.env.MONGO_SOCKET_TIMEOUT || '45000', 10),

  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRE: (process.env.JWT_EXPIRE || '24h') as SignOptions['expiresIn'],
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || '',
  JWT_REFRESH_EXPIRE: (process.env.JWT_REFRESH_EXPIRE || '30d') as SignOptions['expiresIn'],

  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim())
    : [`http://localhost:${PORT}`, 'http://localhost:5173'],

  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
  BODY_PARSER_LIMIT: process.env.BODY_PARSER_LIMIT || '10kb',
  COMPRESSION_THRESHOLD: parseInt(process.env.COMPRESSION_THRESHOLD || '1024', 10),
  COMPRESSION_LEVEL: parseInt(process.env.COMPRESSION_LEVEL || '6', 10),

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  RATE_LIMIT_AUTH_WINDOW_MS: parseInt(process.env.RATE_LIMIT_AUTH_WINDOW_MS || '900000', 10),
  RATE_LIMIT_AUTH_MAX: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '5', 10),
  RATE_LIMIT_SLOW_DOWN_DELAY_AFTER: parseInt(process.env.RATE_LIMIT_SLOW_DOWN_DELAY_AFTER || '50', 10),
  RATE_LIMIT_SLOW_DOWN_MAX_DELAY: parseInt(process.env.RATE_LIMIT_SLOW_DOWN_MAX_DELAY || '20000', 10),

  LOG_LEVEL: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'error' : 'debug'),
  FRONTEND_URL: process.env.FRONTEND_URL || process.env.VITE_BACKEND_URL || 'http://localhost:5173',

  MONGO_MAX_RETRIES: parseInt(process.env.MONGO_MAX_RETRIES || '5', 10),
  MONGO_RETRY_DELAY_MS: parseInt(process.env.MONGO_RETRY_DELAY_MS || '2000', 10),

  TEST_BASE_URL: process.env.TEST_BASE_URL || `http://localhost:${PORT}${API_PREFIX}`,
  TEST_TIMEOUT_MS: parseInt(process.env.TEST_TIMEOUT_MS || '5000', 10),
  TEST_REQUEST_DELAY_MS: parseInt(process.env.TEST_REQUEST_DELAY_MS || '100', 10),
  TEST_RATE_LIMIT_MAX_ATTEMPTS: parseInt(process.env.TEST_RATE_LIMIT_MAX_ATTEMPTS || '6', 10),
};
