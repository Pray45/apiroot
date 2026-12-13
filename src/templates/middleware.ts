import type { ScaffoldConfig } from '../types.js';

export const renderAppTs = (config: ScaffoldConfig): string => {
  const securityImport = config.rateLimit
    ? `import { configureSecurity, configureRateLimiting } from './middlewares/security.js';`
    : `import { configureSecurity } from './middlewares/security.js';`;

  const rateLimitCall = config.rateLimit ? `\nconfigureRateLimiting(app);` : '';

  return `import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { validateEnv, env } from './config/env.js';
${securityImport}
import { configureLogging } from './middlewares/logging.js';
import { requestId } from './middlewares/request-id.js';
import { errorHandler } from './middlewares/error-handler.js';
import { notFound } from './middlewares/not-found.js';
import routes from './routes/index.js';

validateEnv();

const app: Express = express();

// Express 5 defines req.query as a getter; make it writable for sanitization middlewares.
app.use((req: Request, _res: Response, next: NextFunction) => {
  const originalQuery = req.query;
  Object.defineProperty(req, 'query', {
    ...Object.getOwnPropertyDescriptor(req, 'query'),
    value: originalQuery,
    writable: true,
    configurable: true,
  });
  next();
});

app.use(requestId);
configureSecurity(app);

app.use(express.json({ limit: env.BODY_PARSER_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: env.BODY_PARSER_LIMIT }));
${rateLimitCall}
configureLogging(app);

app.use(env.API_PREFIX, routes);
app.use(notFound);
app.use(errorHandler);

export default app;
`;
};

export const renderSecurityTs = (config: ScaffoldConfig): string => {
  const isMongo = config.database === 'mongodb';

  const imports: string[] = [
    `import type { Express, Request, Response } from 'express';`,
    `import helmet from 'helmet';`,
    `import cors from 'cors';`,
  ];

  if (config.rateLimit) {
    imports.push(
      `import rateLimit from 'express-rate-limit';`,
      `import slowDown from 'express-slow-down';`
    );
  }

  if (isMongo) {
    imports.push(`import mongoSanitize from 'express-mongo-sanitize';`);
  }

  imports.push(
    `import xss from 'xss-clean';`,
    `import compression from 'compression';`,
    `import { env } from '../config/env.js';`
  );

  if (isMongo) {
    imports.push(`import { logger } from '../utils/logger.js';`);
  }

  const mongoSanitizeBlock = isMongo
    ? `
  app.use(
    mongoSanitize({
      replaceWith: '_',
      onSanitize: ({ key }) => {
        logger.warn(\`Sanitized potentially dangerous input key: \${key}\`);
      },
    })
  );
`
    : '';

  const rateLimitBlock = config.rateLimit
    ? `
export const configureRateLimiting = (app: Express): void => {
  const globalLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    message: {
      status: false,
      message: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req: Request) => {
      return req.path === \`\${env.API_PREFIX}/health\`;
    },
    handler: (req: Request, res: Response) => {
      const resetTime = req.rateLimit?.resetTime;
      res.status(429).json({
        status: false,
        message: 'Too many requests, please slow down.',
        retryAfter: resetTime ? Math.ceil(resetTime.getTime() / 1000) : undefined,
      });
    },
  });

  app.use(\`\${env.API_PREFIX}/\`, globalLimiter);

  const authLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_AUTH_WINDOW_MS,
    max: env.RATE_LIMIT_AUTH_MAX,
    message: {
      status: false,
      message: 'Too many authentication attempts, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use(\`\${env.API_PREFIX}/users/login\`, authLimiter);
  app.use(\`\${env.API_PREFIX}/users/register\`, authLimiter);

  const speedLimiter = slowDown({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    delayAfter: env.RATE_LIMIT_SLOW_DOWN_DELAY_AFTER,
    delayMs: (hits: number) => hits * 100,
    maxDelayMs: env.RATE_LIMIT_SLOW_DOWN_MAX_DELAY,
  });

  app.use(\`\${env.API_PREFIX}/\`, speedLimiter);
};
`
    : '';

  return `${imports.join('\n')}

export const configureSecurity = (app: Express): void => {
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);

        if (!env.ALLOWED_ORIGINS.includes(origin)) {
          const msg = \`CORS policy blocked request from: \${origin}\`;
          return callback(new Error(msg), false);
        }
        return callback(null, true);
      },
      credentials: true,
      optionsSuccessStatus: 200,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Cache-Control',
        'Pragma',
      ],
      exposedHeaders: ['Content-Length', 'X-Request-ID'],
      maxAge: 600,
    })
  );

  app.use(
    compression({
      level: env.COMPRESSION_LEVEL,
      threshold: env.COMPRESSION_THRESHOLD,
      filter: (req: Request, res: Response) => {
        if (req.headers['x-no-compression']) {
          return false;
        }
        return compression.filter(req, res);
      },
    })
  );
${mongoSanitizeBlock}
  app.use(xss());
};
${rateLimitBlock}`;
};

