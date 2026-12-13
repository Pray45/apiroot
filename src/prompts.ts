import { select } from '@inquirer/prompts';
import type {
  AuthRateLimitMax,
  CliOptions,
  DatabaseType,
  GlobalRateLimitMax,
  LanguageType,
  PostgresProvider,
  ScaffoldConfig,
} from './types.js';

export const printUsage = (): void => {
  console.log('Usage: npx apiroot <project-name> [options]');
  console.log('\nOptions:');
  console.log('  --lang <js|ts>                  Language (JavaScript or TypeScript)');
  console.log('  --js / --ts                     Shorthand for --lang js or --lang ts');
  console.log('  --db <mongodb|postgresql>       Database engine');
  console.log('  --pg-provider <neon|supabase>   PostgreSQL provider (when --db postgresql)');
  console.log('  --auth / --no-auth              Include JWT authentication and user routes');
  console.log('  --rate-limit / --no-rate-limit  Enable rate limiting (when auth is enabled)');
  console.log('  --auth-max <10|20>              Max auth requests per 15m window');
  console.log('  --max-requests <100|300|500>    Max general requests per 15m window');
  console.log('  -y, --yes                       Use default options without prompting');
  console.log('  -h, --help                      Show help');
};

export const parseCliArgs = (argv: string[]): CliOptions => {
  const options: CliOptions = {};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '-h' || arg === '--help') {
      options.help = true;
      continue;
    }

    if (arg === '-y' || arg === '--yes') {
      options.yes = true;
      continue;
    }

    if (arg === '--js') {
      options.language = 'js';
      continue;
    }

    if (arg === '--ts') {
      options.language = 'ts';
      continue;
    }

    if (arg === '--lang') {
      const value = argv[++i];
      if (value !== 'js' && value !== 'ts') {
        throw new Error(`Invalid value for --lang: "${value ?? ''}". Expected "js" or "ts".`);
      }
      options.language = value;
      continue;
    }

    if (arg === '--auth') {
      options.auth = true;
      continue;
    }

    if (arg === '--no-auth') {
      options.auth = false;
      continue;
    }

    if (arg === '--rate-limit') {
      options.rateLimit = true;
      continue;
    }

    if (arg === '--no-rate-limit') {
      options.rateLimit = false;
      continue;
    }

    if (arg === '--db') {
      const value = argv[++i];
      if (value !== 'mongodb' && value !== 'postgresql') {
        throw new Error(`Invalid value for --db: "${value ?? ''}". Expected "mongodb" or "postgresql".`);
      }
      options.database = value;
      continue;
    }

    if (arg === '--pg-provider') {
      const value = argv[++i];
      if (value !== 'neon' && value !== 'supabase') {
        throw new Error(`Invalid value for --pg-provider: "${value ?? ''}". Expected "neon" or "supabase".`);
      }
      options.pgProvider = value;
      continue;
    }

    if (arg === '--auth-max') {
      const value = Number(argv[++i]);
      if (value !== 10 && value !== 20) {
        throw new Error(`Invalid value for --auth-max: "${value}". Expected 10 or 20.`);
      }
      options.authRateLimitMax = value;
      continue;
    }

    if (arg === '--max-requests') {
      const value = Number(argv[++i]);
      if (value !== 100 && value !== 300 && value !== 500) {
        throw new Error(`Invalid value for --max-requests: "${value}". Expected 100, 300, or 500.`);
      }
      options.globalRateLimitMax = value;
      continue;
    }

    if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    }

    if (!options.projectName) {
      options.projectName = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return options;
};

export const resolveScaffoldConfig = async (
  projectName: string,
  options: CliOptions
): Promise<ScaffoldConfig> => {
  const language: LanguageType =
    options.language ??
    (options.yes
      ? 'ts'
      : await select<LanguageType>({
          message: 'Select language:',
          choices: [
            { name: 'JavaScript', value: 'js' },
            { name: 'TypeScript', value: 'ts' },
          ],
        }));

  const database: DatabaseType =
    options.database ??
    (options.yes
      ? 'mongodb'
      : await select<DatabaseType>({
          message: 'Select database:',
          choices: [
            { name: 'MongoDB', value: 'mongodb' },
            { name: 'PostgreSQL', value: 'postgresql' },
          ],
        }));

  let pgProvider: PostgresProvider | undefined;
  if (database === 'postgresql') {
    pgProvider =
      options.pgProvider ??
      (options.yes
        ? 'neon'
        : await select<PostgresProvider>({
            message: 'Select PostgreSQL provider:',
            choices: [
              { name: 'Neon', value: 'neon' },
              { name: 'Supabase', value: 'supabase' },
            ],
          }));
  }

  const auth: boolean =
    options.auth ??
    (options.yes
      ? true
      : await select<boolean>({
          message: 'Include authentication (JWT + user management)?',
          choices: [
            { name: 'Yes', value: true },
            { name: 'No', value: false },
          ],
        }));

  let rateLimit = false;
  let authRateLimitMax: AuthRateLimitMax = 20;
  let globalRateLimitMax: GlobalRateLimitMax = 500;

  if (auth) {
    rateLimit =
      options.rateLimit ??
      (options.yes
        ? true
        : await select<boolean>({
            message: 'Enable rate limiting?',
            choices: [
              { name: 'Yes', value: true },
              { name: 'No', value: false },
            ],
          }));

    if (rateLimit) {
      authRateLimitMax =
        options.authRateLimitMax ??
        (options.yes
          ? 20
          : await select<AuthRateLimitMax>({
              message: 'Max auth requests per 15-minute window:',
              choices: [
                { name: '10 requests', value: 10 },
                { name: '20 requests', value: 20 },
              ],
            }));

      globalRateLimitMax =
        options.globalRateLimitMax ??
        (options.yes
          ? 500
          : await select<GlobalRateLimitMax>({
              message: 'Max general requests per 15-minute window:',
              choices: [
                { name: '100 requests', value: 100 },
                { name: '300 requests', value: 300 },
                { name: '500 requests', value: 500 },
              ],
            }));
    }
  }

  return {
    projectName,
    language,
    database,
    ...(pgProvider && { pgProvider }),
    auth,
    rateLimit,
    authRateLimitMax,
    globalRateLimitMax,
  };
};
