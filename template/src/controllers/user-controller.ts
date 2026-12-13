import type { NextFunction, Request, Response } from 'express';
import * as userService from '../services/user-service.js';
import { sendSuccess } from '../utils/response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { MESSAGES } from '../constants/messages.js';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const { email, name, password } = req.body as {
      email: string;
      name: string;
      password: string;
    };

    const result = await userService.createUser({ email, name, password });
    return sendSuccess(res, result, MESSAGES.USER_CREATED, HTTP_STATUS.CREATED);
  } catch (error: unknown) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await userService.loginUser(email, password);
    return sendSuccess(res, result, MESSAGES.LOGIN_SUCCESS, HTTP_STATUS.OK);
  } catch (error: unknown) {
    next(error);
  }
};

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const userId = req.userId as string;
    const user = await userService.getUserById(userId);
    return sendSuccess(res, user, 'Profile retrieved successfully', HTTP_STATUS.OK);
  } catch (error: unknown) {
    next(error);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const userId = req.userId as string;
    const updateData = { ...(req.body as Record<string, unknown>) };

    delete updateData.password;
    delete updateData.email;
    delete updateData.accessToken;
    delete updateData.refreshToken;

    const user = await userService.updateUser(userId, updateData);
    return sendSuccess(res, user, MESSAGES.USER_UPDATED, HTTP_STATUS.OK);
  } catch (error: unknown) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const userId = req.userId as string;
    await userService.logoutUser(userId);
    return sendSuccess(res, null, MESSAGES.LOGOUT_SUCCESS, HTTP_STATUS.OK);
  } catch (error: unknown) {
    next(error);
  }
};

export const deleteAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const userId = req.userId as string;
    const result = await userService.deleteUser(userId);
    return sendSuccess(res, result, MESSAGES.USER_DELETED, HTTP_STATUS.OK);
  } catch (error: unknown) {
    next(error);
  }
};
