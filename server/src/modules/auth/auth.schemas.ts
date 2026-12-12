import { z } from 'zod';
import { hasNoNul, NUL_MESSAGE } from '../../utils/schemas.js';

// Trim and lowercase BEFORE checking the format: z.email().trim() would
// reject ' me@x.com ' because the format check runs first.

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name is too long')
    .refine(hasNoNul, NUL_MESSAGE),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    // bcrypt only uses the first 72 bytes; reject longer passwords instead of ignoring the rest
    .refine((p) => Buffer.byteLength(p, 'utf8') <= 72, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