export const renderErrorHandlerTs = (config: ScaffoldConfig): string => {
  const isMongo = config.database === 'mongodb';

  const dbErrorChecks = isMongo
    ? `  if (err.name === 'ValidationError' && err.errors) {
    const errors = Object.values(err.errors).map((e) => e.message);
    return sendError(res, MESSAGES.VALIDATION_ERROR, HTTP_STATUS.BAD_REQUEST, errors);
  }

  if (err.name === 'CastError') {
    return sendError(res, 'Invalid data format', HTTP_STATUS.BAD_REQUEST);
  }

  if (err.code === 11000 && err.keyPattern) {
    const field = Object.keys(err.keyPattern)[0];
    return sendError(res, \`\${field} already exists\`, HTTP_STATUS.CONFLICT);
  }`
    : `  if (err.code === '23505') {
    return sendError(res, 'Resource already exists', HTTP_STATUS.CONFLICT);
  }

  if (err.code === '22P02') {
    return sendError(res, 'Invalid data format', HTTP_STATUS.BAD_REQUEST);
  }`;

  const jwtErrorChecks = config.auth
    ? `
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, MESSAGES.TOKEN_EXPIRED, HTTP_STATUS.UNAUTHORIZED);
  }
`
    : '';

  return `import type { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { MESSAGES } from '../constants/messages.js';
import { env } from '../config/env.js';

interface ExtendedError extends Error {
  statusCode?: number;
  status?: number;
  code?: number | string;
  keyPattern?: Record<string, unknown>;
  errors?: Record<string, { message: string }>;
}

export const errorHandler = (
  err: ExtendedError,
  req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  logger.error('Error:', {
    requestId: req.id,
    error: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  if (err.message?.includes('CORS')) {
    return sendError(res, 'CORS policy violation', HTTP_STATUS.FORBIDDEN);
  }

${dbErrorChecks}
${jwtErrorChecks}
  const statusCode = err.statusCode ?? err.status;
  if (statusCode) {
    return sendError(res, err.message, statusCode);
  }

  return sendError(
    res,
    err.message || MESSAGES.INTERNAL_ERROR,
    HTTP_STATUS.INTERNAL_SERVER_ERROR
  );
};
`;
};

export const renderRoutesIndexTs = (config: ScaffoldConfig): string => {
  if (!config.auth) {
    return `import express from 'express';
import healthRoutes from './health-route.js';

const router = express.Router();

router.use('/health', healthRoutes);

export default router;
`;
  }

  return `import express from 'express';
import userRoutes from './user-route.js';
import healthRoutes from './health-route.js';

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/users', userRoutes);

export default router;
`;
};

export const renderDeclarationsDts = (config: ScaffoldConfig): string => {
  const mongoSanitizeDecl =
    config.database === 'mongodb'
      ? `
declare module 'express-mongo-sanitize' {
  import type { Request, RequestHandler } from 'express';
  interface MongoSanitizeOptions {
    replaceWith?: string;
    allowDots?: boolean;
    dryRun?: boolean;
    onSanitize?: (params: { req: Request; key: string }) => void;
  }
  const mongoSanitize: (options?: MongoSanitizeOptions) => RequestHandler;
  export default mongoSanitize;
}
`
      : '';

  return `declare module 'xss-clean' {
  import type { RequestHandler } from 'express';
  const xss: () => RequestHandler;
  export default xss;
}
${mongoSanitizeDecl}`;
};

export const renderExpressDts = (config: ScaffoldConfig): string => {
  const imports = config.auth ? `import type { JwtPayload } from 'jsonwebtoken';\n\n` : '';
  const authProps = config.auth
    ? `      user?: JwtPayload | string;\n      userId?: string;\n      userEmail?: string;\n`
    : '';
  const rateLimitProps = config.rateLimit
    ? `      rateLimit?: {\n        limit: number;\n        current: number;\n        remaining: number;\n        resetTime?: Date;\n      };\n`
    : '';

  return `${imports}declare global {
  namespace Express {
    interface Request {
      id?: string;
${authProps}${rateLimitProps}    }
  }
}

export {};
`;
};
