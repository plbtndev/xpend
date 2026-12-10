import { buildSet } from '../../db/buildSet.js';
import { isForeignKeyViolation } from '../../db/errors.js';
import { pool } from '../../db/pool.js';
import { AppError } from '../../utils/AppError.js';
import type {
  CreateExpenseInput,
  ListExpensesQuery,
  UpdateExpenseInput,
} from './expenses.schemas.js';

export interface Expense {
  id: string;
  categoryId: string | null;
  amountCents: number;
  description: string;
  spentOn: string; // 'YYYY-MM-DD' (see the DATE type parser in db/pool.ts)
  createdAt: Date;
  updatedAt: Date;
}

const EXPENSE_COLUMNS = `
  id,
  category_id  AS "categoryId",
  amount_cents AS "amountCents",
  description,
  spent_on     AS "spentOn",
  created_at   AS "createdAt",
  updated_at   AS "updatedAt"`;

const notFound = () => new AppError(404, 'Expense not found');

// The composite foreign key (category_id, user_id) → categories (id, user_id)
// rejects a category that doesn't exist OR belongs to another user.
const categoryNotFound = () =>
  new AppError(400, 'Category not found', { categoryId: ['Category not found'] });

export async function listExpenses(
  userId: string,
  query: ListExpensesQuery,
): Promise<{ expenses: Expense[]; totalCents: number }> {
  const { rows } = await pool.query<Expense>(
    `SELECT ${EXPENSE_COLUMNS}
     FROM expenses
     WHERE user_id = $1
       AND spent_on BETWEEN $2 AND $3
       AND ($4::uuid IS NULL OR category_id = $4)
     ORDER BY spent_on DESC, created_at DESC`,
    [userId, query.from, query.to, query.categoryId ?? null],
  );

  const totalCents = rows.reduce((sum, e) => sum + e.amountCents, 0);
  return { expenses: rows, totalCents };
}

export async function getExpense(userId: string, id: string): Promise<Expense> {
  const { rows } = await pool.query<Expense>(
    `SELECT ${EXPENSE_COLUMNS} FROM expenses WHERE id = $1 AND user_id = $2`,
    [id, userId],
  );
  if (!rows[0]) throw notFound();
  return rows[0];
}

export async function createExpense(userId: string, input: CreateExpenseInput): Promise<Expense> {
  try {
    const { rows } = await pool.query<Expense>(
      `INSERT INTO expenses (user_id, category_id, amount_cents, description, spent_on)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${EXPENSE_COLUMNS}`,
      [userId, input.categoryId, input.amountCents, input.description, input.spentOn],
    );
    return rows[0]!;
  } catch (err) {
    if (isForeignKeyViolation(err)) throw categoryNotFound();
    throw err;
  }
}

export async function updateExpense(
  userId: string,
  id: string,
  input: UpdateExpenseInput,
): Promise<Expense> {
  const set = buildSet(
    input,
    {
      amountCents: 'amount_cents',
      description: 'description',
      spentOn: 'spent_on',
      categoryId: 'category_id',
    },
    3,
  );

  try {
    const { rows } = await pool.query<Expense>(
      `UPDATE expenses
       SET ${set.sql}
       WHERE id = $1 AND user_id = $2
       RETURNING ${EXPENSE_COLUMNS}`,
      [id, userId, ...set.values],
    );
    if (!rows[0]) throw notFound();
    return rows[0];
  } catch (err) {
    if (isForeignKeyViolation(err)) throw categoryNotFound();
    throw err;
  }
}

export async function deleteExpense(userId: string, id: string): Promise<void> {
  const { rowCount } = await pool.query(`DELETE FROM expenses WHERE id = $1 AND user_id = $2`, [
    id,
    userId,
  ]);
  if (rowCount === 0) throw notFound();
}
