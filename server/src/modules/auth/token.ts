import type { CookieOptions } from 'express';
import { SignJWT, jwtVerify } from 'jose';
import { env } from '../../config/env.js';

export const AUTH_COOKIE = 'xpend_token';
const SESSION_DAYS = 7;

const secret = new TextEncoder().encode(env.JWT_SECRET);

export const authCookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it (blocks token theft via XSS)
  secure: env.NODE_ENV === 'production', // only sent over HTTPS in production
  sameSite: 'lax', // not sent on cross-site POSTs (basic CSRF protection)
  path: '/',
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000, // milliseconds; matches the token expiry
};

export async function signToken(userId: string): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret);
}

// Returns the user id, or null if the token is malformed, tampered with or expired.
export async function verifyToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
