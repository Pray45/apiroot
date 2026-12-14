# apiroot

Scaffold a production-ready Node.js **Express 5** backend in seconds, in either **JavaScript** or **TypeScript**, with your choice of **MongoDB** or **PostgreSQL** (**Neon** or **Supabase**), optional JWT authentication, and configurable rate limiting.

- **Package**: `@pray45/apiroot` (`v1.3.0`, GitHub Packages) · CLI binary: `apiroot`
- **Public npm**: `apiroot` (`npx apiroot <project-name>`)

---

## Quick Start

### Via npm

```bash
npx apiroot my-api
```

### Via GitHub Packages (`@pray45/apiroot`)

Configure npm to resolve the `@pray45` scope from GitHub Packages (requires a GitHub personal access token with `read:packages` scope):

```ini
# .npmrc
@pray45:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Then run with `npx` or install globally:

```bash
npx @pray45/apiroot my-api
# or
npm install -g @pray45/apiroot
apiroot my-api
```

### Run the Generated Project

```bash
cd my-api
npm install
cp .env.example .env
# Edit .env with your database URL and JWT secrets (if auth is enabled)
npm run dev
```

Your API starts at `http://localhost:4000` with a health check at `GET /api/v1/health`.

> **Project Name Rules**: `<project-name>` is required, may only contain letters, numbers, and hyphens (`a-z`, `0-9`, `-`), and the target directory must not already exist. If scaffolding fails partway through, the partially created directory is automatically removed.

---

## Interactive Setup

When you run `apiroot <project-name>` without overriding flags, the CLI prompts you step by step:

1. **Language**: `JavaScript` or `TypeScript`
2. **Database**: `MongoDB` or `PostgreSQL`
3. **PostgreSQL provider** *(if PostgreSQL is selected)*: `Neon` or `Supabase`
4. **Authentication**: `Yes` or `No` — JWT access & refresh tokens, `bcryptjs` password hashing, user routes, soft delete, update tracking, and database transactions
5. **Rate limiting** *(only prompted if Authentication is enabled)*: `Yes` or `No`
6. **Rate limit thresholds** *(only prompted if Rate limiting is enabled)*:
   - Max auth requests per 15-minute window: `10` or `20`
   - Max general requests per 15-minute window: `100`, `300`, or `500`

---

## Non-Interactive CLI Usage

Pass flags to skip prompts in scripts or CI:

```bash
npx @pray45/apiroot <project-name> [options]
```

| Flag | Values | Description |
| :--- | :--- | :--- |
| `--lang` | `js`, `ts` | Target language (`--js` and `--ts` shorthands also work) |
| `--db` | `mongodb`, `postgresql` | Database engine |
| `--pg-provider` | `neon`, `supabase` | PostgreSQL provider (used with `--db postgresql`) |
| `--auth` / `--no-auth` | — | Include or omit JWT authentication and user routes |
| `--rate-limit` / `--no-rate-limit` | — | Enable or disable rate limiting (used when auth is enabled) |
| `--auth-max` | `10`, `20` | Max auth requests per 15-minute window (`/users/login`, `/users/register`) |
| `--max-requests` | `100`, `300`, `500` | Max general requests per 15-minute window |
| `-y, --yes` | — | Accept defaults (`ts`, `mongodb`, `--auth`, `--rate-limit`, `20`, `500`) |
| `-h, --help` | — | Show CLI help |

### Examples

```bash
# TypeScript + Neon PostgreSQL + Auth + Rate Limiting (10 auth / 300 general)
npx @pray45/apiroot my-api --ts --db postgresql --pg-provider neon --auth --rate-limit --auth-max 10 --max-requests 300

# JavaScript + Supabase PostgreSQL (no auth)
npx @pray45/apiroot my-service --js --db postgresql --pg-provider supabase --no-auth

# Quick defaults (TypeScript + MongoDB + Auth + Rate Limiting)
npx @pray45/apiroot my-api --yes
```

---

## What's Included

