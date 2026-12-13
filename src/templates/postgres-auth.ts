export const renderPgSchemaSql = (): string => `-- PostgreSQL schema for users table
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  password TEXT NOT NULL,
  access_token TEXT DEFAULT NULL,
  refresh_token TEXT DEFAULT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_updated BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  last_updated_at TIMESTAMPTZ DEFAULT NULL,
  last_login TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_created_at ON users (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_is_deleted ON users (is_deleted);
CREATE INDEX IF NOT EXISTS idx_users_is_updated ON users (is_updated);
`;

export const renderPgUserModelTs = (): string => `import type { PoolClient } from 'pg';
import { pool } from '../config/database.js';

export interface IUser {
  id: string;
  email: string;
  name: string;
  password?: string;
  accessToken: string | null;
  refreshToken: string | null;
  isActive: boolean;
  isUpdated: boolean;
  isDeleted: boolean;
  deletedAt: Date | null;
  lastUpdatedAt: Date | null;
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type PublicUser = Omit<IUser, 'password' | 'accessToken' | 'refreshToken'>;

interface UserRow {
  id: string;
  email: string;
  name: string;
  password?: string;
  access_token: string | null;
  refresh_token: string | null;
  is_active: boolean;
  is_updated: boolean;
  is_deleted: boolean;
  deleted_at: Date | null;
  last_updated_at: Date | null;
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

const mapUserRow = (row: UserRow): IUser => ({
  id: row.id,
  email: row.email,
  name: row.name,
  ...(row.password !== undefined && { password: row.password }),
  accessToken: row.access_token,
  refreshToken: row.refresh_token,
  isActive: row.is_active,
  isUpdated: row.is_updated,
  isDeleted: row.is_deleted,
  deletedAt: row.deleted_at,
  lastUpdatedAt: row.last_updated_at,
  lastLogin: row.last_login,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const toPublicUser = (user: IUser): PublicUser => {
  const { password: _pw, accessToken: _at, refreshToken: _rt, ...publicUser } = user;
  return publicUser;
};

type QueryExecutor = Pick<PoolClient, 'query'>;

export const UserModel = {
  async findByEmail(
    email: string,
    options: { includePassword?: boolean; includeDeleted?: boolean } = {},
    client: QueryExecutor = pool
  ): Promise<IUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const passwordCol = options.includePassword ? ', password' : '';
    const deletedClause = options.includeDeleted ? '' : 'AND is_deleted = FALSE';

    const result = await client.query<UserRow>(
      \`SELECT id, email, name\${passwordCol}, access_token, refresh_token,
              is_active, is_updated, is_deleted, deleted_at, last_updated_at,
              last_login, created_at, updated_at
       FROM users
       WHERE email = $1 \${deletedClause}
       LIMIT 1\`,
      [normalizedEmail]
    );

    return result.rows[0] ? mapUserRow(result.rows[0]) : null;
  },

  async findById(
    id: string,
    options: { includeDeleted?: boolean } = {},
    client: QueryExecutor = pool
  ): Promise<IUser | null> {
    const deletedClause = options.includeDeleted ? '' : 'AND is_deleted = FALSE';

    const result = await client.query<UserRow>(
      \`SELECT id, email, name, access_token, refresh_token,
              is_active, is_updated, is_deleted, deleted_at, last_updated_at,
              last_login, created_at, updated_at
       FROM users
       WHERE id = $1 \${deletedClause}
       LIMIT 1\`,
      [id]
    );

    return result.rows[0] ? mapUserRow(result.rows[0]) : null;
  },

  async create(
    data: { email: string; name: string; password: string },
    client: QueryExecutor = pool
  ): Promise<IUser> {
    const result = await client.query<UserRow>(
      \`INSERT INTO users (email, name, password, is_updated, is_deleted)
       VALUES ($1, $2, $3, FALSE, FALSE)
       RETURNING id, email, name, access_token, refresh_token,
                 is_active, is_updated, is_deleted, deleted_at, last_updated_at,
                 last_login, created_at, updated_at\`,
      [data.email.trim().toLowerCase(), data.name.trim(), data.password]
    );

    return mapUserRow(result.rows[0]);
  },

  async setTokens(
    id: string,
    accessToken: string | null,
    refreshToken: string | null,
    updateLastLogin = false,
    client: QueryExecutor = pool
  ): Promise<IUser | null> {
    const result = await client.query<UserRow>(
      \`UPDATE users
       SET access_token = $2,
           refresh_token = $3,
           last_login = CASE WHEN $4 THEN NOW() ELSE last_login END,
           updated_at = NOW()
       WHERE id = $1 AND is_deleted = FALSE
       RETURNING id, email, name, access_token, refresh_token,
                 is_active, is_updated, is_deleted, deleted_at, last_updated_at,
                 last_login, created_at, updated_at\`,
      [id, accessToken, refreshToken, updateLastLogin]
    );

    return result.rows[0] ? mapUserRow(result.rows[0]) : null;
  },

  async updateProfile(
    id: string,
    data: { name?: string; isActive?: boolean },
    client: QueryExecutor = pool
  ): Promise<IUser | null> {
    const result = await client.query<UserRow>(
      \`UPDATE users
       SET name = COALESCE($2, name),
           is_active = COALESCE($3, is_active),
           is_updated = TRUE,
           last_updated_at = NOW(),
           updated_at = NOW()
       WHERE id = $1 AND is_deleted = FALSE
       RETURNING id, email, name, access_token, refresh_token,
                 is_active, is_updated, is_deleted, deleted_at, last_updated_at,
                 last_login, created_at, updated_at\`,
      [id, data.name?.trim() ?? null, data.isActive ?? null]
    );

    return result.rows[0] ? mapUserRow(result.rows[0]) : null;
  },

  async softDelete(id: string, client: QueryExecutor = pool): Promise<IUser | null> {
    const result = await client.query<UserRow>(
      \`UPDATE users
       SET is_deleted = TRUE,
           deleted_at = NOW(),
           access_token = NULL,
           refresh_token = NULL,
           is_active = FALSE,
           updated_at = NOW()
       WHERE id = $1 AND is_deleted = FALSE
       RETURNING id, email, name, access_token, refresh_token,
                 is_active, is_updated, is_deleted, deleted_at, last_updated_at,
                 last_login, created_at, updated_at\`,
      [id]
    );

    return result.rows[0] ? mapUserRow(result.rows[0]) : null;
  },
};
`;

