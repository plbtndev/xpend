import type { Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Same error shape as the rest of the API: { error: { message } }
const tooMany = { error: { message: 'Too many attempts, please try again later' } };

// req.ip is the client's address. Behind a proxy it's only the real client when
// the proxy is trusted (TRUST_PROXY in config/env.ts); otherwise every client
// behind it would share one bucket.
const clientKey = (req: Request) => ipKeyGenerator(req.ip ?? 'unknown');

// Caps all register/login requests per client. Both routes run bcrypt, which is
// deliberately slow, so this also stops one client from tying up the CPU.
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 30,
  standardHeaders: 'draft-8', // RateLimit and Retry-After headers
  legacyHeaders: false,
  keyGenerator: clientKey,
  message: tooMany,
});

// Stops password guessing: 5 failed logins per client + email in 15 minutes.
// Successful logins don't count, so a user who gets it right isn't locked out.
export const loginLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  // Runs before validateBody, so normalize the email the same way the schema does
  keyGenerator: (req) => {
    const email: unknown = req.body?.email;
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
    return `${clientKey(req)}:${normalized}`;
  },
  message: tooMany,
});
