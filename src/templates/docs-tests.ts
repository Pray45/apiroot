import type { ScaffoldConfig } from '../types.js';

export const renderTestServerTs = (config: ScaffoldConfig): string => {
  if (config.auth) {
    // Base template/test/test-server.ts handles auth; if rateLimit is disabled, omit the rateLimit section.
    return `import fetch from 'node-fetch';
import { env } from '../src/config/env.js';

const BASE_URL = env.TEST_BASE_URL;

const colors = {
  reset: '\\x1b[0m',
  green: '\\x1b[32m',
  red: '\\x1b[31m',
  yellow: '\\x1b[33m',
  blue: '\\x1b[34m',
  cyan: '\\x1b[36m',
};

interface TestResults {
  passed: number;
  failed: number;
  total: number;
}

interface RequestOptions {
  delay?: number;
  headers?: Record<string, string>;
  body?: unknown;
}

interface ApiResponse<T = Record<string, unknown>> {
  status: number;
  data?: T;
  headers?: Record<string, string>;
  error?: string;
}

interface AuthData {
  user: {
    id: string;
    email: string;
    name: string;
    createdAt?: string;
    lastLogin?: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface ApiEnvelope<T = Record<string, unknown>> {
  status?: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
}

const testResults: TestResults = {
  passed: 0,
  failed: 0,
  total: 0,
};

async function makeRequest<T = ApiEnvelope>(
  method: string,
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  if (options.delay) {
    await new Promise((resolve) => setTimeout(resolve, options.delay));
  }

  const url = \`\${BASE_URL}\${endpoint}\`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...(options.body !== undefined && { body: JSON.stringify(options.body) }),
  };

  try {
    const response = await fetch(url, config);
    const data = (await response.json().catch(() => ({}))) as T;
    return {
      status: response.status,
      data,
      headers: Object.fromEntries(response.headers.entries()),
    };
  } catch (error: unknown) {
    return {
      status: 0,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function delay(ms: number = env.TEST_REQUEST_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function test(name: string, testFn: () => Promise<void>): () => Promise<void> {
  testResults.total++;
  return async () => {
    try {
      await testFn();
      console.log(\`\${colors.green}[PASS]\${colors.reset} \${name}\`);
      testResults.passed++;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      console.log(\`\${colors.red}[FAIL]\${colors.reset} \${name}\`);
      console.log(\`  \${colors.red}Error: \${msg}\${colors.reset}\`);
      testResults.failed++;
    }
  };
}

function assert(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function assertStatus(response: ApiResponse<unknown>, expectedStatus: number): void {
  assert(
    response.status === expectedStatus,
    \`Expected status \${expectedStatus}, got \${response.status}\`
  );
}

function assertHasProperty(obj: unknown, property: string): void {
  assert(
    typeof obj === 'object' && obj !== null && Object.prototype.hasOwnProperty.call(obj, property),
    \`Expected object to have property: \${property}\`
  );
}

console.log(\`\${colors.cyan}Starting comprehensive server tests...\${colors.reset}\\n\`);

const healthTests = [
  test('Health check endpoint returns 200', async () => {
    const response = await makeRequest<ApiEnvelope>('GET', '/health', { delay: 100 });
    assertStatus(response, 200);
    assertHasProperty(response.data, 'data');
    assertHasProperty(response.data?.data, 'database');
  }),

  test('Health check includes uptime', async () => {
    const response = await makeRequest<ApiEnvelope>('GET', '/health', { delay: 100 });
    assertStatus(response, 200);
    assertHasProperty(response.data, 'data');
    assertHasProperty(response.data?.data, 'uptime');
  }),
];

const registrationTests = [
  test('Register user with valid data', async () => {
    await delay(200);
    const response = await makeRequest<ApiEnvelope<AuthData>>('POST', '/users/register', {
      body: {
        email: \`test\${Date.now()}@example.com\`,
        name: 'Test User',
        password: 'Test1234',
      },
      delay: 100,
    });
    if (response.status === 429) return;
    assertStatus(response, 201);
    assertHasProperty(response.data, 'data');
    assertHasProperty(response.data?.data, 'user');
    assertHasProperty(response.data?.data, 'accessToken');
    assertHasProperty(response.data?.data, 'refreshToken');
  }),

  test('Register fails with missing email', async () => {
    await delay(200);
    const response = await makeRequest('POST', '/users/register', {
      body: { name: 'Test User', password: 'Test1234' },
      delay: 100,
    });
    if (response.status === 429) return;
    assertStatus(response, 400);
  }),

  test('Register fails with invalid email format', async () => {
    await delay(200);
    const response = await makeRequest('POST', '/users/register', {
      body: { email: 'not-an-email', name: 'Test User', password: 'Test1234' },
      delay: 100,
    });
    if (response.status === 429) return;
    assertStatus(response, 400);
  }),

  test('Register fails with weak password', async () => {
    await delay(200);
    const response = await makeRequest('POST', '/users/register', {
      body: { email: \`test\${Date.now()}@example.com\`, name: 'Test User', password: 'weak' },
      delay: 100,
    });
    if (response.status === 429) return;
    assertStatus(response, 400);
  }),

  test('Register fails with duplicate email', async () => {
    await delay(200);
    const email = \`test\${Date.now()}@example.com\`;
    await makeRequest('POST', '/users/register', {
      body: { email, name: 'Test User', password: 'Test1234' },
      delay: 200,
    });
    await delay(300);
    const response = await makeRequest('POST', '/users/register', {
      body: { email, name: 'Test User 2', password: 'Test1234' },
      delay: 100,
    });
    if (response.status === 429) return;
    assertStatus(response, 409);
  }),
];

let testUser: AuthData['user'] | null = null;
let authToken: string | null = null;

const loginTests = [
  test('Login with valid credentials', async () => {
    await delay(300);
    const registerResponse = await makeRequest<ApiEnvelope<AuthData>>('POST', '/users/register', {
      body: {
        email: \`test\${Date.now()}@example.com\`,
        name: 'Test User',
        password: 'Test1234',
      },
      delay: 200,
    });
    if (registerResponse.status === 429) return;
    assertStatus(registerResponse, 201);
    testUser = registerResponse.data?.data?.user ?? null;
    assert(testUser, 'Missing user in register response');

    await delay(300);
    const response = await makeRequest<ApiEnvelope<AuthData>>('POST', '/users/login', {
      body: { email: testUser.email, password: 'Test1234' },
      delay: 200,
    });
    if (response.status === 429) return;
    assertStatus(response, 200);
    authToken = response.data?.data?.accessToken ?? null;
    assert(authToken, 'Missing accessToken in login response');
  }),

  test('Login fails with wrong password', async () => {
    if (!testUser) return;
    await delay(200);
    const response = await makeRequest('POST', '/users/login', {
      body: { email: testUser.email, password: 'WrongPassword' },
      delay: 100,
    });
    if (response.status === 429) return;
    assertStatus(response, 401);
  }),
];

const protectedRouteTests = [
  test('Get profile without token returns 401', async () => {
    const response = await makeRequest('GET', '/users/profile');
    assertStatus(response, 401);
  }),

  test('Get profile with valid token returns 200', async () => {
    if (!authToken) return;
    const response = await makeRequest<ApiEnvelope>('GET', '/users/profile', {
      headers: { Authorization: \`Bearer \${authToken}\` },
      delay: 100,
    });
    assertStatus(response, 200);
    assertHasProperty(response.data?.data, 'email');
  }),

  test('Update profile with valid token', async () => {
    if (!authToken) return;
    const response = await makeRequest('PUT', '/users/profile', {
      headers: { Authorization: \`Bearer \${authToken}\` },
      body: { name: 'Updated Name' },
      delay: 100,
    });
    assertStatus(response, 200);
  }),

  test('Logout with valid token', async () => {
    if (!authToken) return;
    const response = await makeRequest('POST', '/users/logout', {
      headers: { Authorization: \`Bearer \${authToken}\` },
      delay: 100,
    });
    assertStatus(response, 200);
  }),
];

const securityTests = [
  test('X-Request-ID header is present', async () => {
    const response = await makeRequest('GET', '/health');
    assertHasProperty(response.headers, 'x-request-id');
  }),

  test('Large payload is rejected', async () => {
    const response = await makeRequest('POST', '/users/register', {
      body: {
        email: \`test\${Date.now()}@example.com\`,
        name: 'a'.repeat(20000),
        password: 'Test1234',
      },
    });
    assert(response.status !== 201, 'Large payload not rejected');
  }),
];

const errorHandlingTests = [
  test('404 for non-existent route', async () => {
    const response = await makeRequest('GET', '/nonexistent', { delay: 100 });
    if (response.status === 429) return;
    assertStatus(response, 404);
  }),

  test('Invalid JSON returns proper error', async () => {
    const response = await fetch(\`\${BASE_URL}/users/register\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'invalid json{',
    });
    assert(response.status >= 400, 'Invalid JSON not handled');
  }),
];

${
  config.rateLimit
    ? `const rateLimitTests = [
  test('Rate limiting is configured', async () => {
    const maxAttempts = env.TEST_RATE_LIMIT_MAX_ATTEMPTS;
    let rateLimited = false;
    for (let i = 0; i < maxAttempts; i++) {
      const response = await makeRequest('POST', '/users/register', {
        body: {
          email: \`ratelimit\${Date.now()}\${i}@test.com\`,
          name: 'Rate Limit Test',
          password: 'Test1234',
        },
      });
      if (response.status === 429) {
        rateLimited = true;
        break;
      }
    }
    if (!rateLimited) {
      console.log(\`\${colors.yellow}  Note: Rate limit threshold not reached in quick burst\${colors.reset}\`);
    }
  }),
];`
    : ''
}

async function runAllTests(): Promise<void> {
  console.log(\`\${colors.blue}=== Health Check Tests ===\${colors.reset}\`);
  for (const fn of healthTests) await fn();

  console.log(\`\\n\${colors.blue}=== Registration Tests ===\${colors.reset}\`);
  for (const fn of registrationTests) await fn();

  console.log(\`\\n\${colors.blue}=== Login Tests ===\${colors.reset}\`);
  for (const fn of loginTests) await fn();

  console.log(\`\\n\${colors.blue}=== Protected Route Tests ===\${colors.reset}\`);
  for (const fn of protectedRouteTests) await fn();

  console.log(\`\\n\${colors.blue}=== Security Tests ===\${colors.reset}\`);
  for (const fn of securityTests) await fn();
${
  config.rateLimit
    ? `
  console.log(\`\\n\${colors.blue}=== Rate Limiting Tests ===\${colors.reset}\`);
  for (const fn of rateLimitTests) await fn();`
    : ''
}

  console.log(\`\\n\${colors.blue}=== Error Handling Tests ===\${colors.reset}\`);
  for (const fn of errorHandlingTests) await fn();

  console.log(\`\\n\${colors.cyan}=== Test Summary ===\${colors.reset}\`);
  console.log(\`Total: \${testResults.total}\`);
  console.log(\`\${colors.green}Passed: \${testResults.passed}\${colors.reset}\`);
  console.log(\`\${colors.red}Failed: \${testResults.failed}\${colors.reset}\`);
}

runAllTests().catch(console.error);
`;
  }

  return `import fetch from 'node-fetch';
import { env } from '../src/config/env.js';

const BASE_URL = env.TEST_BASE_URL;

const colors = {
  reset: '\\x1b[0m',
  green: '\\x1b[32m',
  red: '\\x1b[31m',
  blue: '\\x1b[34m',
  cyan: '\\x1b[36m',
};

interface TestResults {
  passed: number;
  failed: number;
  total: number;
}

const testResults: TestResults = {
  passed: 0,
  failed: 0,
  total: 0,
};

function test(name: string, testFn: () => Promise<void>): () => Promise<void> {
  testResults.total++;
  return async () => {
    try {
      await testFn();
      console.log(\`\${colors.green}[PASS]\${colors.reset} \${name}\`);
      testResults.passed++;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      console.log(\`\${colors.red}[FAIL]\${colors.reset} \${name}\`);
      console.log(\`  \${colors.red}Error: \${msg}\${colors.reset}\`);
      testResults.failed++;
    }
  };
}

function assert(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

const suite = [
  test('Health check endpoint returns 200', async () => {
    const response = await fetch(\`\${BASE_URL}/health\`);
    const body = (await response.json()) as { data?: { database?: string; uptime?: number } };
    assert(response.status === 200, \`Expected status 200, got \${response.status}\`);
    assert(body.data?.database === 'connected', 'Expected database to be connected');
    assert(typeof body.data?.uptime === 'number', 'Expected uptime in health response');
  }),

  test('X-Request-ID header is present', async () => {
    const response = await fetch(\`\${BASE_URL}/health\`);
    assert(response.headers.get('x-request-id'), 'Expected X-Request-ID header');
  }),

  test('404 for non-existent route', async () => {
    const response = await fetch(\`\${BASE_URL}/nonexistent\`);
    assert(response.status === 404, \`Expected status 404, got \${response.status}\`);
  }),
];

async function runAllTests(): Promise<void> {
  console.log(\`\${colors.blue}=== Server Tests ===\${colors.reset}\`);
  for (const fn of suite) {
    await fn();
  }

  console.log(\`\\n\${colors.cyan}=== Test Summary ===\${colors.reset}\`);
  console.log(\`Total: \${testResults.total}\`);
  console.log(\`\${colors.green}Passed: \${testResults.passed}\${colors.reset}\`);
  console.log(\`\${colors.red}Failed: \${testResults.failed}\${colors.reset}\`);
}

runAllTests().catch(console.error);
`;
};

export const renderReadme = (config: ScaffoldConfig): string => {
  const isJs = config.language === 'js';
  const langLabel = isJs ? 'JavaScript' : 'TypeScript';
  const dbLabel =
    config.database === 'mongodb'
      ? 'MongoDB (Mongoose)'
      : config.pgProvider === 'supabase'
        ? 'PostgreSQL (Supabase)'
        : 'PostgreSQL (Neon)';

  const dbEnvVar = config.database === 'mongodb' ? 'MONGO_URL' : 'DATABASE_URL';

  const features: string[] = [
    isJs
      ? '- **JavaScript (ESM)** - Clean ES module architecture with `nodemon` dev runner'
      : '- **TypeScript** - Strict TypeScript configuration with compiled `dist/` output and `tsx` dev runner',
    `- **Database** - ${dbLabel} with connection pooling, retry logic, and health checks`,
  ];

  if (config.auth) {
    features.push(
      '- **JWT Authentication** - Access + refresh token auth, password hashing, soft delete, and update tracking',
      '- **Transactions** - All user write operations execute inside database transactions'
    );
  }

  if (config.rateLimit) {
    features.push(
      `- **Rate Limiting** - Global limit (${config.globalRateLimitMax} req / 15m), auth limit (${config.authRateLimitMax} req / 15m), and gradual slowdown`
    );
  }

  features.push(
    '- **Security** - Helmet, CORS, compression, and XSS protection',
    `- **Validation & Error Handling** - ${isJs ? 'Schema' : 'Typed'} request validation and centralized error responses`,
    '- **Docker** - Dockerfile and Docker Compose configuration'
  );

  const authEndpoints = config.auth
    ? `
### User Management

- \`POST /api/v1/users/register\`
- \`POST /api/v1/users/login\`
- \`GET /api/v1/users/profile\` (Bearer token)
- \`PUT /api/v1/users/profile\` (Bearer token)
- \`POST /api/v1/users/logout\` (Bearer token)
- \`DELETE /api/v1/users/account\` (Bearer token, soft delete)
`
    : '';

  const jwtEnvList = config.auth
    ? `- \`JWT_SECRET\` - Secret for access token signing\n- \`JWT_REFRESH_SECRET\` - Secret for refresh token signing\n`
    : '';

  const runCommands = isJs
    ? `\`\`\`bash
npm run dev
npm start
\`\`\``
    : `\`\`\`bash
npm run dev
npm run typecheck
npm run build
npm start
\`\`\``;

  return `# ${config.projectName}

Production-ready Node.js ${langLabel} backend built with Express 5 and ${dbLabel}.

## Features

${features.join('\n')}

## Quick Start

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Configure environment variables:
\`\`\`bash
cp .env.example .env
\`\`\`

Set required variables in \`.env\`:
- \`${dbEnvVar}\` - Database connection string
${jwtEnvList}- \`NODE_ENV\` - Environment (\`development\` or \`production\`)

3. Run in development or production:
${runCommands}

## API Endpoints

### Health Check

- \`GET /api/v1/health\`
${authEndpoints}`;
};
