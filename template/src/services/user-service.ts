import mongoose from 'mongoose';
import User, { type IUserDocument } from '../models/user-model.js';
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
    id: unknown;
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
  id: unknown;
  email: string;
  name: string;
  deletedAt: Date | null;
  message: string;
}

export const createUser = async (userData: CreateUserInput): Promise<AuthResponse> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { email, name, password } = userData;

    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser && !existingUser.isDeleted) {
      throw new AppError(MESSAGES.USER_EXISTS, HTTP_STATUS.CONFLICT);
    }

    const hashedPassword = await hashPassword(password);

    const user = new User({
      email,
      name,
      password: hashedPassword,
      isUpdated: false,
      isDeleted: false,
    });

    await user.save({ session });

    const accessToken = generateAccessToken({ userId: user._id.toString(), email: user.email });
    const refreshToken = generateRefreshToken({ userId: user._id.toString(), email: user.email });

    user.accessToken = accessToken;
    user.refreshToken = refreshToken;
    await user.save({ session });

    await session.commitTransaction();
    logger.debug(`User created: ${user._id}`);

    return {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      accessToken,
      refreshToken,
    };
  } catch (error: unknown) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await User.findOne({ email, isDeleted: false })
      .select('+password')
      .session(session);

    if (!user) {
      throw new AppError(MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
    }

    if (!user.isActive) {
      throw new AppError('User account is deactivated', HTTP_STATUS.FORBIDDEN);
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AppError(MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
    }

    const accessToken = generateAccessToken({ userId: user._id.toString(), email: user.email });
    const refreshToken = generateRefreshToken({ userId: user._id.toString(), email: user.email });

    user.accessToken = accessToken;
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save({ session });

    await session.commitTransaction();
    logger.debug(`User logged in: ${user._id}`);

    return {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      },
      accessToken,
      refreshToken,
    };
  } catch (error: unknown) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

export const getUserById = async (userId: string): Promise<IUserDocument> => {
  const user = await User.findOne({ _id: userId, isDeleted: false });

  if (!user) {
    throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return user;
};

export const getUserByEmail = async (email: string): Promise<IUserDocument> => {
  const user = await User.findOne({ email, isDeleted: false });

  if (!user) {
    throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return user;
};

export const updateUser = async (
  userId: string,
  updateData: UpdateUserInput
): Promise<IUserDocument> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sanitizedUpdate: Record<string, unknown> = { ...updateData };
    delete sanitizedUpdate.password;
    delete sanitizedUpdate.email;
    delete sanitizedUpdate.accessToken;
    delete sanitizedUpdate.refreshToken;
    delete sanitizedUpdate.isDeleted;
    delete sanitizedUpdate.deletedAt;

    sanitizedUpdate.isUpdated = true;
    sanitizedUpdate.lastUpdatedAt = new Date();

    const user = await User.findOneAndUpdate(
      { _id: userId, isDeleted: false },
      { $set: sanitizedUpdate },
      { new: true, runValidators: true, session }
    );

    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await session.commitTransaction();
    logger.debug(`User updated: ${userId}`);

    return user;
  } catch (error: unknown) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

export const logoutUser = async (userId: string): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await User.findOneAndUpdate(
      { _id: userId, isDeleted: false },
      {
        $set: {
          accessToken: null,
          refreshToken: null,
        },
      },
      { new: true, session }
    );

    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await session.commitTransaction();
    logger.debug(`User logged out: ${userId}`);
  } catch (error: unknown) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

export const deleteUser = async (userId: string): Promise<DeleteUserResult> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await User.findOneAndUpdate(
      { _id: userId, isDeleted: false },
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
          accessToken: null,
          refreshToken: null,
          isActive: false,
        },
      },
      { new: true, session }
    );

    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await session.commitTransaction();
    logger.debug(`User soft deleted: ${userId}`);

    return {
      id: user._id,
      email: user.email,
      name: user.name,
      deletedAt: user.deletedAt,
      message: 'User account deleted successfully',
    };
  } catch (error: unknown) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