export const renderPgUserServiceTs = (): string => `import { pool } from '../config/database.js';
import { UserModel, toPublicUser, type PublicUser } from '../models/user-model.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';
import { MESSAGES } from '../constants/messages.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { AppError } from '../utils/app-error.js';

export interface CreateUserInput {
  email: string;
  name: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    createdAt: Date;
    lastLogin?: Date | null;
  };
  accessToken: string;
  refreshToken: string;
}

export interface UpdateUserInput {
  name?: string;
  isActive?: boolean;
  [key: string]: unknown;
}

export interface DeleteUserResult {
  id: string;
  email: string;
  name: string;
  deletedAt: Date | null;
  message: string;
}

export const createUser = async (userData: CreateUserInput): Promise<AuthResponse> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existingUser = await UserModel.findByEmail(
      userData.email,
      { includeDeleted: true },
      client
    );

    if (existingUser && !existingUser.isDeleted) {
      throw new AppError(MESSAGES.USER_EXISTS, HTTP_STATUS.CONFLICT);
    }

    const hashedPassword = await hashPassword(userData.password);
    const created = await UserModel.create(
      {
        email: userData.email,
        name: userData.name,
        password: hashedPassword,
      },
      client
    );

    const accessToken = generateAccessToken({ userId: created.id, email: created.email });
    const refreshToken = generateRefreshToken({ userId: created.id, email: created.email });

    const user = (await UserModel.setTokens(created.id, accessToken, refreshToken, false, client))!;

    await client.query('COMMIT');
    logger.debug(\`User created: \${user.id}\`);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      accessToken,
      refreshToken,
    };
  } catch (error: unknown) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const user = await UserModel.findByEmail(email, { includePassword: true }, client);

    if (!user || !user.password) {
      throw new AppError(MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
    }

    if (!user.isActive) {
      throw new AppError('User account is deactivated', HTTP_STATUS.FORBIDDEN);
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AppError(MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    const updated = (await UserModel.setTokens(user.id, accessToken, refreshToken, true, client))!;

    await client.query('COMMIT');
    logger.debug(\`User logged in: \${updated.id}\`);

    return {
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        createdAt: updated.createdAt,
        lastLogin: updated.lastLogin,
      },
      accessToken,
      refreshToken,
    };
  } catch (error: unknown) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getUserById = async (userId: string): Promise<PublicUser> => {
  const user = await UserModel.findById(userId);

  if (!user) {
    throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return toPublicUser(user);
};

export const getUserByEmail = async (email: string): Promise<PublicUser> => {
  const user = await UserModel.findByEmail(email);

  if (!user) {
    throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return toPublicUser(user);
};

export const updateUser = async (
  userId: string,
  updateData: UpdateUserInput
): Promise<PublicUser> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const user = await UserModel.updateProfile(
      userId,
      {
        name: typeof updateData.name === 'string' ? updateData.name : undefined,
        isActive: typeof updateData.isActive === 'boolean' ? updateData.isActive : undefined,
      },
      client
    );

    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await client.query('COMMIT');
    logger.debug(\`User updated: \${userId}\`);

    return toPublicUser(user);
  } catch (error: unknown) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const logoutUser = async (userId: string): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const user = await UserModel.setTokens(userId, null, null, false, client);

    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await client.query('COMMIT');
    logger.debug(\`User logged out: \${userId}\`);
  } catch (error: unknown) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const deleteUser = async (userId: string): Promise<DeleteUserResult> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const user = await UserModel.softDelete(userId, client);

    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await client.query('COMMIT');
    logger.debug(\`User soft deleted: \${userId}\`);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      deletedAt: user.deletedAt,
      message: 'User account deleted successfully',
    };
  } catch (error: unknown) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
`;

