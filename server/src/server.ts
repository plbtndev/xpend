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

function shutdown(signal: NodeJS.Signals) {
  console.log(`\n🛑 Received ${signal}, shutting down server...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
