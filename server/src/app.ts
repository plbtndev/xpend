import express, { type Express } from 'express';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { healthRouter } from './modules/health/health.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { expensesRouter } from './modules/expenses/expenses.routes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  // Lets req.ip be the real client behind a trusted proxy, so rate limits are
  // per client instead of one shared bucket for everyone behind the proxy
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(express.json());
  app.use(cookieParser());

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/expenses', expensesRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
