import type { ScaffoldConfig } from '../types.js';

export const renderPackageJson = (config: ScaffoldConfig): string => {
  const dependencies: Record<string, string> = {
    compression: '^1.7.4',
    cors: '^2.8.5',
    dotenv: '^17.2.3',
    express: '^5.1.0',
    helmet: '^8.0.0',
    morgan: '^1.10.0',
    'node-fetch': '^3.3.2',
    'xss-clean': '^0.1.3',
  };

  const isJs = config.language === 'js';

  const devDependencies: Record<string, string> = isJs
    ? {
        nodemon: '^3.1.11',
      }
    : {
        '@types/compression': '^1.7.5',
        '@types/cors': '^2.8.17',
        '@types/express': '^5.0.0',
        '@types/morgan': '^1.9.9',
        '@types/node': '^22.10.2',
        tsx: '^4.19.2',
        typescript: '^5.7.2',
      };

  if (config.database === 'mongodb') {
    dependencies['express-mongo-sanitize'] = '^2.2.0';
    dependencies.mongoose = '^8.19.4';
  } else {
    dependencies.pg = '^8.13.1';
    if (!isJs) {
      devDependencies['@types/pg'] = '^8.11.10';
    }
    if (config.pgProvider === 'supabase') {
      dependencies['@supabase/supabase-js'] = '^2.49.1';
    }
  }

  if (config.auth) {
    dependencies.bcryptjs = '^2.4.3';
    dependencies.jsonwebtoken = '^9.0.2';
    if (!isJs) {
      devDependencies['@types/bcryptjs'] = '^2.4.6';
      devDependencies['@types/jsonwebtoken'] = '^9.0.7';
    }
  }

  if (config.rateLimit) {
    dependencies['express-rate-limit'] = '^7.4.1';
    dependencies['express-slow-down'] = '^2.0.1';
  }

  const sortRecord = (rec: Record<string, string>): Record<string, string> =>
    Object.fromEntries(Object.entries(rec).sort(([a], [b]) => a.localeCompare(b)));

  const dbLabel =
    config.database === 'mongodb'
      ? 'MongoDB'
      : config.pgProvider === 'supabase'
        ? 'PostgreSQL (Supabase)'
        : 'PostgreSQL (Neon)';

  const langLabel = isJs ? 'JavaScript' : 'TypeScript';

  const scripts: Record<string, string> = isJs
    ? {
        start: 'node src/server.js',
        dev: 'nodemon src/server.js',
        test: 'node test/test-server.js',
        'test:security': 'bash test/security-tests.sh',
        lint: 'eslint src/**/*.js',
        format: 'prettier --write src/**/*.js',
      }
    : {
        build: 'tsc',
        start: 'node dist/server.js',
        dev: 'tsx watch src/server.ts',
        typecheck: 'tsc --noEmit && tsc -p tsconfig.test.json --noEmit',
        test: 'tsx test/test-server.ts',
        'test:security': 'bash test/security-tests.sh',
        lint: 'eslint src/**/*.ts',
        format: 'prettier --write src/**/*.ts',
      };

  const pkg = {
    name: config.projectName,
    version: '1.0.0',
    description: `Production-ready Node.js ${langLabel} backend with Express and ${dbLabel}`,
    main: isJs ? 'src/server.js' : 'dist/server.js',
    type: 'module',
    scripts,
    keywords: ['express', config.database, isJs ? 'javascript' : 'typescript', 'backend', 'api'],
    author: '',
    license: 'ISC',
    dependencies: sortRecord(dependencies),
    devDependencies: sortRecord(devDependencies),
    engines: {
      node: '>=18.0.0',
      npm: '>=9.0.0',
    },
  };

  return JSON.stringify(pkg, null, 2) + '\n';
};

