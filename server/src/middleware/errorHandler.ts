import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Errors we threw on purpose
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, details: err.details },
    });
    return;
  }

  // Malformed JSON body (thrown by express.json())
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: { message: "Invalid JSON in request body" },
    });
    return;
  }

  // Anything else is a bug: log everything, reveal nothing
  console.error(err);

  const body: { message: string; stack?: string } = {
    message: "Internal server error",
  };
  if (env.NODE_ENV !== "production" && err instanceof Error) {
    body.stack = err.stack;
  }

  res.status(500).json({ error: body });
};
