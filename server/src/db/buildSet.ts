// Builds the SET part of an UPDATE from only the fields that were sent.
//
//   buildSet({ name: 'Food', color: undefined }, { name: 'name', color: 'color' }, 3)
//   → { sql: 'name = $3', values: ['Food'] }
//
// Column names come from `columns` (our own code), never from the request,
// so they're safe to put in the SQL string. Values always go in as $n params.
export function buildSet<T extends object>(
  input: T,
  columns: Record<keyof T, string>,
  firstIndex: number,
): { sql: string; values: unknown[] } {
  const parts: string[] = [];
  const values: unknown[] = [];

  for (const key of Object.keys(columns) as (keyof T)[]) {
    const value = input[key];
    if (value === undefined) continue;
    values.push(value);
    parts.push(`${columns[key]} = $${firstIndex + values.length - 1}`);
  }

  return { sql: parts.join(', '), values };
}
