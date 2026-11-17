import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

// Validates req.body against a Zod schema and replaces it with the parsed
// (trimmed, lowercased, ...) result. Invalid bodies become a 400.
export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    // Express 5 leaves req.body undefined when no JSON was sent
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      throw new AppError(400, 'Validation failed', z.flattenError(result.error).fieldErrors);
    }
    req.body = result.data;
    next();
  };
}
