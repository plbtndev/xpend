import type { Request, RequestHandler } from 'express';
import { AUTH_COOKIE, verifyToken } from '../modules/auth/token.js';
import { AppError } from '../utils/AppError.js';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token: unknown = req.cookies?.[AUTH_COOKIE];
  const userId = typeof token === 'string' ? await verifyToken(token) : null;

  if (!userId) {
    throw new AppError(401, 'Not authenticated');
  }
  req.userId = userId;
  next();
};

// For handlers behind requireAuth: returns a string instead of string | undefined.
export function getUserId(req: Request): string {
  if (!req.userId) {
    throw new AppError(401, 'Not authenticated');
  }
  return req.userId;
}
