import { z } from 'zod';
import { hasNoNul, NUL_MESSAGE } from '../../utils/schemas.js';

const name = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .max(50, 'Name is too long')
  .refine(hasNoNul, NUL_MESSAGE);
const color = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #3b82f6')
  .transform((c) => c.toLowerCase());

export const createCategorySchema = z.object({
  name,
  color: color.default('#64748b'), // same as the column default
});

export const updateCategorySchema = z
  .object({
    name: name.optional(),
    color: color.optional(),
  })
  .refine((v) => v.name !== undefined || v.color !== undefined, 'Provide a name or a color');

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
