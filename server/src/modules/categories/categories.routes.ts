import { Router } from 'express';
import { getUserId, requireAuth } from '../../middleware/requireAuth.js';
import { parseInput, validateBody } from '../../middleware/validate.js';
import { idParamsSchema } from '../../utils/schemas.js';
import { createCategorySchema, updateCategorySchema } from './categories.schemas.js';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from './categories.service.js';

export const categoriesRouter = Router();

// Every route below needs a logged-in user
categoriesRouter.use(requireAuth);

categoriesRouter.get('/', async (req, res) => {
  const categories = await listCategories(getUserId(req));
  res.json({ categories });
});

categoriesRouter.post('/', validateBody(createCategorySchema), async (req, res) => {
  const category = await createCategory(getUserId(req), req.body);
  res.status(201).json({ category });
});

categoriesRouter.patch('/:id', validateBody(updateCategorySchema), async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  const category = await updateCategory(getUserId(req), id, req.body);
  res.json({ category });
});

categoriesRouter.delete('/:id', async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  await deleteCategory(getUserId(req), id);
  res.status(204).end();
});
