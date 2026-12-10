import bcrypt from 'bcryptjs';
import { isUniqueViolation } from '../../db/errors.js';
import { pool } from '../../db/pool.js';
import { withTransaction } from '../../db/transaction.js';
import { AppError } from '../../utils/AppError.js';
import type { RegisterInput, LoginInput } from './auth.schemas.js';

const BCRYPT_ROUNDS = 12;

// Compared against when the email doesn't exist, so a failed login takes the
// same time either way and can't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);

const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#f97316' },
  { name: 'Transport', color: '#3b82f6' },
  { name: 'Shopping', color: '#ec4899' },
  { name: 'Bills', color: '#ef4444' },
  { name: 'Entertainment', color: '#8b5cf6' },
  { name: 'Health', color: '#10b981' },
  { name: 'Other', color: '#64748b' },
];

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  currency: string;
  createdAt: Date;
}

// Never SELECT * from users: it would include password_hash.
const PUBLIC_USER_COLUMNS = `id, email, name, currency, created_at AS "createdAt"`;

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  try {
    return await withTransaction(async (client) => {
      const { rows } = await client.query<PublicUser>(
        `INSERT INTO users (email, password_hash, name)
                 VALUES ($1, $2, $3)
                 RETURNING ${PUBLIC_USER_COLUMNS}`,
        [input.email, passwordHash, input.name],
      );
      const user = rows[0]!;

      await client.query(
        `INSERT INTO categories (user_id, name, color)
                SELECT $1, name, color FROM unnest($2::text[], $3::text[]) AS t(name, color)`,
        [user.id, DEFAULT_CATEGORIES.map((c) => c.name), DEFAULT_CATEGORIES.map((c) => c.color)],
      );
      return user;
    });
  } catch (err) {
    // 23505 = unique_violation: users.email is UNIQUE
    if (isUniqueViolation(err)) {
      throw new AppError(409, 'An account with this email already exists');
    }
    throw err;
  }
}

export async function loginUser(input: LoginInput): Promise<PublicUser> {
  const { rows } = await pool.query<PublicUser & { passwordHash: string }>(
    `SELECT ${PUBLIC_USER_COLUMNS}, password_hash AS "passwordHash"
           FROM users
           WHERE email = $1`,
    [input.email],
  );
  const row = rows[0];

  // Always run bcrypt, even when no user was found (see DUMMY_HASH)
  const passwordOk = await bcrypt.compare(input.password, row?.passwordHash ?? DUMMY_HASH);

  if (!row || !passwordOk) {
    throw new AppError(401, 'Invalid email or password');
  }

  const { passwordHash, ...user } = row;
  return user;
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  const { rows } = await pool.query<PublicUser>(
    `SELECT ${PUBLIC_USER_COLUMNS}
           FROM users
           WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}