export const renderEnvExample = (config: ScaffoldConfig): string => {
  const lines: string[] = [
    '# Server settings',
    'NODE_ENV=development',
    'PORT=4000',
    'API_PREFIX=/api/v1',
  ];

  if (config.rateLimit) {
    lines.push(
      '',
      '# Rate limiting settings',
      `RATE_LIMIT_MAX_REQUESTS=${config.globalRateLimitMax}`,
      `RATE_LIMIT_AUTH_MAX=${config.authRateLimitMax}`
    );
  }

  if (config.auth) {
    lines.push(
      '',
      '# JWT settings',
      'JWT_SECRET=your_jwt_secret',
      'JWT_REFRESH_SECRET=your_jwt_refresh_secret'
    );
  }

  if (config.database === 'mongodb') {
    lines.push(
      '',
      '# MongoDB settings',
      'MONGO_URL=mongodb://localhost:27017/backend_db',
      'MONGO_MAX_RETRIES=5',
      'MONGO_RETRY_DELAY_MS=2000'
    );
  } else if (config.pgProvider === 'neon') {
    lines.push(
      '',
      '# Neon PostgreSQL settings',
      'DATABASE_URL=postgresql://user:password@ep-example.us-east-2.aws.neon.tech/neondb?sslmode=verify-full',
      'DATABASE_SSL=true',
      'DB_MAX_RETRIES=5',
      'DB_RETRY_DELAY_MS=2000'
    );
  } else {
    lines.push(
      '',
      '# Supabase PostgreSQL settings',
      'DATABASE_URL=postgresql://postgres.projectref:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=verify-full',
      'DATABASE_SSL=true',
      'DB_MAX_RETRIES=5',
      'DB_RETRY_DELAY_MS=2000',
      '# Optional Supabase client credentials',
      '# SUPABASE_URL=https://projectref.supabase.co',
      '# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key'
    );
  }

  lines.push(
    '',
    '# Test settings',
    'TEST_BASE_URL=http://localhost:4000/api/v1',
    'TEST_TIMEOUT_MS=5000',
    'TEST_REQUEST_DELAY_MS=100'
  );

  if (config.rateLimit) {
    lines.push(`TEST_RATE_LIMIT_MAX_ATTEMPTS=${config.authRateLimitMax + 1}`);
  }

  return lines.join('\n') + '\n';
};

