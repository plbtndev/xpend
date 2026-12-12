import { Router } from 'express';
import { authLimiter, loginLimiter } from '../../middleware/rateLimit.js';
import { getUserId, requireAuth } from '../../middleware/requireAuth.js';
import { validateBody } from '../../middleware/validate.js';
import { AppError } from '../../utils/AppError.js';
import { registerSchema, loginSchema } from './auth.schemas.js';
import { findUserById, registerUser, loginUser } from './auth.service.js';
import { AUTH_COOKIE, authCookieOptions, signToken } from './token.js';

export const authRouter = Router();

authRouter.post('/register', authLimiter, validateBody(registerSchema), async (req, res) => {
  const user = await registerUser(req.body);
  res.cookie(AUTH_COOKIE, await signToken(user.id), authCookieOptions);
  res.status(201).json({ user });
});

authRouter.post(
  '/login',
  authLimiter,
  loginLimiter,
  validateBody(loginSchema),
  async (req, res) => {
    const user = await loginUser(req.body);
    res.cookie(AUTH_COOKIE, await signToken(user.id), authCookieOptions);
    res.json({ user });
  },
);

authRouter.post('/logout', (_req, res) => {
  // The options must match the ones used to set the cookie, or the browser keeps it
  res.clearCookie(AUTH_COOKIE, authCookieOptions);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await findUserById(getUserId(req));
  if (!user) {
    throw new AppError(401, 'Not authenticated');
  }
  res.json({ user });
});
