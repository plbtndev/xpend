import { z } from 'zod';

// Route params like /api/expenses/:id. Without this, a malformed id reaches
// Postgres and fails with "invalid input syntax for type uuid" (a 500).
export const idParamsSchema = z.object({
  id: z.uuid('Invalid id'),
});

// Calendar date as 'YYYY-MM-DD'. Rejects impossible dates like 2026-02-30.
export const isoDate = z.iso.date('Use the format YYYY-MM-DD');
