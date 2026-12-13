#!/usr/bin/env node

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { parseCliArgs, printUsage, resolveScaffoldConfig } from './prompts.js';
import { generateProject } from './generator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const run = async (): Promise<void> => {
  let targetPath: string | null = null;
  let createdTarget = false;

  try {
    const options = parseCliArgs(process.argv.slice(2));

    if (options.help) {
      printUsage();
      return;
    }

    const projectName = options.projectName;

    if (!projectName) {
      console.error('Error: Project name is required.');
      printUsage();
      process.exit(1);
    }

    if (!/^[a-z0-9-]+$/i.test(projectName)) {
      console.error('Error: Project name may only contain letters, numbers, and hyphens.');
      process.exit(1);
    }

    const templatePath = path.join(__dirname, '..', 'template');
    targetPath = path.join(process.cwd(), projectName);

    if (await fs.pathExists(targetPath)) {
      console.error(`Error: Directory "${projectName}" already exists.`);
      process.exit(1);
    }

    const config = await resolveScaffoldConfig(projectName, options);

    const langSummary = config.language === 'js' ? 'JavaScript' : 'TypeScript';
    const dbSummary =
      config.database === 'mongodb'
        ? 'MongoDB'
        : `PostgreSQL (${config.pgProvider === 'supabase' ? 'Supabase' : 'Neon'})`;
    const authSummary = config.auth ? 'JWT auth enabled' : 'no auth';
    const rateSummary = config.rateLimit
      ? `rate limit: auth=${config.authRateLimitMax}, general=${config.globalRateLimitMax}`
      : 'rate limit disabled';

    console.log(
      `Scaffolding "${projectName}" (${langSummary}, ${dbSummary}, ${authSummary}, ${rateSummary})...`
    );

    createdTarget = true;
    await generateProject(templatePath, targetPath, config);

    console.log(`Project "${projectName}" created.`);
    console.log('\nNext steps:');
    console.log(`  cd ${projectName}`);
    console.log('  npm install');
    console.log('  cp .env.example .env');
    console.log('  npm run dev');
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'ExitPromptError') {
      console.error('\nOperation cancelled.');
      process.exit(1);
    }

    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error creating project: ${message}`);

    if (createdTarget && targetPath && (await fs.pathExists(targetPath))) {
      await fs.remove(targetPath);
    }
    process.exit(1);
  }
};

void run();
