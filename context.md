# Project Context (`apiroot`)

## Project Overview
- **Purpose**: Interactive npm CLI tool (`npx apiroot <project-name>`) that scaffolds a production-ready Node.js backend in **JavaScript** or **TypeScript** with Express 5, selectable database (`MongoDB` or `PostgreSQL` on `Neon` or `Supabase`), optional JWT authentication + user management, and optional rate limiting (`10`/`20` auth max, `100`/`300`/`500` general max).
- **Tech Stack**:
  - **CLI**: TypeScript (`ES2022` / `NodeNext`), `fs-extra`, `@inquirer/prompts`, `typescript` (`ts.transpileModule` for JS output), compiled to `dist/index.js`.
  - **Template Backend**: Express 5 (`express@^5.1.0`), `mongoose@^8.19.4` (MongoDB) or `pg@^8.13.1` (+ `@supabase/supabase-js` for Supabase), `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-slow-down`, `express-mongo-sanitize`, `xss-clean`, `compression`, `morgan`, `dotenv`, plus `nodemon` (JS) or `tsx` + `typescript` (TS).

## Directory Map
- `src/index.ts` — CLI entry point (`#!/usr/bin/env node`), parses CLI args/flags, validates project name (`/^[a-z0-9-]+$/i`) and target dir, resolves interactive options, and runs generator.
- `src/types.ts` — `ScaffoldConfig`, `CliOptions`, `LanguageType`, `DatabaseType`, `PostgresProvider`, `AuthRateLimitMax`, `GlobalRateLimitMax`.
- `src/prompts.ts` — `parseCliArgs()`, `printUsage()`, and `resolveScaffoldConfig()` interactive `@inquirer/prompts` flow (Language JS/TS -> Database -> Neon/Supabase -> Auth -> Rate Limit -> Auth max `10`/`20` & General max `100`/`300`/`500`).
- `src/generator.ts` — `generateProject()` copies base `template/`, writes stack-specific files, prunes unused modules, and transpiles `.ts` -> `.js` via `ts.transpileModule` when `language === 'js'`.
- `src/templates/config.ts` — Renders `package.json`, `Dockerfile` (JS), `.env.example`, `docker-compose.yml`, `src/config/env.ts` (with strict `validateEnv()`), and `src/config/database.ts`.
- `src/templates/middleware.ts` — Renders `src/app.ts`, `src/middlewares/security.ts`, `src/middlewares/error-handler.ts`, `src/routes/index.ts`, `src/types/declarations.d.ts`, `src/types/express.d.ts`.
- `src/templates/postgres-auth.ts` — Renders `src/db/schema.sql`, `src/models/user-model.ts`, `src/services/user-service.ts`, and `src/middlewares/auth.ts` for PostgreSQL + Auth.
- `src/templates/docs-tests.ts` — Renders tailored `README.md` and `test/test-server.ts`.
- `test/cli.test.ts` — Node test suite verifying CLI scaffolding across JS/TS, MongoDB/Neon/Supabase, auth/no-auth, rate-limit/no-rate-limit, and error cases.
- `package.json` / `tsconfig.json` — Root CLI package metadata (`bin.apiroot -> dist/index.js`) and TypeScript config.
- `template/` — Base MongoDB + Auth + RateLimit TypeScript backend template (`src/utils/app-error.ts`, `src/config/*`, `src/controllers/*`, `src/models/*`, `src/services/*`, `src/routes/*`, `src/middlewares/*`, `src/utils/*`, `src/constants/*`, `src/types/*`).

## Architecture and Data Flow
- Interactive CLI flow in `src/prompts.ts`:
  1. `Select language:` `JavaScript` | `TypeScript`
  2. `Select database:` `MongoDB` | `PostgreSQL`
  3. If `PostgreSQL`: `Select PostgreSQL provider:` `Neon` | `Supabase`
  4. `Include authentication (JWT + user management)?` `Yes` | `No`
  5. If `Auth === Yes`: `Enable rate limiting?` `Yes` | `No`
  6. If `Rate limiting === Yes`: `Max auth requests per 15-minute window:` (`10` | `20`) and `Max general requests per 15-minute window:` (`100` | `300` | `500`)
- Generated backend HTTP pipeline:
  1. Express 5 `req.query` descriptor writability wrapper
  2. `requestId` (`X-Request-ID`)
  3. `configureSecurity` (trust proxy, Helmet, CORS, compression, `express-mongo-sanitize` for MongoDB only, `xss-clean`)
  4. `express.json` & `express.urlencoded`
  5. `configureRateLimiting` (only when `rateLimit === true`)
  6. `configureLogging` -> `env.API_PREFIX` (`/api/v1`) -> `/health` (+ `/users` when `auth === true`) -> `notFound` -> `errorHandler`

## Backend Reference (API Routes under `/api/v1`)
- `GET /health` — Server + database health (`200` connected, `503` disconnected)
- When `auth === true`:
  - `POST /users/register`, `POST /users/login`, `GET /users/profile`, `PUT /users/profile`, `POST /users/logout`, `DELETE /users/account` (transactional in both Mongoose and `pg`).

## Configuration & Commands
- **Root CLI**: `npm run typecheck`, `npm run build`, `npm test`
- **Generated TS Projects**: `npm run typecheck`, `npm run build`, `npm run dev`, `npm start`, `npm test`
- **Generated JS Projects**: `npm run dev` (`nodemon src/server.js`), `npm start` (`node src/server.js`), `npm test` (`node test/test-server.js`)

## Recent Changes
- Renamed the package and CLI binary to `apiroot` across `package.json`, `package-lock.json`, `src/prompts.ts`, `README.md`, `template/README.md`, and `test/cli.test.ts`.
- Added JavaScript (`js`) generation parity alongside TypeScript (`ts`) and made `Select language:` (`JavaScript` | `TypeScript`) the first interactive CLI prompt (plus `--lang <js|ts>`, `--js`, `--ts` flags).
- Moved runtime `AppError` into `template/src/utils/app-error.ts` so `src/types/` is pure TypeScript declarations and can be cleanly omitted in JS projects; added `transpileTreeToJs()` using `typescript` (`ts.transpileModule`), JS `package.json` (`nodemon`), and single-stage JS `Dockerfile`.
- Verified JS (`js-mongo-auth`, `js-neon-auth`, `js-supa-noauth`) and TS variants via CLI tests and runtime Express smoke checks.

## Known Issues and Decisions
- Generating JavaScript uses `ts.transpileModule` from the `typescript` runtime dependency so JS and TS share one single source of truth for all DB/Auth/RateLimit logic without template drift.
- Live DB-backed integration tests (`test/test-server.js` / `test/test-server.ts`) require a running database instance (MongoDB replica set or PostgreSQL).