- **JavaScript or TypeScript (Single-Source Parity)**
  - **TypeScript**: Strict ES modules (`ES2022` / `NodeNext`), `tsx watch` dev runner, `tsc` compilation to `dist/`, and Express/package type declarations (`src/types/`).
  - **JavaScript**: Clean ESM (`"type": "module"`) transpiled from the TypeScript template via `ts.transpileModule`, `nodemon` dev runner, and no `tsconfig*.json` or `src/types/` boilerplate.
- **Database Support**
  - **MongoDB (`mongoose@^8.19.4`)**: Configurable pool sizing, exponential-backoff connection retries, schema indexes (`createdAt`, `isDeleted`, `isUpdated`), Mongoose replica-set transactions, and `docs/DATABASE_SCALING.md`.
  - **PostgreSQL (`pg@^8.13.1`)**: Connection pool with retry logic, `DATABASE_SSL` normalization (`sslmode=require`), automatic `users` table & index initialization (`ensureSchema()` + `src/db/schema.sql` when auth is enabled), parameterized SQL queries, and `BEGIN` / `COMMIT` / `ROLLBACK` transactions.
  - **Supabase Support**: When `Supabase` is selected, includes `@supabase/supabase-js` and a `getSupabaseAdminClient()` helper configured via `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- **Authentication & User Management *(optional)***
  - JWT access tokens (`24h` default) and refresh tokens (`30d` default), `bcryptjs` password hashing (`12` rounds default), Bearer token verification middleware, soft delete (`isDeleted` / `is_deleted`), update tracking (`isUpdated` / `is_updated`), and transactional user mutations.
  - When `--no-auth` is chosen, auth models, services, user routes/controllers, JWT/password helpers, and `app-error` are omitted from the generated project.
- **Security & Middleware Pipeline (Express 5)**
  - Express 5 `req.query` descriptor writability wrapper for sanitization compatibility
  - Request tracing via `X-Request-ID` header (`src/middlewares/request-id.*`)
  - `helmet` (CSP, HSTS 1-year with subdomains & preload, `strict-origin-when-cross-origin` referrer policy)
  - `cors` (allowlist driven by `ALLOWED_ORIGINS`, `credentials: true`)
  - `compression` (respects `x-no-compression` header)
  - `express-mongo-sanitize` (MongoDB only) + `xss-clean`
  - `express-rate-limit` (global limiter skipping `/health`, auth limiter on `/users/login` & `/users/register`) + `express-slow-down` (delays after `50` hits up to `20000ms`) when rate limiting is enabled
  - Request body size limit (`10kb` default), Morgan HTTP logging, and graceful shutdown (`SIGTERM`, `SIGINT` with 10s force timeout, `uncaughtException`, `unhandledRejection`)
- **Validation & Centralized Error Handling**
  - Schema-based request body/query/params validation and uniform JSON response envelopes.
  - Centralized `errorHandler` mapping CORS violations, Mongoose (`ValidationError`, `CastError`, duplicate key `11000`), PostgreSQL (`23505`, `22P02`), and JWT (`JsonWebTokenError`, `TokenExpiredError`) errors to clean HTTP status codes.
- **Fail-Fast Environment Validation**
  - `validateEnv()` runs before mounting Express routes and exits immediately with actionable diagnostics if required variables are missing, still set to example placeholders, or use invalid DB URI schemes (`mongodb://` / `mongodb+srv://` or `postgresql://` / `postgres://`).
- **Docker Ready**
  - **TypeScript**: Multi-stage `node:20-alpine` `Dockerfile` building `dist/` and running as non-root `nodejs` user with a `/api/v1/health` `HEALTHCHECK`.
  - **JavaScript**: Single-stage `node:20-alpine` `Dockerfile` (`npm ci --omit=dev`) running `src/server.js` as non-root `nodejs` user with `HEALTHCHECK`.
  - **`docker-compose.yml`**: Pre-wired `backend` service paired with `mongo:7.0` (MongoDB) or `postgres:16-alpine` (PostgreSQL).

---

## Environment Configuration (`.env`)

Copy `.env.example` to `.env` before starting your server.

### Required at Startup (`validateEnv()`)

