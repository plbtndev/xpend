import { z } from 'zod';
import { hasNoNul, isoDate, NUL_MESSAGE } from '../../utils/schemas.js';

// Money is always integer cents: 12.50 is sent as 1250. Floats can't store
// most decimal amounts exactly (0.1 + 0.2 !== 0.3), integers always can.
const amountCents = z
  .number('Amount must be a number')
  .int('Amount must be in whole cents')
  .positive('Amount must be greater than 0')
  .max(1_000_000_000, 'Amount is too large'); // 10,000,000.00; Postgres integer max is ~2.1 billion

const description = z
  .string()
  .trim()
  .max(200, 'Description is too long')
  .refine(hasNoNul, NUL_MESSAGE);

// null = no category
const categoryId = z.uuid('Invalid category').nullable();

export const createExpenseSchema = z.object({
  amountCents,
  description: description.default(''),
  spentOn: isoDate,
  categoryId: categoryId.default(null),
});

export const updateExpenseSchema = z
  .object({
    amountCents: amountCents.optional(),
    description: description.optional(),
    spentOn: isoDate.optional(),
    categoryId: categoryId.optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), 'Provide at least one field');

// Query strings are always strings, so dates and ids are validated as text
export const listExpensesQuerySchema = z
  .object({
    from: isoDate,
    to: isoDate,
    categoryId: z.uuid('Invalid category').optional(),
  })
  // 'YYYY-MM-DD' strings sort the same way as the dates they represent
  .refine((q) => q.from <= q.to, { message: '`to` must be on or after `from`', path: ['to'] });

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