export const renderPgAuthMiddlewareTs = (): string => `import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { MESSAGES } from '../constants/messages.js';
import { UserModel } from '../models/user-model.js';
import { logger } from '../utils/logger.js';

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, MESSAGES.TOKEN_REQUIRED, HTTP_STATUS.UNAUTHORIZED);
    }

    const token = authHeader.substring(7);

    if (!token) {
      return sendError(res, MESSAGES.TOKEN_REQUIRED, HTTP_STATUS.UNAUTHORIZED);
    }

    const decoded = verifyAccessToken(token);
    const tokenUserId = decoded.userId || decoded.id;

    if (!tokenUserId) {
      logger.warn('Token missing userId');
      return sendError(res, MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
    }

    const user = await UserModel.findById(tokenUserId, { includeDeleted: true });

    if (!user) {
      logger.warn(\`User not found for token: \${tokenUserId}\`);
      return sendError(res, MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
    }

    if (user.id !== tokenUserId) {
      logger.warn(\`Token userId mismatch: token=\${tokenUserId}, user=\${user.id}\`);
      return sendError(res, MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
    }

    if (user.isDeleted) {
      logger.warn(\`Deleted user attempted access: \${user.id}\`);
      return sendError(res, 'User account has been deleted', HTTP_STATUS.UNAUTHORIZED);
    }

    if (!user.isActive) {
      logger.warn(\`Inactive user attempted access: \${user.id}\`);
      return sendError(res, 'User account is deactivated', HTTP_STATUS.FORBIDDEN);
    }

    if (user.accessToken !== token) {
      logger.warn(\`Token mismatch for user: \${user.id}\`);
      return sendError(res, MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
    }

    req.user = decoded;
    req.userId = user.id;
    req.userEmail = user.email;

    next();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : MESSAGES.TOKEN_INVALID;
    logger.error('Authentication error:', message);
    return sendError(res, message || MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
  }
};

export const ensureOwnAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const requestedUserId = req.params.userId || req.params.id;
    const authenticatedUserId = req.userId;

    if (!requestedUserId) {
      return next();
    }

    if (requestedUserId !== authenticatedUserId) {
      logger.warn(\`User \${authenticatedUserId} attempted to access account \${requestedUserId}\`);
      return sendError(res, 'You can only access your own account', HTTP_STATUS.FORBIDDEN);
    }

    next();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error('Own account verification error:', message);
    return sendError(res, MESSAGES.FORBIDDEN, HTTP_STATUS.FORBIDDEN);
  }
};
`;
