import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { AppError } from '../../utils/AppError.js';

export const healthRouter = Router();

// A query can hang if Postgres stalls after connecting. On timeout pool.query
// rejects and destroys that connection instead of returning it to the pool.
// (pg supports a per-query query_timeout; @types/pg just doesn't list it, so
// this is a variable rather than an inline object literal.)
const healthQuery = { text: 'SELECT 1', query_timeout: 2_000 };

healthRouter.get('/', async (_req, res) => {
  try {
    await pool.query(healthQuery);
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
