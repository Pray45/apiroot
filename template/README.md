# apiroot TypeScript Backend Server

A production-ready Node.js TypeScript backend built with Express, JWT and MongoDB. This is a solid foundation you can use for any project - it's got everything you need and nothing you don't.

## What's Included

- **TypeScript** - Strict TypeScript configuration with compiled `dist/` output and `tsx` dev runner
- **RESTful API** - Clean, organized endpoints
- **JWT Authentication** - Secure token-based auth with refresh tokens (24h access, 30d refresh)
- **MongoDB** - Database with Mongoose, includes connection retry logic and transaction support
- **Soft Delete** - User accounts can be soft-deleted with timestamp tracking
- **Update Tracking** - Automatic tracking of user updates with timestamps
- **Transactions** - All database operations use transactions (start, commit, rollback)
- **Security** - Rate limiting, CORS, XSS protection, NoSQL injection prevention
- **Account Protection** - Users can only access/modify their own accounts
- **Validation** - Comprehensive typed input validation for all data types
- **Error Handling** - Centralized error handling with proper status codes
- **Logging** - Comprehensive logging for all operations
- **Docker** - Multi-stage Docker build ready to deploy
- **Environment Config** - Centralized configuration management
- **Database Scaling** - Documentation for replica sets, sharding, and migrations

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` and set:
- `MONGO_URL` - Your MongoDB connection string
- `JWT_SECRET` - A strong random string for JWT signing
- `JWT_REFRESH_SECRET` - Another strong random string for refresh tokens
- `ALLOWED_ORIGINS` - Comma-separated list of allowed frontend URLs
- `PORT` - Server port (default: 4000)

### 3. Run the Server

Development (with auto-reload via `tsx`):
```bash
npm run dev
```

Type-checking and building:
```bash
npm run typecheck
npm run build
```

Production:
```bash
npm run build
npm start
```

The server will start on the port you set in `.env` (or default 4000).

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration - all settings in one place
│   ├── constants/       # Status codes, messages, etc.
│   ├── controllers/     # Request handlers
│   ├── middlewares/     # Auth, validation, error handling, etc.
│   ├── models/          # Database schemas & TypeScript interfaces
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic
│   ├── types/           # TypeScript declarations & shared types
│   ├── utils/           # Helper functions
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── test/                # Test files and scripts
├── .env.example         # Environment variables template
├── docker-compose.yml   # Docker Compose setup
├── Dockerfile           # Multi-stage Docker configuration
├── tsconfig.json        # TypeScript compiler config
└── package.json         # Dependencies
```

## API Endpoints

### Health Check
```
GET /api/v1/health
```
Returns server status and database connection info.

### User Management

**Register**
```
POST /api/v1/users/register
Body: {
  "email": "user@example.com",
  "name": "John Doe",
  "password": "SecurePass123"
}
```

**Login**
```
POST /api/v1/users/login
Body: {
  "email": "user@example.com",
  "password": "SecurePass123"
}
```
Returns user data and tokens.

**Get Profile** (requires auth)
```
GET /api/v1/users/profile
Headers: {
  "Authorization": "Bearer <token>"
}
```

**Update Profile** (requires auth)
```
PUT /api/v1/users/profile
Headers: {
  "Authorization": "Bearer <token>"
}
Body: {
  "name": "Updated Name"
}
```

**Logout** (requires auth)
```
POST /api/v1/users/logout
Headers: {
  "Authorization": "Bearer <token>"
}
```

**Delete Account** (requires auth - soft delete)
```
DELETE /api/v1/users/account
Headers: {
  "Authorization": "Bearer <token>"
}
```
Soft deletes the user account. The account is marked as deleted with a timestamp but not removed from the database. Users can only delete their own accounts.

## Configuration

All configuration is centralized in `src/config/env.ts`. Change values there and they'll be used throughout the app.

## Validation

The validation middleware is comprehensive and strictly typed. Example usage in routes:
```typescript
validateBody({
  required: ['email', 'name'],
  fields: {
    email: {
      required: true,
      type: 'string',
      email: true,
      minLength: 5,
      maxLength: 255,
    },
    name: {
      required: true,
      type: 'string',
      minLength: 2,
      maxLength: 50,
    },
  },
})
```

## Security Features

- **Helmet** - Security headers
- **CORS** - Configurable cross-origin access
- **Rate Limiting** - Prevents abuse (global and per-endpoint)
- **XSS Protection** - Sanitizes input
- **NoSQL Injection Prevention** - Protects MongoDB queries
- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with configurable salt rounds
- **Input Validation** - Multiple layers of validation

## Testing

```bash
# Start server
npm run dev

# Run all tests (in another terminal)
npm test
```

See `test/TESTING_GUIDE.md` for detailed testing procedures.

## Database Scaling and Migration

See `docs/DATABASE_SCALING.md` for replica sets, sharding, seeding, and migration guides.

## License

MIT
