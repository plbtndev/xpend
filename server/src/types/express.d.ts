// Adds our own field to Express's Request type.
// requireAuth sets it; handlers read it through getUserId().
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export {};
