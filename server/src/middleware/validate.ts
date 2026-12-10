import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

// Parses `data` with a Zod schema and returns the typed result.
// Invalid input becomes a 400 with per-field messages in `details`.
export function parseInput<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    // formErrors holds object-level rules (e.g. "provide at least one field")
    const { formErrors, fieldErrors } = z.flattenError(result.error);
    throw new AppError(400, formErrors[0] ?? 'Validation failed', fieldErrors);
  }
  return result.data;
}

// Validates req.body and replaces it with the parsed (trimmed, lowercased, ...) result.
export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    // Express 5 leaves req.body undefined when no JSON was sent
    req.body = parseInput(schema, req.body ?? {});
    next();
  };
}
