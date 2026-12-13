// JWT utilities - handle token generation and verification
// Uses settings from the centralized config
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { TokenPayload } from '../types/index.js';

export interface DecodedToken extends JwtPayload, TokenPayload {
  id?: string;
}

// Generate an access token (short-lived)
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRE,
  });
};

// Generate a refresh token (long-lived)
export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRE,
  });
};

// Verify an access token - throws error if invalid
export const verifyAccessToken = (token: string): DecodedToken => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === 'string') {
      throw new Error('Invalid or expired access token');
    }
    return decoded as DecodedToken;
  } catch {
    throw new Error('Invalid or expired access token');
  }
};

// Verify a refresh token - throws error if invalid
export const verifyRefreshToken = (token: string): DecodedToken => {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    if (typeof decoded === 'string') {
      throw new Error('Invalid or expired refresh token');
    }
    return decoded as DecodedToken;
  } catch {
    throw new Error('Invalid or expired refresh token');
  }
};

// Decode token without verification (useful for debugging)
export const decodeToken = (token: string): string | JwtPayload | null => {
  return jwt.decode(token);
};
