# Testing Guide

Complete guide for testing your TypeScript backend - APIs, security, validation, error handling, and more.

## Quick Start

1. Start your server: `npm run dev`
2. Run tests: `npm test`

That's it! The test script checks everything automatically.

## Testing Methods

### Method 1: Automated Test Script (Recommended)

The test script (`test/test-server.ts`) automatically tests everything:

```bash
npm test
```

**What it tests:**
- Health check endpoint
- User registration (valid and invalid data)
- User login (valid and invalid credentials)
- Protected routes (with/without tokens)
- Security (CORS, XSS, NoSQL injection)
- Rate limiting
- Error handling
- Validation

### Method 2: Security Testing Script

```bash
chmod +x test/security-tests.sh
./test/security-tests.sh
```

### Method 3: REST Client (VS Code)

1. Install "REST Client" extension in VS Code
2. Open `test/api-tests.http`
3. Click "Send Request" above each request
4. Replace `{{token}}` with actual token from login