export const renderEnvTs = (config: ScaffoldConfig): string => {
  const isMongo = config.database === 'mongodb';
  const isSupabase = config.database === 'postgresql' && config.pgProvider === 'supabase';
  const requiredVars = [isMongo ? "'MONGO_URL'" : "'DATABASE_URL'"];
  if (config.auth) {
    requiredVars.push("'JWT_SECRET'", "'JWT_REFRESH_SECRET'");
  }
  requiredVars.push("'NODE_ENV'");

  const imports = config.auth
    ? `import fs from 'fs';\nimport path from 'path';\nimport dotenv from 'dotenv';\nimport type { SignOptions } from 'jsonwebtoken';`
    : `import fs from 'fs';\nimport path from 'path';\nimport dotenv from 'dotenv';`;

  const jwtInterfaceFields = config.auth
    ? `  JWT_SECRET: string;\n  JWT_EXPIRE: SignOptions['expiresIn'];\n  JWT_REFRESH_SECRET: string;\n  JWT_REFRESH_EXPIRE: SignOptions['expiresIn'];\n  BCRYPT_SALT_ROUNDS: number;\n`
    : '';

  const rateLimitInterfaceFields = config.rateLimit
    ? `  RATE_LIMIT_WINDOW_MS: number;\n  RATE_LIMIT_MAX_REQUESTS: number;\n  RATE_LIMIT_AUTH_WINDOW_MS: number;\n  RATE_LIMIT_AUTH_MAX: number;\n  RATE_LIMIT_SLOW_DOWN_DELAY_AFTER: number;\n  RATE_LIMIT_SLOW_DOWN_MAX_DELAY: number;\n  TEST_RATE_LIMIT_MAX_ATTEMPTS: number;\n`
    : '';

  const dbInterfaceFields = isMongo
    ? `  MONGO_URL: string;\n  MONGO_MAX_POOL_SIZE: number;\n  MONGO_SERVER_SELECTION_TIMEOUT: number;\n  MONGO_SOCKET_TIMEOUT: number;\n  MONGO_MAX_RETRIES: number;\n  MONGO_RETRY_DELAY_MS: number;\n`
    : `  DATABASE_URL: string;\n  DATABASE_SSL: boolean;\n  DB_MAX_POOL_SIZE: number;\n  DB_IDLE_TIMEOUT_MS: number;\n  DB_CONNECTION_TIMEOUT_MS: number;\n  DB_MAX_RETRIES: number;\n  DB_RETRY_DELAY_MS: number;\n${
        isSupabase ? `  SUPABASE_URL: string;\n  SUPABASE_SERVICE_ROLE_KEY: string;\n` : ''
      }`;

  const dbConfigFields = isMongo
    ? `  MONGO_URL: process.env.MONGO_URL || '',\n  MONGO_MAX_POOL_SIZE: parseInt(process.env.MONGO_MAX_POOL_SIZE || '10', 10),\n  MONGO_SERVER_SELECTION_TIMEOUT: parseInt(process.env.MONGO_SERVER_SELECTION_TIMEOUT || '5000', 10),\n  MONGO_SOCKET_TIMEOUT: parseInt(process.env.MONGO_SOCKET_TIMEOUT || '45000', 10),\n  MONGO_MAX_RETRIES: parseInt(process.env.MONGO_MAX_RETRIES || '5', 10),\n  MONGO_RETRY_DELAY_MS: parseInt(process.env.MONGO_RETRY_DELAY_MS || '2000', 10),\n`
    : `  DATABASE_URL: process.env.DATABASE_URL || '',\n  DATABASE_SSL: process.env.DATABASE_SSL !== 'false',\n  DB_MAX_POOL_SIZE: parseInt(process.env.DB_MAX_POOL_SIZE || '10', 10),\n  DB_IDLE_TIMEOUT_MS: parseInt(process.env.DB_IDLE_TIMEOUT_MS || '30000', 10),\n  DB_CONNECTION_TIMEOUT_MS: parseInt(process.env.DB_CONNECTION_TIMEOUT_MS || '10000', 10),\n  DB_MAX_RETRIES: parseInt(process.env.DB_MAX_RETRIES || '5', 10),\n  DB_RETRY_DELAY_MS: parseInt(process.env.DB_RETRY_DELAY_MS || '2000', 10),\n${
        isSupabase
          ? `  SUPABASE_URL: process.env.SUPABASE_URL || '',\n  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',\n`
          : ''
      }`;

  const jwtConfigFields = config.auth
    ? `  JWT_SECRET: process.env.JWT_SECRET || '',\n  JWT_EXPIRE: (process.env.JWT_EXPIRE || '24h') as SignOptions['expiresIn'],\n  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || '',\n  JWT_REFRESH_EXPIRE: (process.env.JWT_REFRESH_EXPIRE || '30d') as SignOptions['expiresIn'],\n  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),\n`
    : '';

  const rateLimitConfigFields = config.rateLimit
    ? `  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),\n  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '${config.globalRateLimitMax}', 10),\n  RATE_LIMIT_AUTH_WINDOW_MS: parseInt(process.env.RATE_LIMIT_AUTH_WINDOW_MS || '900000', 10),\n  RATE_LIMIT_AUTH_MAX: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '${config.authRateLimitMax}', 10),\n  RATE_LIMIT_SLOW_DOWN_DELAY_AFTER: parseInt(process.env.RATE_LIMIT_SLOW_DOWN_DELAY_AFTER || '50', 10),\n  RATE_LIMIT_SLOW_DOWN_MAX_DELAY: parseInt(process.env.RATE_LIMIT_SLOW_DOWN_MAX_DELAY || '20000', 10),\n  TEST_RATE_LIMIT_MAX_ATTEMPTS: parseInt(process.env.TEST_RATE_LIMIT_MAX_ATTEMPTS || '${config.authRateLimitMax + 1}', 10),\n`
    : '';

  const placeholderEntries: string[] = [];
  if (isMongo) {
    placeholderEntries.push(`  MONGO_URL: ['your_mongo_url'],`);
  } else {
    placeholderEntries.push(
      `  DATABASE_URL: ['ep-example.us-east-2.aws.neon.tech', 'postgres.projectref', 'your_database_url'],`
    );
  }
  if (config.auth) {
    placeholderEntries.push(
      `  JWT_SECRET: ['your_jwt_secret', 'your_jwt_password'],`,
      `  JWT_REFRESH_SECRET: ['your_jwt_refresh_secret', 'your_jwt1_password'],`
    );
  }

  const dbUrlCheck = isMongo
    ? `    if (envVar === 'MONGO_URL' && !/^mongodb(\\+srv)?:\\/\\//i.test(rawValue)) {\n      issues.push('MONGO_URL: must start with mongodb:// or mongodb+srv://');\n    }`
    : `    if (envVar === 'DATABASE_URL' && !/^postgres(ql)?:\\/\\//i.test(rawValue)) {\n      issues.push('DATABASE_URL: must start with postgresql:// or postgres://');\n    }`;

  const placeholderCheck = isMongo
    ? `    if (placeholders?.includes(rawValue)) {`
    : `    if (placeholders?.some((p) => (envVar === 'DATABASE_URL' ? rawValue.includes(p) : rawValue === p))) {`;

  return `${imports}

dotenv.config({ quiet: true });

const requiredEnvVars = [
  ${requiredVars.join(',\n  ')},
] as const;

const PLACEHOLDER_VALUES: Record<string, string[]> = {
${placeholderEntries.join('\n')}
};

export const validateEnv = (): void => {
  const issues: string[] = [];
  const hasEnvFile = fs.existsSync(path.resolve(process.cwd(), '.env'));

  for (const envVar of requiredEnvVars) {
    const rawValue = process.env[envVar]?.trim();

    if (!rawValue) {
      issues.push(\`\${envVar}: missing\`);
      continue;
    }

    const placeholders = PLACEHOLDER_VALUES[envVar];
${placeholderCheck}
      issues.push(\`\${envVar}: still set to example placeholder\`);
      continue;
    }

${dbUrlCheck}
  }

  if (issues.length > 0) {
    if (!hasEnvFile) {
      console.error('Configuration error: .env file not found and required environment variables are not set.');
    } else {
      console.error('Configuration error: Environment variables are not properly configured.');
    }
    for (const issue of issues) {
      console.error(\`  - \${issue}\`);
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
${dbInterfaceFields}${jwtInterfaceFields}  ALLOWED_ORIGINS: string[];
  BODY_PARSER_LIMIT: string;
  COMPRESSION_THRESHOLD: number;
  COMPRESSION_LEVEL: number;
${rateLimitInterfaceFields}  LOG_LEVEL: string;
  FRONTEND_URL: string;
  TEST_BASE_URL: string;
  TEST_TIMEOUT_MS: number;
  TEST_REQUEST_DELAY_MS: number;
}

export const env: EnvConfig = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT,
  API_PREFIX,

${dbConfigFields}${jwtConfigFields}  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim())
    : [\`http://localhost:\${PORT}\`, 'http://localhost:5173'],

  BODY_PARSER_LIMIT: process.env.BODY_PARSER_LIMIT || '10kb',
  COMPRESSION_THRESHOLD: parseInt(process.env.COMPRESSION_THRESHOLD || '1024', 10),
  COMPRESSION_LEVEL: parseInt(process.env.COMPRESSION_LEVEL || '6', 10),

${rateLimitConfigFields}  LOG_LEVEL: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'error' : 'debug'),
  FRONTEND_URL: process.env.FRONTEND_URL || process.env.VITE_BACKEND_URL || 'http://localhost:5173',

  TEST_BASE_URL: process.env.TEST_BASE_URL || \`http://localhost:\${PORT}\${API_PREFIX}\`,
  TEST_TIMEOUT_MS: parseInt(process.env.TEST_TIMEOUT_MS || '5000', 10),
  TEST_REQUEST_DELAY_MS: parseInt(process.env.TEST_REQUEST_DELAY_MS || '100', 10),
};
`;
};

