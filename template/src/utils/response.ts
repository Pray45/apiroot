// Response helpers - standardize how we send responses
// All API responses follow the same format
import type { Response } from 'express';
import { HTTP_STATUS } from '../constants/http-status.js';

export interface SuccessResponseBody<T = unknown> {
  status: true;
  message: string;
  data?: T;
}

export interface ErrorResponseBody {
  status: false;
  message: string;
  errors?: unknown;
}

// Send a successful response
export const sendSuccess = <T = unknown>(
  res: Response,
  data: T | null = null,
  message = 'Success',
  statusCode: number = HTTP_STATUS.OK
): Response<SuccessResponseBody<T>> => {
  return res.status(statusCode).json({
    status: true,
    message,
    ...(data !== null && { data }),
  });
};

// Send an error response
export const sendError = (
  res: Response,
  message = 'Internal server error',
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  errors: unknown = null
): Response<ErrorResponseBody> => {
  const response: ErrorResponseBody = {
    status: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};
