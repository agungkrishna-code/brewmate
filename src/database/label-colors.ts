/** Storage of label colours on recipes and coffees. */

import { labelColorAt, nextLabelColor } from '@/constants/label-colors';
import type { SQLiteDatabase } from 'expo-sqlite';

const LABELLED_TABLES = ['brew_recipes', 'coffee_beans'] as const;
export type LabelledTable = (typeof LABELLED_TABLES)[number];

/** Adds the column where it is missing. Safe to run again. */
export async function addLabelColorColumns(db: SQLiteDatabase): Promise<void> {
  for (const table of LABELLED_TABLES) {
    const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
    if (columns.some((column) => column.name === 'label_color')) continue;
    await db.execAsync(`ALTER TABLE ${table} ADD COLUMN label_color INTEGER`);
  }
}

/** The colour to give a new row: the caller's pick, or the least used one. */
export async function resolveLabelColor(
  db: SQLiteDatabase,
  table: LabelledTable,
  requested: number | null
): Promise<number> {
  if (requested != null && labelColorAt(requested)) return requested;
  const rows = await db.getAllAsync<{ label_color: number | null }>(
    `SELECT label_color FROM ${table}`
  );
  return nextLabelColor(rows.map((row) => row.label_color));
}

/**
 * Gives every row without a colour the least used one, in insertion order.
 * Runs in the migration and after a restore, because backups written before
 * the column existed bring rows back without it.
 */
export async function assignMissingLabelColors(db: SQLiteDatabase): Promise<void> {
  for (const table of LABELLED_TABLES) {
    const rows = await db.getAllAsync<{ id: string; label_color: number | null }>(
      `SELECT id, label_color FROM ${table} ORDER BY rowid ASC`
    );
    const used = rows.map((row) => row.label_color);
    for (const row of rows) {
      if (row.label_color != null) continue;
      const color = nextLabelColor(used);
      used.push(color);
      await db.runAsync(`UPDATE ${table} SET label_color = ? WHERE id = ?`, [color, row.id]);
    }
  }
}
