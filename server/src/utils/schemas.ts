import { z } from 'zod';

// Route params like /api/expenses/:id. Without this, a malformed id reaches
// Postgres and fails with "invalid input syntax for type uuid" (a 500).
export const idParamsSchema = z.object({
  id: z.uuid('Invalid id'),
});

// Calendar date as 'YYYY-MM-DD'. Rejects impossible dates like 2026-02-30,
// and year 0000, which Zod accepts but Postgres doesn't (there is no year 0).
export const isoDate = z.iso
  .date('Use the format YYYY-MM-DD')
  .refine((d) => !d.startsWith('0000'), 'Year must be 0001 or later');

// Postgres text columns can't store the NUL character (\u0000): the insert
// fails with a 500. Use with .refine() on any string that gets stored.
export const hasNoNul = (s: string) => !s.includes('\u0000');
export const NUL_MESSAGE = 'Contains an invalid character';