export const renderDatabaseTs = (config: ScaffoldConfig): string => {
  if (config.database === 'mongodb') {
    return `import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';
import { env } from './env.js';

export const connectDB = async (retries: number = env.MONGO_MAX_RETRIES): Promise<void> => {
  for (let i = 0; i < retries; i++) {
    try {
      const options: mongoose.ConnectOptions = {
        maxPoolSize: env.MONGO_MAX_POOL_SIZE,
        serverSelectionTimeoutMS: env.MONGO_SERVER_SELECTION_TIMEOUT,
        socketTimeoutMS: env.MONGO_SOCKET_TIMEOUT,
      };

      await mongoose.connect(env.MONGO_URL, options);
      logger.info('MongoDB connected');
      return;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error(\`MongoDB connection attempt \${i + 1}/\${retries} failed:\`, message);
      if (i < retries - 1) {
        const delay = (i + 1) * env.MONGO_RETRY_DELAY_MS;
        logger.info(\`Retrying MongoDB connection in \${delay / 1000}s\`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  logger.error('Failed to connect to MongoDB after maximum retries');
  process.exit(1);
};

mongoose.connection.on('error', (err: unknown) => {
  logger.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('Mongoose disconnected from MongoDB');
});

export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed');
  } catch (err: unknown) {
    logger.error('Error closing MongoDB connection:', err);
  }
};
`;
  }

  const isSupabase = config.pgProvider === 'supabase';
  const providerLabel = isSupabase ? 'Supabase PostgreSQL' : 'Neon PostgreSQL';

  const supabaseImports = isSupabase
    ? `import { createClient, type SupabaseClient } from '@supabase/supabase-js';\n`
    : '';

  const supabaseHelper = isSupabase
    ? `\nexport const getSupabaseAdminClient = (): SupabaseClient | null => {\n  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {\n    return null;\n  }\n  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {\n    auth: { persistSession: false, autoRefreshToken: false },\n  });\n};\n`
    : '';

  const schemaInit = config.auth
    ? `
const ensureSchema = async (): Promise<void> => {
  await pool.query(\`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) NOT NULL UNIQUE,
      name VARCHAR(50) NOT NULL,
      password TEXT NOT NULL,
      access_token TEXT DEFAULT NULL,
      refresh_token TEXT DEFAULT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      is_updated BOOLEAN NOT NULL DEFAULT FALSE,
      is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
      deleted_at TIMESTAMPTZ DEFAULT NULL,
      last_updated_at TIMESTAMPTZ DEFAULT NULL,
      last_login TIMESTAMPTZ DEFAULT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_users_created_at ON users (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_users_is_deleted ON users (is_deleted);
    CREATE INDEX IF NOT EXISTS idx_users_is_updated ON users (is_updated);
  \`);
};
`
    : '';

  const callSchemaInit = config.auth ? `\n      await ensureSchema();` : '';

  return `import { Pool } from 'pg';
${supabaseImports}import { logger } from '../utils/logger.js';
import { env } from './env.js';

let connected = false;

const normalizeConnectionString = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl);
    if (env.DATABASE_SSL && parsed.searchParams.get('sslmode') === 'require') {
      parsed.searchParams.delete('sslmode');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
};

export const pool = new Pool({
  connectionString: normalizeConnectionString(env.DATABASE_URL),
  max: env.DB_MAX_POOL_SIZE,
  idleTimeoutMillis: env.DB_IDLE_TIMEOUT_MS,
  connectionTimeoutMillis: env.DB_CONNECTION_TIMEOUT_MS,
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : undefined,
});

pool.on('error', (err: Error) => {
  connected = false;
  logger.error('${providerLabel} pool error:', err.message);
});
${schemaInit}
export const connectDB = async (retries: number = env.DB_MAX_RETRIES): Promise<void> => {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query('SELECT 1');${callSchemaInit}
      connected = true;
      logger.info('${providerLabel} connected');
      return;
    } catch (err: unknown) {
      connected = false;
      const message = err instanceof Error ? err.message : String(err);
      logger.error(\`${providerLabel} connection attempt \${i + 1}/\${retries} failed:\`, message);
      if (i < retries - 1) {
        const delay = (i + 1) * env.DB_RETRY_DELAY_MS;
        logger.info(\`Retrying ${providerLabel} connection in \${delay / 1000}s\`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  logger.error('Failed to connect to ${providerLabel} after maximum retries');
  process.exit(1);
};

export const isDatabaseConnected = (): boolean => {
  return connected;
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await pool.end();
    connected = false;
    logger.info('${providerLabel} connection closed');
  } catch (err: unknown) {
    logger.error('Error closing ${providerLabel} connection:', err);
  }
};
${supabaseHelper}`;
};

