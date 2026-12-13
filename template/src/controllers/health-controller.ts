import type { Request, Response } from 'express';
import { sendSuccess } from '../utils/response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { env } from '../config/env.js';
import { isDatabaseConnected } from '../config/database.js';

export const healthCheck = (_req: Request, res: Response): Response => {
  const healthStatus = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.NODE_ENV,
    database: isDatabaseConnected() ? 'connected' : 'disconnected',
    version: process.env.npm_package_version || '1.0.0',
  };

  const statusCode =
    healthStatus.database === 'connected' ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;

  return sendSuccess(res, healthStatus, 'Server is running', statusCode);
};
