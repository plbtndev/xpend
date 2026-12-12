import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  // Only this machine can connect by default. Docker sets 0.0.0.0 (Phase 10).
  HOST: z.string().min(1).default('127.0.0.1'),
  // Which proxies may report the real client address (X-Forwarded-For), used by
  // the rate limits. 'loopback' trusts only a proxy on this machine (the Vite dev
  // server). Behind Nginx in Docker (Phase 10), set it to Nginx's address/subnet.
  // Passed to Express's 'trust proxy': 'false', a hop count, or addresses/CIDRs.
  TRUST_PROXY: z
    .string()
    .default('loopback')
    .refine(
      (v) => v !== 'true',
      'TRUST_PROXY=true would let any client fake its address; list the proxy addresses instead',
    )
    .transform((v): string | number | false => {
      if (v.trim() === '') return 'loopback'; // `TRUST_PROXY=` with no value
      if (v === 'false') return false;
      if (/^\d+$/.test(v)) return Number(v);
      return v;
    }),
  // Only check the scheme and let `pg` parse the rest: strict URL parsing rejects
  // valid forms like Unix sockets (postgresql://user@/db?host=/var/run/postgresql)
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, 'DATABASE_URL must start with postgres:// or postgresql://'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters')
    // The placeholder once shipped in .env.example is public, so anyone could sign tokens with it
    .refine(
      (s) => s !== 'dev-only-secret-replace-me-with-64-random-hex-chars',
      'JWT_SECRET is the public example value; generate your own (see .env.example)',
    ),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid environment variables:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
