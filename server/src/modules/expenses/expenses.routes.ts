import { Router } from 'express';
import { getUserId, requireAuth } from '../../middleware/requireAuth.js';
import { parseInput, validateBody } from '../../middleware/validate.js';
import { idParamsSchema } from '../../utils/schemas.js';
import {
  createExpenseSchema,
  listExpensesQuerySchema,
  updateExpenseSchema,
} from './expenses.schemas.js';
import {
  createExpense,
  deleteExpense,
  getExpense,
  listExpenses,
  updateExpense,
} from './expenses.service.js';

export const expensesRouter = Router();

expensesRouter.use(requireAuth);

// GET /api/expenses?from=2026-11-01&to=2026-11-30[&categoryId=...]
expensesRouter.get('/', async (req, res) => {
  // Express 5's req.query is read-only, so we parse it into a variable instead
  const query = parseInput(listExpensesQuerySchema, req.query);
  const result = await listExpenses(getUserId(req), query);
  res.json(result);
});

expensesRouter.get('/:id', async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  const expense = await getExpense(getUserId(req), id);
  res.json({ expense });
});

expensesRouter.post('/', validateBody(createExpenseSchema), async (req, res) => {
  const expense = await createExpense(getUserId(req), req.body);
  res.status(201).json({ expense });
});

expensesRouter.patch('/:id', validateBody(updateExpenseSchema), async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  const expense = await updateExpense(getUserId(req), id, req.body);
  res.json({ expense });
});

expensesRouter.delete('/:id', async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  await deleteExpense(getUserId(req), id);
  res.status(204).end();
});
