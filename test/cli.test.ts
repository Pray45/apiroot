import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'fs-extra';
import os from 'node:os';
import path from 'node:path';

const CLI_ENTRY = path.resolve('dist/index.js');

describe('apiroot CLI', () => {
  const tempDirs: string[] = [];

  const makeTempDir = async (): Promise<string> => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'apiroot-cli-test-'));
    tempDirs.push(dir);
    return dir;
  };

  afterEach(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir && (await fs.pathExists(dir))) {
        await fs.remove(dir);
      }
    }
  });

  it('scaffolds TS MongoDB + Auth + RateLimit project with custom limits', async () => {
    const cwd = await makeTempDir();
    const projectName = 'mongo-auth-ts';

    execFileSync(
      process.execPath,
      [
        CLI_ENTRY,
        projectName,
        '--ts',
        '--db',
        'mongodb',
        '--auth',
        '--rate-limit',
        '--auth-max',
        '10',
        '--max-requests',
        '300',
      ],
      { cwd, stdio: 'pipe' }
    );

    const targetDir = path.join(cwd, projectName);
    assert.equal(await fs.pathExists(path.join(targetDir, 'tsconfig.json')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'routes', 'user-route.ts')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'node_modules')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'dist')), false);

    const pkg = (await fs.readJson(path.join(targetDir, 'package.json'))) as {
      name: string;
      dependencies: Record<string, string>;
    };
    assert.equal(pkg.name, projectName);
    assert.ok(pkg.dependencies.mongoose);
    assert.ok(pkg.dependencies['express-rate-limit']);
    assert.ok(pkg.dependencies.jsonwebtoken);

    const envExample = await fs.readFile(path.join(targetDir, '.env.example'), 'utf8');
    assert.match(envExample, /MONGO_URL=/);
    assert.match(envExample, /RATE_LIMIT_AUTH_MAX=10/);
    assert.match(envExample, /RATE_LIMIT_MAX_REQUESTS=300/);
  });

  it('scaffolds JS PostgreSQL (Neon) + Auth + RateLimit project', async () => {
    const cwd = await makeTempDir();
    const projectName = 'neon-auth-js';

    execFileSync(
      process.execPath,
      [
        CLI_ENTRY,
        projectName,
        '--lang',
        'js',
        '--db',
        'postgresql',
        '--pg-provider',
        'neon',
        '--auth',
        '--rate-limit',
        '--auth-max',
        '20',
        '--max-requests',
        '500',
      ],
      { cwd, stdio: 'pipe' }
    );

    const targetDir = path.join(cwd, projectName);
    assert.equal(await fs.pathExists(path.join(targetDir, 'tsconfig.json')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'types')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'app.js')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'server.js')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'models', 'user-model.js')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'test', 'test-server.js')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'app.ts')), false);

    const pkg = (await fs.readJson(path.join(targetDir, 'package.json'))) as {
      main: string;
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    assert.equal(pkg.main, 'src/server.js');
    assert.equal(pkg.scripts.start, 'node src/server.js');
    assert.equal(pkg.scripts.dev, 'nodemon src/server.js');
    assert.ok(pkg.dependencies.pg);
    assert.ok(pkg.devDependencies.nodemon);
    assert.equal(pkg.devDependencies.typescript, undefined);
  });

  it('scaffolds TS PostgreSQL (Neon) + Auth without rate limiting', async () => {
    const cwd = await makeTempDir();
    const projectName = 'neon-auth-ts';

    execFileSync(
      process.execPath,
      [
        CLI_ENTRY,
        projectName,
        '--ts',
        '--db',
        'postgresql',
        '--pg-provider',
        'neon',
        '--auth',
        '--no-rate-limit',
      ],
      { cwd, stdio: 'pipe' }
    );

    const targetDir = path.join(cwd, projectName);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'db', 'schema.sql')), true);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'models', 'user-model.ts')), true);

    const pkg = (await fs.readJson(path.join(targetDir, 'package.json'))) as {
      dependencies: Record<string, string>;
    };
    assert.ok(pkg.dependencies.pg);
    assert.equal(pkg.dependencies.mongoose, undefined);
    assert.equal(pkg.dependencies['express-rate-limit'], undefined);

    const appTs = await fs.readFile(path.join(targetDir, 'src', 'app.ts'), 'utf8');
    assert.doesNotMatch(appTs, /configureRateLimiting/);
  });

  it('scaffolds JS PostgreSQL (Supabase) without auth or rate limiting', async () => {
    const cwd = await makeTempDir();
    const projectName = 'supabase-core-js';

    execFileSync(
      process.execPath,
      [CLI_ENTRY, projectName, '--js', '--db', 'postgresql', '--pg-provider', 'supabase', '--no-auth'],
      { cwd, stdio: 'pipe' }
    );

    const targetDir = path.join(cwd, projectName);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'models')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'services')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'middlewares', 'auth.js')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'routes', 'user-route.js')), false);
    assert.equal(await fs.pathExists(path.join(targetDir, 'src', 'app.js')), true);

    const pkg = (await fs.readJson(path.join(targetDir, 'package.json'))) as {
      dependencies: Record<string, string>;
    };
    assert.ok(pkg.dependencies.pg);
    assert.ok(pkg.dependencies['@supabase/supabase-js']);
    assert.equal(pkg.dependencies.jsonwebtoken, undefined);
    assert.equal(pkg.dependencies['express-rate-limit'], undefined);
  });

  it('rejects missing project name', async () => {
    const cwd = await makeTempDir();
    assert.throws(() => {
      execFileSync(process.execPath, [CLI_ENTRY], { cwd, stdio: 'pipe' });
    });
  });

  it('rejects invalid project name', async () => {
    const cwd = await makeTempDir();
    assert.throws(() => {
      execFileSync(process.execPath, [CLI_ENTRY, 'invalid name!', '--yes'], {
        cwd,
        stdio: 'pipe',
      });
    });
  });

  it('fails if target directory already exists', async () => {
    const cwd = await makeTempDir();
    const projectName = 'existing-app';
    await fs.ensureDir(path.join(cwd, projectName));

    assert.throws(() => {
      execFileSync(process.execPath, [CLI_ENTRY, projectName, '--yes'], { cwd, stdio: 'pipe' });
    });
  });
});