export const renderJsDockerfile = (): string => `# Production Dockerfile for Node.js JavaScript Backend
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN addgroup -g 1001 -S nodejs && \\
    adduser -S nodejs -u 1001 && \\
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD node -e "import('http').then(({default: http}) => http.get('http://localhost:4000/api/v1/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)}))"

CMD ["node", "src/server.js"]
`;

export const renderDockerCompose = (config: ScaffoldConfig): string => {
  const jwtEnvLines = config.auth
    ? `      - JWT_SECRET=\${JWT_SECRET}\n      - JWT_REFRESH_SECRET=\${JWT_REFRESH_SECRET}\n`
    : '';

  if (config.database === 'mongodb') {
    return `version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: backend-api
    ports:
      - "\${PORT:-4000}:4000"
    environment:
      - NODE_ENV=production
      - PORT=4000
      - MONGO_URL=mongodb://mongo:27017/backend_db
${jwtEnvLines}      - ALLOWED_ORIGINS=\${ALLOWED_ORIGINS}
    depends_on:
      - mongo
    restart: unless-stopped
    networks:
      - backend-network

  mongo:
    image: mongo:7.0
    container_name: backend-mongo
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped
    networks:
      - backend-network
    environment:
      - MONGO_INITDB_DATABASE=backend_db

volumes:
  mongo-data:

networks:
  backend-network:
    driver: bridge
`;
  }

  return `version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: backend-api
    ports:
      - "\${PORT:-4000}:4000"
    environment:
      - NODE_ENV=production
      - PORT=4000
      - DATABASE_URL=\${DATABASE_URL:-postgresql://postgres:postgres@postgres:5432/backend_db}
      - DATABASE_SSL=\${DATABASE_SSL:-false}
${jwtEnvLines}      - ALLOWED_ORIGINS=\${ALLOWED_ORIGINS}
    depends_on:
      - postgres
    restart: unless-stopped
    networks:
      - backend-network

  postgres:
    image: postgres:16-alpine
    container_name: backend-postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
    restart: unless-stopped
    networks:
      - backend-network
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=backend_db

volumes:
  postgres-data:

networks:
  backend-network:
    driver: bridge
`;
};
