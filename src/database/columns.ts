import type { SQLiteDatabase } from 'expo-sqlite';

/** Adds a column where it is missing, so a migration can safely run again. */
export async function addColumnIfMissing(
  db: SQLiteDatabase,
  table: string,
  column: string,
  type: 'TEXT' | 'REAL' | 'INTEGER'
): Promise<void> {
  const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
  if (columns.some((existing) => existing.name === column)) return;
  await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}

const V3_COLUMNS: [table: string, column: string, type: 'TEXT' | 'REAL'][] = [
  ['brew_recipes', 'brewer', 'TEXT'],
  ['brew_recipes', 'grind_size', 'TEXT'],
  ['brew_recipes', 'author', 'TEXT'],
  ['brew_recipes', 'source', 'TEXT'],
  ['brew_recipes', 'ice_g', 'REAL'],
  ['brew_sessions', 'brewer', 'TEXT'],
  ['brew_sessions', 'grind_size', 'TEXT'],
  ['brew_sessions', 'ice_g', 'REAL'],
  ['brew_pour_steps', 'valve', 'TEXT'],
  ['brew_pour_steps', 'water_temp_c', 'REAL'],
  ['brew_session_steps', 'valve', 'TEXT'],
  ['brew_session_steps', 'water_temp_c', 'REAL'],
  ['grinder_profiles', 'clicks_per_number', 'REAL'],
  ['grinder_profiles', 'reference_source', 'TEXT'],
];

/** Drippers, universal grind sizes, credits, ice, valves and dial grinders. */
export async function addV3Columns(db: SQLiteDatabase): Promise<void> {
  for (const [table, column, type] of V3_COLUMNS) {
    await addColumnIfMissing(db, table, column, type);
  }
}
