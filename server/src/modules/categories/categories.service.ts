import { buildSet } from '../../db/buildSet.js';
import { isUniqueViolation } from '../../db/errors.js';
import { pool } from '../../db/pool.js';
import { AppError } from '../../utils/AppError.js';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schemas.js';

export interface Category {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

const CATEGORY_COLUMNS = `id, name, color, created_at AS "createdAt", updated_at AS "updatedAt"`;

const duplicateName = () => new AppError(409, 'You already have a category with this name');
const notFound = () => new AppError(404, 'Category not found');

export async function listCategories(userId: string): Promise<Category[]> {
  const { rows } = await pool.query<Category>(
    `SELECT ${CATEGORY_COLUMNS}
     FROM categories
     WHERE user_id = $1
     ORDER BY name`,
    [userId],
  );
  return rows;
}

export async function createCategory(
  userId: string,
  input: CreateCategoryInput,
): Promise<Category> {
  try {
    const { rows } = await pool.query<Category>(
      `INSERT INTO categories (user_id, name, color)
       VALUES ($1, $2, $3)
       RETURNING ${CATEGORY_COLUMNS}`,
      [userId, input.name, input.color],
    );
    return rows[0]!;
  } catch (err) {
    if (isUniqueViolation(err)) throw duplicateName();
    throw err;
  }
}

export async function updateCategory(
  userId: string,
  id: string,
  input: UpdateCategoryInput,
): Promise<Category> {
  const set = buildSet(input, { name: 'name', color: 'color' }, 3);

  try {
    // `AND user_id = $2` is what keeps users out of each other's data:
    // someone else's category simply isn't found.
    const { rows } = await pool.query<Category>(
      `UPDATE categories
       SET ${set.sql}
       WHERE id = $1 AND user_id = $2
       RETURNING ${CATEGORY_COLUMNS}`,
      [id, userId, ...set.values],
    );
    if (!rows[0]) throw notFound();
    return rows[0];
  } catch (err) {
    if (isUniqueViolation(err)) throw duplicateName();
    throw err;
  }
}

// Expenses in this category are kept; their category becomes null (ON DELETE SET NULL).
export async function deleteCategory(userId: string, id: string): Promise<void> {
  const { rowCount } = await pool.query(`DELETE FROM categories WHERE id = $1 AND user_id = $2`, [
    id,
    userId,
  ]);
  if (rowCount === 0) throw notFound();
}
