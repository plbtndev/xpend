import type { ErrorRequestHandler } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Errors we threw on purpose
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { message: err.message, details: err.details },
    });
    return;
  }

  // Errors from express.json() (body-parser). These are the client's fault,
  // so answer with the matching 4xx instead of logging them as a 500.
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({
      error: { message: 'Invalid JSON in request body' },
    });
    return;
  }
  if (err.type === 'entity.too.large') {
    res.status(413).json({
      error: { message: 'Request body is too large' },
    });
    return;
  }
  if (err.type === 'charset.unsupported' || err.type === 'encoding.unsupported') {
    res.status(415).json({
      error: { message: 'Unsupported request body encoding' },
    });
    return;
  }

  // Anything else is a bug: log everything, reveal nothing
  console.error(err);

  const body: { message: string; stack?: string } = {
    message: 'Internal server error',
  };
  if (env.NODE_ENV !== 'production' && err instanceof Error) {
    body.stack = err.stack;
  }

  res.status(500).json({ error: body });
};
