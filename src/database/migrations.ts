/**
 * Versioned schema migrations.
 *
 * `PRAGMA user_version` records the applied version. Each migration runs inside
 * a transaction and must be safe to re-run halfway through a failed launch
 * (hence `IF NOT EXISTS` / `INSERT OR IGNORE`).
 */

import type { SQLiteDatabase } from 'expo-sqlite';

import { addV3Columns } from './columns';
import { addLabelColorColumns, assignMissingLabelColors } from './label-colors';
import { normalizeLegacyGrinders } from './legacy-grinders';
import { SCHEMA_V1 } from './schema';
import { completeLegacyStarters, seedLegacyStarters, seedRecipeLibrary } from './seed';

export interface Migration {
  version: number;
  label: string;
  up: (db: SQLiteDatabase) => Promise<void>;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    label: 'Initial schema and starter recipes',
    up: async (db) => {
      await db.execAsync(SCHEMA_V1);
      await seedLegacyStarters(db);
    },
  },
  {
    version: 2,
    label: 'Label colours for recipes and coffees',
    up: async (db) => {
      await addLabelColorColumns(db);
      await assignMissingLabelColors(db);
    },
  },
  {
    version: 3,
    label: 'Any dripper, any grinder and the recipe library',
    up: async (db) => {
      await addV3Columns(db);
      await normalizeLegacyGrinders(db);
      // Completed, not inserted again: a starter the user deleted stays deleted.
      await completeLegacyStarters(db);
      await seedRecipeLibrary(db);
      await assignMissingLabelColors(db);
    },
  },
];

export const LATEST_VERSION = MIGRATIONS.reduce(
  (highest, migration) => Math.max(highest, migration.version),
  0
);

export async function getSchemaVersion(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  return row?.user_version ?? 0;
}

export async function migrate(db: SQLiteDatabase): Promise<{ from: number; to: number }> {
  const from = await getSchemaVersion(db);
  let current = from;

  for (const migration of MIGRATIONS) {
    if (migration.version <= current) continue;
    await db.withTransactionAsync(async () => {
      await migration.up(db);
    });
    await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    current = migration.version;
  }

  return { from, to: current };
}
