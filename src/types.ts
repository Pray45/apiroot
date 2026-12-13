export type LanguageType = 'js' | 'ts';
export type DatabaseType = 'mongodb' | 'postgresql';
export type PostgresProvider = 'neon' | 'supabase';
export type AuthRateLimitMax = 10 | 20;
export type GlobalRateLimitMax = 100 | 300 | 500;

export interface ScaffoldConfig {
  projectName: string;
  language: LanguageType;
  database: DatabaseType;
  pgProvider?: PostgresProvider;
  auth: boolean;
  rateLimit: boolean;
  authRateLimitMax: AuthRateLimitMax;
  globalRateLimitMax: GlobalRateLimitMax;
}

export interface CliOptions {
  projectName?: string;
  language?: LanguageType;
  database?: DatabaseType;
  pgProvider?: PostgresProvider;
  auth?: boolean;
  rateLimit?: boolean;
  authRateLimitMax?: AuthRateLimitMax;
  globalRateLimitMax?: GlobalRateLimitMax;
  yes?: boolean;
  help?: boolean;
}
