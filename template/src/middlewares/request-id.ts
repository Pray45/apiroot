// Request ID middleware - adds a unique ID to every request
// Useful for tracking requests in logs
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';

// Generate a unique ID for each request
export const requestId = (req: Request, res: Response, next: NextFunction): void => {
  req.id = randomUUID();
  res.setHeader('X-Request-ID', req.id);
  next();
};
