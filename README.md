# apiroot

Scaffold a production-ready Node.js Express 5 backend in seconds, in either **JavaScript** or **TypeScript**, with your choice of **MongoDB** or **PostgreSQL** (**Neon** or **Supabase**), optional JWT authentication, and configurable rate limiting.

---

## Quick Start

Create a new backend project:

```bash
npx apiroot my-api
```

Then configure and run it:

```bash
cd my-api
npm install
cp .env.example .env
# Edit .env with your database URL and JWT secrets
npm run dev
```

Your API starts at `http://localhost:4000` with a health check at `GET /api/v1/health`.

---

## Interactive Setup

When you run `npx apiroot <project-name>`, the CLI walks you through:

1. **Language**: `JavaScript` or `TypeScript`
2. **Database**: `MongoDB` or `PostgreSQL`
3. **PostgreSQL provider** *(if PostgreSQL is selected)*: `Neon` or `Supabase`
4. **Authentication**: `Yes` or `No` — JWT access & refresh tokens, password hashing, user routes, soft delete, update tracking, and database transactions
5. **Rate limiting** *(if Authentication is enabled)*: `Yes` or `No`
6. **Rate limit thresholds** *(if Rate limiting is enabled)*:
   - Max auth requests per 15-minute window: `10` or `20`
   - Max general requests per 15-minute window: `100`, `300`, or `500`

---

## What's Included

- **JavaScript or TypeScript** — Native ESM JavaScript (`nodemon`) or strict TypeScript (`tsx` + `tsc`)
- **Database Support**
  - **MongoDB**: Mongoose with connection retry logic, indexes, and replica-set transactions
  - **PostgreSQL (Neon / Supabase)**: `pg` connection pool with retry logic, SQL schema auto-initialization, parameterized queries, `BEGIN`/`COMMIT`/`ROLLBACK` transactions, and optional `@supabase/supabase-js` client for Supabase
- **Authentication & User Management** *(optional)* — Register, login, profile read/update, logout, and soft-delete account
- **Security Hardening** — Helmet headers, CORS allowlist, response compression, XSS sanitization, NoSQL injection sanitization (MongoDB), request IDs (`X-Request-ID`), and optional rate limiting + slow-down
- **Validation & Error Handling** — Schema-based body/query/params validation and centralized error formatting
- **Fail-Fast Env Validation** — Validates `.env` on startup and reports missing, invalid, or unedited placeholder variables clearly
- **Docker Ready** — Tailored `Dockerfile` and `docker-compose.yml` for your selected language and database

---

## Non-Interactive CLI Usage

Pass flags to skip prompts in scripts or CI:

```bash
npx apiroot <project-name> [options]
```

| Flag | Values | Description |
| :--- | :--- | :--- |
| `--lang` | `js`, `ts` | Target language (`--js` and `--ts` shorthands also work) |
| `--db` | `mongodb`, `postgresql` | Database engine |
| `--pg-provider` | `neon`, `supabase` | PostgreSQL provider (used with `--db postgresql`) |
| `--auth` / `--no-auth` | — | Include or omit JWT authentication and user routes |
| `--rate-limit` / `--no-rate-limit` | — | Enable or disable rate limiting (when auth is enabled) |
| `--auth-max` | `10`, `20` | Max auth requests per 15-minute window |
| `--max-requests` | `100`, `300`, `500` | Max general requests per 15-minute window |
| `-y, --yes` | — | Accept defaults (`ts`, `mongodb`, `--auth`, `--rate-limit`, `20`, `500`) |
| `-h, --help` | — | Show CLI help |

### Examples

```bash
# TypeScript + Neon PostgreSQL + Auth + Rate Limiting (10 auth / 300 general)
npx apiroot my-api --ts --db postgresql --pg-provider neon --auth --rate-limit --auth-max 10 --max-requests 300

# JavaScript + Supabase PostgreSQL (no auth)
npx apiroot my-service --js --db postgresql --pg-provider supabase --no-auth

# Quick defaults (TypeScript + MongoDB + Auth + Rate Limiting)
npx apiroot my-api --yes
```

---

## Environment Configuration (`.env`)

Before starting your generated server, copy `.env.example` to `.env` and replace the placeholder values. The server checks required variables at startup and exits immediately with a clear list if any are missing or still set to example placeholders.

| Stack | Required Variables |
| :--- | :--- |
| **MongoDB** | `NODE_ENV`, `MONGO_URL` |
| **PostgreSQL (Neon / Supabase)** | `NODE_ENV`, `DATABASE_URL` |
| **With Auth enabled** | Also `JWT_SECRET`, `JWT_REFRESH_SECRET` |

---

## API Endpoints

All endpoints are mounted under `API_PREFIX` (default `/api/v1`):

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | No | Server uptime and database connection status |
| `POST` | `/api/v1/users/register` | No | Register a new user and return tokens |
| `POST` | `/api/v1/users/login` | No | Authenticate user and return tokens |
| `GET` | `/api/v1/users/profile` | Bearer | Get current user profile |
| `PUT` | `/api/v1/users/profile` | Bearer | Update current user profile |
| `POST` | `/api/v1/users/logout` | Bearer | Revoke stored access and refresh tokens |
| `DELETE` | `/api/v1/users/account` | Bearer | Soft-delete current user account |

> `/api/v1/users/*` routes are included only when Authentication is enabled.

---

## Generated Project Scripts

**TypeScript projects:**

- `npm run dev` — Start dev server with `tsx watch`
- `npm run typecheck` — Run TypeScript type checking
- `npm run build` — Compile `src/` to `dist/`
- `npm start` — Run compiled `dist/server.js`
- `npm test` — Run API integration tests (`tsx test/test-server.ts`) against a running server

**JavaScript projects:**

- `npm run dev` — Start dev server with `nodemon`
- `npm start` — Run `src/server.js`
- `npm test` — Run API integration tests (`node test/test-server.js`) against a running server

---

## Generated Project Structure

```text
my-api/
├── src/
│   ├── config/          # Environment validation and database connection
│   ├── constants/       # HTTP status codes and response messages
│   ├── controllers/     # Route request handlers
│   ├── db/              # schema.sql (PostgreSQL + Auth only)
│   ├── middlewares/     # Auth, validation, security, rate limiting, error handling
│   ├── models/          # Mongoose schema or PostgreSQL UserModel (Auth only)
│   ├── routes/          # Express route definitions
│   ├── services/        # Transactional business logic (Auth only)
│   ├── types/           # TypeScript declarations (TypeScript only)
│   ├── utils/           # JWT, password, validation, logger, response helpers
│   ├── app.ts|js        # Express app configuration
│   └── server.ts|js     # HTTP server entry point & graceful shutdown
├── test/                # Automated test script, shell scripts, and .http requests
├── .env.example         # Environment variables template
├── Dockerfile           # Container image definition
├── docker-compose.yml   # Local API + database containers
└── package.json
```

---

## Developing `apiroot` Locally

```bash
git clone https://github.com/Pray45/apiroot.git
cd apiroot
npm install
npm run build
npm test
```

To test the CLI globally on your machine:

```bash
npm link
apiroot test-app
```

---

## Requirements

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

## License

MIT
