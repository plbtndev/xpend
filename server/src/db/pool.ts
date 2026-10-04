import pg from 'pg';
import { env } from '../config/env.js';

// Return DATE columns as 'YYYY-MM-DD' strings instead of JS Date objects.
// A JS Date is a moment in time; converting '2026-10-05' to one at midnight
// and back can shift it by a day depending on the server's timezone.
pg.types.setTypeParser(pg.types.builtins.DATE, (value: string) => value);

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

// An idle connection can break (e.g. DB restarted). Without this listener,
// that error would crash the whole process.
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});