| Stack | Required Variables |
| :--- | :--- |
| **MongoDB** | `NODE_ENV`, `MONGO_URL` (`mongodb://` or `mongodb+srv://`) |
| **PostgreSQL (Neon / Supabase)** | `NODE_ENV`, `DATABASE_URL` (`postgresql://` or `postgres://`) |
| **With Auth enabled** | Also `JWT_SECRET`, `JWT_REFRESH_SECRET` |

### Optional & Defaulted Variables

| Category | Variables & Defaults |
| :--- | :--- |
| **Server & HTTP** | `PORT` (`4000`), `API_PREFIX` (`/api/v1`), `ALLOWED_ORIGINS` (`http://localhost:4000,http://localhost:5173`), `BODY_PARSER_LIMIT` (`10kb`), `COMPRESSION_THRESHOLD` (`1024`), `COMPRESSION_LEVEL` (`6`), `LOG_LEVEL` (`debug` in dev, `error` in prod), `FRONTEND_URL` (`http://localhost:5173`) |
| **MongoDB Pool & Retry** | `MONGO_MAX_POOL_SIZE` (`10`), `MONGO_SERVER_SELECTION_TIMEOUT` (`5000`), `MONGO_SOCKET_TIMEOUT` (`45000`), `MONGO_MAX_RETRIES` (`5`), `MONGO_RETRY_DELAY_MS` (`2000`) |
| **PostgreSQL Pool & Retry** | `DATABASE_SSL` (`true`), `DB_MAX_POOL_SIZE` (`10`), `DB_IDLE_TIMEOUT_MS` (`30000`), `DB_CONNECTION_TIMEOUT_MS` (`10000`), `DB_MAX_RETRIES` (`5`), `DB_RETRY_DELAY_MS` (`2000`) |
| **Supabase Client *(optional)*** | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| **JWT & Password *(auth)*** | `JWT_EXPIRE` (`24h`), `JWT_REFRESH_EXPIRE` (`30d`), `BCRYPT_SALT_ROUNDS` (`12`) |
| **Rate Limiting *(when enabled)*** | `RATE_LIMIT_WINDOW_MS` (`900000`), `RATE_LIMIT_MAX_REQUESTS` (`100` / `300` / `500`), `RATE_LIMIT_AUTH_WINDOW_MS` (`900000`), `RATE_LIMIT_AUTH_MAX` (`10` / `20`), `RATE_LIMIT_SLOW_DOWN_DELAY_AFTER` (`50`), `RATE_LIMIT_SLOW_DOWN_MAX_DELAY` (`20000`) |
| **Testing** | `TEST_BASE_URL` (`http://localhost:4000/api/v1`), `TEST_TIMEOUT_MS` (`5000`), `TEST_REQUEST_DELAY_MS` (`100`), `TEST_RATE_LIMIT_MAX_ATTEMPTS` (`authMax + 1`) |

---

## API Endpoints

All endpoints are mounted under `API_PREFIX` (default `/api/v1`):

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | No | Server uptime and DB status (`200` connected, `503` disconnected) |
| `POST` | `/api/v1/users/register` | No | Register a new user and return access/refresh tokens |
| `POST` | `/api/v1/users/login` | No | Authenticate user and return access/refresh tokens |
| `GET` | `/api/v1/users/profile` | Bearer | Get current user profile |
| `PUT` | `/api/v1/users/profile` | Bearer | Update current user profile (`name`) |
| `POST` | `/api/v1/users/logout` | Bearer | Revoke stored access and refresh tokens |
| `DELETE` | `/api/v1/users/account` | Bearer | Soft-delete current user account |

> `/api/v1/users/*` routes are included only when Authentication is enabled.
>
> **Validation rules**: Registration requires a valid `email` (`5–255` chars), alphanumeric `name` (`2–50` chars, spaces allowed), and `password` (`8+` chars with uppercase, lowercase, and numbers).

---

## Generated Project Scripts

**TypeScript projects:**

