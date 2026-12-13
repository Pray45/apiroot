import fs from 'fs-extra';
import path from 'path';
import ts from 'typescript';
import type { ScaffoldConfig } from './types.js';
import {
  renderDatabaseTs,
  renderDockerCompose,
  renderEnvExample,
  renderEnvTs,
  renderJsDockerfile,
  renderPackageJson,
} from './templates/config.js';
import {
  renderAppTs,
  renderDeclarationsDts,
  renderErrorHandlerTs,
  renderExpressDts,
  renderRoutesIndexTs,
  renderSecurityTs,
} from './templates/middleware.js';
import {
  renderPgAuthMiddlewareTs,
  renderPgSchemaSql,
  renderPgUserModelTs,
  renderPgUserServiceTs,
} from './templates/postgres-auth.js';
import { renderReadme, renderTestServerTs } from './templates/docs-tests.js';

const transpileTreeToJs = async (dirPath: string): Promise<void> => {
  if (!(await fs.pathExists(dirPath))) {
    return;
  }

  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      await transpileTreeToJs(fullPath);
      continue;
    }

    if (!entry.name.endsWith('.ts') || entry.name.endsWith('.d.ts')) {
      continue;
    }

    const source = await fs.readFile(fullPath, 'utf8');
    const result = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        removeComments: false,
      },
    });

    const cleanJs = result.outputText.replace(/^(?:\r?\n)+/, '');
    const jsPath = fullPath.replace(/\.ts$/, '.js');
    await fs.writeFile(jsPath, cleanJs, 'utf8');
    await fs.remove(fullPath);
  }
};

export const generateProject = async (
  templatePath: string,
  targetPath: string,
  config: ScaffoldConfig
): Promise<void> => {
  await fs.ensureDir(targetPath);

  await fs.copy(templatePath, targetPath, {
    filter: (src: string) => {
      const basename = path.basename(src);
      return (
        basename !== 'node_modules' &&
        basename !== 'package-lock.json' &&
        basename !== 'dist'
      );
    },
  });

  // Core config & infrastructure files
  await fs.writeFile(path.join(targetPath, 'package.json'), renderPackageJson(config), 'utf8');
  await fs.writeFile(path.join(targetPath, '.env.example'), renderEnvExample(config), 'utf8');
  await fs.writeFile(path.join(targetPath, 'docker-compose.yml'), renderDockerCompose(config), 'utf8');
  await fs.writeFile(path.join(targetPath, 'README.md'), renderReadme(config), 'utf8');
  await fs.writeFile(path.join(targetPath, 'src', 'config', 'env.ts'), renderEnvTs(config), 'utf8');
  await fs.writeFile(path.join(targetPath, 'src', 'config', 'database.ts'), renderDatabaseTs(config), 'utf8');

  // Express app, middleware, types & routes
  await fs.writeFile(path.join(targetPath, 'src', 'app.ts'), renderAppTs(config), 'utf8');
  await fs.writeFile(path.join(targetPath, 'src', 'middlewares', 'security.ts'), renderSecurityTs(config), 'utf8');
  await fs.writeFile(
    path.join(targetPath, 'src', 'middlewares', 'error-handler.ts'),
    renderErrorHandlerTs(config),
    'utf8'
  );
  await fs.writeFile(path.join(targetPath, 'src', 'routes', 'index.ts'), renderRoutesIndexTs(config), 'utf8');
  await fs.writeFile(
    path.join(targetPath, 'src', 'types', 'declarations.d.ts'),
    renderDeclarationsDts(config),
    'utf8'
  );
  await fs.writeFile(
    path.join(targetPath, 'src', 'types', 'express.d.ts'),
    renderExpressDts(config),
    'utf8'
  );

  if (!config.auth) {
    const authPaths = [
      path.join(targetPath, 'src', 'models'),
      path.join(targetPath, 'src', 'services'),
      path.join(targetPath, 'src', 'controllers', 'user-controller.ts'),
      path.join(targetPath, 'src', 'routes', 'user-route.ts'),
      path.join(targetPath, 'src', 'middlewares', 'auth.ts'),
      path.join(targetPath, 'src', 'utils', 'jwt.ts'),
      path.join(targetPath, 'src', 'utils', 'password.ts'),
      path.join(targetPath, 'src', 'utils', 'app-error.ts'),
    ];
    for (const p of authPaths) {
      await fs.remove(p);
    }
  } else if (config.database === 'postgresql') {
    const dbDir = path.join(targetPath, 'src', 'db');
    await fs.ensureDir(dbDir);
    await fs.writeFile(path.join(dbDir, 'schema.sql'), renderPgSchemaSql(), 'utf8');
    await fs.writeFile(path.join(targetPath, 'src', 'models', 'user-model.ts'), renderPgUserModelTs(), 'utf8');
    await fs.writeFile(path.join(targetPath, 'src', 'services', 'user-service.ts'), renderPgUserServiceTs(), 'utf8');
    await fs.writeFile(
      path.join(targetPath, 'src', 'middlewares', 'auth.ts'),
      renderPgAuthMiddlewareTs(),
      'utf8'
    );
  }

  if (config.database === 'postgresql') {
    await fs.remove(path.join(targetPath, 'docs', 'DATABASE_SCALING.md'));
    if (await fs.pathExists(path.join(targetPath, 'docs'))) {
      const remaining = await fs.readdir(path.join(targetPath, 'docs'));
      if (remaining.length === 0) {
        await fs.remove(path.join(targetPath, 'docs'));
      }
    }
  }

  await fs.writeFile(path.join(targetPath, 'test', 'test-server.ts'), renderTestServerTs(config), 'utf8');

  if (config.language === 'js') {
    await fs.remove(path.join(targetPath, 'tsconfig.json'));
    await fs.remove(path.join(targetPath, 'tsconfig.test.json'));
    await fs.remove(path.join(targetPath, 'src', 'types'));
    await fs.writeFile(path.join(targetPath, 'Dockerfile'), renderJsDockerfile(), 'utf8');

    const guidePath = path.join(targetPath, 'test', 'TESTING_GUIDE.md');
    if (await fs.pathExists(guidePath)) {
      const guide = await fs.readFile(guidePath, 'utf8');
      await fs.writeFile(
        guidePath,
        guide.replace(/TypeScript backend/g, 'JavaScript backend').replace(/test-server\.ts/g, 'test-server.js'),
        'utf8'
      );
    }

    await transpileTreeToJs(path.join(targetPath, 'src'));
    await transpileTreeToJs(path.join(targetPath, 'test'));
  }
};
