import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { AppError } from '../../utils/AppError.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error('Health check: database unreachable', err);
    throw new AppError(503, 'Database unavailable');
  }

  res.json({
    status: 'ok',
    database: 'up',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});