- `npm run dev` — Start dev server with `tsx watch src/server.ts`
- `npm run typecheck` — Type-check source and tests (`tsc --noEmit && tsc -p tsconfig.test.json --noEmit`)
- `npm run build` — Compile `src/` to `dist/`
- `npm start` — Run compiled `dist/server.js`
- `npm test` — Run API integration tests (`tsx test/test-server.ts`) against a running server
- `npm run test:security` — Run shell security checks (`bash test/security-tests.sh`)
- `npm run lint` — Run ESLint (`eslint src/**/*.ts`) *(requires ESLint if used)*
- `npm run format` — Format code (`prettier --write src/**/*.ts`) *(requires Prettier if used)*

**JavaScript projects:**

- `npm run dev` — Start dev server with `nodemon src/server.js`
- `npm start` — Run `node src/server.js`
- `npm test` — Run API integration tests (`node test/test-server.js`) against a running server
- `npm run test:security` — Run shell security checks (`bash test/security-tests.sh`)
- `npm run lint` — Run ESLint (`eslint src/**/*.js`) *(requires ESLint if used)*
- `npm run format` — Format code (`prettier --write src/**/*.js`) *(requires Prettier if used)*

---

## Generated Project Structure

```text
my-api/
├── docs/
│   └── DATABASE_SCALING.md   # MongoDB scaling guide (MongoDB only)
├── src/
│   ├── config/               # env validation (validateEnv) & DB connection pool/retry
│   ├── constants/            # HTTP status codes and response messages
│   ├── controllers/          # Health and user route handlers
│   ├── db/                   # schema.sql (PostgreSQL + Auth only)
│   ├── middlewares/          # Auth, validation, security, rate limiting, logging, requestId, errors
│   ├── models/               # Mongoose schema or PostgreSQL UserModel (Auth only)
│   ├── routes/               # Express route definitions
│   ├── services/             # Transactional user service (Auth only)
│   ├── types/                # TypeScript declarations (TypeScript only)
│   ├── utils/                # JWT, password, app-error, validation, logger, response helpers
│   ├── app.ts|js             # Express 5 app & middleware pipeline
│   └── server.ts|js          # HTTP server entry point & graceful shutdown
├── test/
│   ├── api-tests.http        # REST Client request collection
│   ├── quick-test.sh         # Quick endpoint smoke script
│   ├── security-tests.sh     # Security header & rate-limit test script
│   ├── test-server.ts|js     # Automated integration test suite
│   └── TESTING_GUIDE.md      # Testing instructions
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore rules
├── docker-compose.yml        # Local API + MongoDB/PostgreSQL containers
├── Dockerfile                # Multi-stage (TS) or single-stage (JS) Alpine image
├── package.json
├── README.md                 # Tailored stack-specific README
├── tsconfig.json             # TypeScript only
└── tsconfig.test.json        # TypeScript only
```

---

## Repository & Local Development

This repository contains both the `apiroot` CLI package and the marketing/interactive documentation site under `landing/`.

### Developing the CLI (`@pray45/apiroot`)

```bash
git clone https://github.com/Pray45/apiroot.git
cd apiroot
npm install
npm run typecheck
npm run build
npm test
```

Root scripts:
- `npm run dev` — Run CLI directly via `tsx src/index.ts`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run build` — Compile CLI (`dist/index.js`)
- `npm test` — Run CLI scaffold test suite (`tsx --test test/cli.test.ts`)
- `npm link` — Link `apiroot` binary globally for local testing (`apiroot test-app`)

### Developing the Landing Page (`landing/`)

`landing/` is a React 19 + Vite + Tailwind CSS v4 web app featuring an interactive CLI command builder, stack showcase, testing overview, and FAQ:

```bash
cd landing
npm install
npm run dev      # Start Vite dev server
npm run lint     # Run ESLint
npm run build    # Build production bundle
npm run preview  # Preview production build
```

### Publishing (`@pray45/apiroot`)

`package.json` is configured to publish `@pray45/apiroot` (`1.3.0`) to GitHub Packages (`https://npm.pkg.github.com`) via `publishConfig.registry` and `.npmrc` (`GITHUB_TOKEN` required):

```bash
npm run build
npm publish
```

---

## Requirements

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

## License

MIT
