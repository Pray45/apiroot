// Logging middleware - uses Morgan to log all requests
// Different log levels for dev vs production
import type { Express, Request, Response } from 'express';
import morgan from 'morgan';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

// Set up request logging
export const configureLogging = (app: Express): void => {
  if (env.NODE_ENV === 'production') {
    // Production: log only errors
    app.use(
      morgan('combined', {
        skip: (_req: Request, res: Response) => res.statusCode < 400,
        stream: {
          write: (message: string) => logger.error(message.trim()),
        },
      })
    );
  } else {
    // Development: log all requests
    app.use(
      morgan('dev', {
        stream: {
          write: (message: string) => logger.info(message.trim()),
        },
      })
    );
  }
};
