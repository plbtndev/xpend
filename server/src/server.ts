import { env } from './config/env.js';
import { createApp } from './app.js';
import { pool } from './db/pool.js';

const app = createApp();

const server = app.listen(env.PORT, env.HOST, (error) => {
  if (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
  console.log(`🚀 API listening on http://${env.HOST}:${env.PORT} (${env.NODE_ENV})`);
});

// Docker waits 10s after SIGTERM before it kills the process, so give up a bit sooner
const SHUTDOWN_TIMEOUT_MS = 8_000;

function shutdown(signal: NodeJS.Signals) {
  console.log(`\n🛑 Received ${signal}, shutting down server...`);

  // Covers both steps below: a request stuck on a locked row would otherwise
  // keep server.close() waiting forever
  const deadline = setTimeout(() => {
    console.error('❌ Shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  deadline.unref(); // don't keep the process alive just for this timer

  server.close(async () => {
    try {
      await pool.end();
      clearTimeout(deadline);
      process.exit(0);
    } catch (err) {
      console.error('❌ Error while closing the database pool:', err);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
