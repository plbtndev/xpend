import type { PoolClient } from 'pg';
import { pool } from './pool.js';

// Runs `fn` inside BEGIN/COMMIT on a single connection.
// If `fn` throws, everything it did is rolled back.
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();

  // While a client is checked out, the pool stops listening for its errors.
  // If the connection drops (database restart, network blip), the client emits
  // 'error', and with no listener Node crashes the whole process.
  let connectionLost = false;
  const onError = (err: Error) => {
    connectionLost = true;
    console.error('Database connection lost during a transaction:', err.message);
  };
  client.on('error', onError);

  let discard = false;
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // The connection may still be inside a transaction. Don't hand it to the
      // next caller: release(true) destroys it, which ends the session server-side.
      discard = true;
    }
    throw err;
  } finally {
    client.removeListener('error', onError);
    client.release(discard || connectionLost);
  }
}
