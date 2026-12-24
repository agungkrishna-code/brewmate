/**
 * Runs the real migrations and services against SQLite through `node:sqlite`,
 * behind the few `expo-sqlite` methods the app calls.
 */

import assert from 'node:assert/strict';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { test } from 'node:test';

import type { SQLiteDatabase } from 'expo-sqlite';

import { EMPTY_RATINGS } from '@/constants/defaults';
import { draftFromCatalog, GRINDER_CATALOG } from '@/constants/grinder-catalog';
import { LEGACY_STARTERS, LIBRARY_RECIPES } from '@/constants/starter-recipes';
import {
  LEGACY_C5_PRO_ID,
  LEGACY_S5_PRO_ID,
  normalizeLegacyGrinders,
} from '@/database/legacy-grinders';
import { LATEST_VERSION, migrate, MIGRATIONS } from '@/database/migrations';
import { SCHEMA_VERSION } from '@/database/schema';
import { brewDraftFromRecipe } from '@/services/brewing/timeline';
import {
  createGrinder,
  saveGrindSetting,
  deleteGrinder,
  getGrinder,
  listGrinders,
  updateGrinder,
} from '@/services/grinders';
import { createSession, getSession } from '@/services/journal';
import {
  deleteRecipe,
  duplicateRecipe,
  getLastUsedRecipe,
  getRecipe,
  listRecipeSummaries,
} from '@/services/recipes';

type Params = SQLInputValue[];

function openDatabase(): { raw: DatabaseSync; db: SQLiteDatabase } {
  const raw = new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys = ON');
  const flat = (params: unknown[]) => params.flat() as Params;
  const adapter = {
    execAsync: async (sql: string) => raw.exec(sql),
    runAsync: async (sql: string, ...params: unknown[]) => {
      const result = raw.prepare(sql).run(...flat(params));
      return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
    },
    getAllAsync: async (sql: string, ...params: unknown[]) => raw.prepare(sql).all(...flat(params)),
    getFirstAsync: async (sql: string, ...params: unknown[]) =>
      raw.prepare(sql).get(...flat(params)) ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return { raw, db: adapter as unknown as SQLiteDatabase };
}

/** A version 2 database as v1.4.0 left it, with both built-in TIMEMORE grinders. */
async function openVersion2() {
  const { raw, db } = openDatabase();
  for (const migration of MIGRATIONS.filter((item) => item.version <= 2)) await migration.up(db);
  raw.exec('PRAGMA user_version = 2');
  const insert = raw.prepare(
    `INSERT INTO grinder_profiles (
       id, name, brand, model, clicks_per_rotation, setting_unit, microns_per_click,
       macro_steps_per_rotation, reference_min, reference_max, reference_note, is_builtin,
       created_at, updated_at
     ) VALUES (?, ?, 'TIMEMORE', ?, ?, ?, ?, ?, ?, ?, 'old note', 1, 'then', 'then')`
  );
  insert.run(LEGACY_S5_PRO_ID, 'Chestnut S5 Pro', 'timemore-s5-pro', 90, 'rotations', 15, null, 5, 8);
  insert.run(LEGACY_C5_PRO_ID, 'Chestnut C5 Pro', 'timemore-c5-pro', 48, 'clicks', 31, 16, null, null);
  return { raw, db };
}

const count = (raw: DatabaseSync, sql: string) =>
  Number(Object.values(raw.prepare(sql).get() ?? {})[0]);

test('a new install gets every recipe, coloured, and no grinder', async () => {
  const { raw, db } = openDatabase();
  assert.deepEqual(await migrate(db), { from: 0, to: LATEST_VERSION });
  assert.equal(LATEST_VERSION, SCHEMA_VERSION);

  const recipes = await listRecipeSummaries(db);
  assert.equal(recipes.length, LEGACY_STARTERS.length + LIBRARY_RECIPES.length);
  assert.ok(recipes.every((recipe) => recipe.labelColor != null && recipe.brewer && recipe.grindSize));
  assert.equal((await listGrinders(db)).length, 0);
  assert.equal((await getLastUsedRecipe(db))?.id, LEGACY_STARTERS[0].id);

  for (const expected of LIBRARY_RECIPES) {
    const stored = await getRecipe(db, expected.id);
    assert.equal(stored?.author, expected.author);
    assert.equal(stored?.iceG, expected.iceG);
    assert.deepEqual(
      stored?.steps.map((step) => [step.targetWaterG, step.durationS, step.valve, step.waterTempC]),
      expected.steps.map((step) => [
        step.targetWaterG,
        step.durationS,
        step.valve ?? null,
        step.waterTempC ?? null,
      ]),
      expected.name
    );
  }

  // Nothing is seeded twice, and running the migration again is harmless.
  assert.deepEqual(await migrate(db), { from: LATEST_VERSION, to: LATEST_VERSION });
  const steps = count(raw, 'SELECT COUNT(*) FROM brew_pour_steps');
  await MIGRATIONS[2].up(db);
  assert.equal(count(raw, 'SELECT COUNT(*) FROM brew_pour_steps'), steps);
  assert.equal(count(raw, 'SELECT COUNT(*) FROM brew_recipes'), recipes.length);
});

test('updating from v1.4.0 keeps user data and corrects the S5 Pro', async () => {
  const { raw, db } = await openVersion2();
  const deleted = LEGACY_STARTERS[1].id;
  raw.prepare('DELETE FROM brew_recipes WHERE id = ?').run(deleted);
  raw.exec(`
    INSERT INTO brew_recipes (id, name, coffee_dose_g, ratio, water_temp_c, bloom_multiplier,
      bloom_duration_s, grinder_profile_id, grind_setting, created_at, updated_at)
      VALUES ('mine', 'My own', 15, 16, 92, 3, 45, '${LEGACY_S5_PRO_ID}', 6.5, 'then', 'then');
    INSERT INTO grind_settings (id, grinder_profile_id, setting_value, clicks, created_at)
      VALUES ('setting', '${LEGACY_S5_PRO_ID}', 6.5, 585, 'then');
    INSERT INTO brew_sessions (id, brewed_at, grinder_profile_id, grinder_name_snapshot,
      grind_setting, coffee_dose_g, ratio, water_temp_c, total_water_g, total_time_s, created_at)
      VALUES ('brew', 'then', '${LEGACY_S5_PRO_ID}', 'Chestnut S5 Pro', 6.5, 15, 16, 92, 240, 195, 'then');
  `);

  const check = async () => {
    const setting = raw.prepare('SELECT setting_value, clicks FROM grind_settings').get();
    assert.equal(setting?.setting_value, 6.5);
    assert.equal(setting?.clicks, 65);

    // The one in use stays and becomes editable, the unused one goes.
    const grinders = await listGrinders(db);
    assert.deepEqual(grinders.map((item) => item.id), [LEGACY_S5_PRO_ID]);
    assert.equal(grinders[0].settingUnit, 'dial');
    assert.equal(grinders[0].clicksPerNumber, 10);
    assert.equal(grinders[0].referenceSource, 'maker');
    assert.equal(count(raw, 'SELECT COUNT(*) FROM grinder_profiles WHERE is_builtin = 1'), 0);

    assert.equal(await getRecipe(db, deleted), null);
    const mine = await getRecipe(db, 'mine');
    assert.equal(mine?.grindSetting, 6.5);
    assert.equal(mine?.brewer, null);
    assert.equal((await getSession(db, 'brew'))?.grindSetting, 6.5);
    assert.equal((await listRecipeSummaries(db)).length, 2 + LIBRARY_RECIPES.length + 1);
  };

  await migrate(db);
  await check();
  await MIGRATIONS[2].up(db);
  await check();
});

test('a built-in grinder survives when it is only the last one used', async () => {
  const { raw, db } = await openVersion2();
  raw
    .prepare("INSERT INTO user_preferences (key, value, updated_at) VALUES ('lastGrinderId', ?, 'then')")
    .run(LEGACY_C5_PRO_ID);
  await migrate(db);
  const [c5, ...others] = await listGrinders(db);
  assert.equal(c5.id, LEGACY_C5_PRO_ID);
  assert.equal(others.length, 0);
  assert.deepEqual([c5.referenceMin, c5.referenceMax, c5.referenceSource], [30, 51, 'tested']);
});

test('normalising again leaves a grinder the user has edited alone', async () => {
  const { db } = openDatabase();
  await migrate(db);
  const entry = GRINDER_CATALOG.find((item) => item.slug === 'timemore-s5-pro');
  assert.ok(entry);
  const id = await createGrinder(db, draftFromCatalog(entry));
  const grinder = await getGrinder(db, id);
  assert.ok(grinder);
  await updateGrinder(db, id, { ...grinder, name: 'Daily', referenceMin: 6, referenceSource: null });
  await normalizeLegacyGrinders(db);
  const after = await getGrinder(db, id);
  assert.equal(after?.name, 'Daily');
  assert.equal(after?.referenceMin, 6);
  assert.equal(after?.referenceSource, null);
  assert.equal(after?.clicksPerNumber, 10);
});

test('a Switch brew keeps its valve, temperatures and setup in the journal', async () => {
  const { db } = openDatabase();
  await migrate(db);
  const hybrid = LIBRARY_RECIPES.find((item) => item.name === 'Hybrid Switch');
  const iced = LIBRARY_RECIPES.find((item) => item.iceG != null);
  assert.ok(hybrid && iced);
  for (const [index, item] of [hybrid, iced].entries()) {
    const recipe = await getRecipe(db, item.id);
    assert.ok(recipe);
    const draft = brewDraftFromRecipe(recipe);
    const id = await createSession(db, {
      ...draft,
      brewedAt: `2026-12-24T0${8 + index}:00:00.000Z`,
      totalWaterG: recipe.totalWaterG,
      bloomWaterG: recipe.steps[0].targetWaterG,
      totalTimeS: recipe.targetTimeS,
      ratings: EMPTY_RATINGS,
    });
    const session = await getSession(db, id);
    assert.equal(session?.brewer, item.brewer);
    assert.equal(session?.grindSize, item.grindSize);
    assert.equal(session?.iceG, item.iceG);
    assert.deepEqual(
      session?.steps.map((step) => [step.valve, step.waterTempC]),
      item.steps.map((step) => [step.valve ?? null, step.waterTempC ?? null])
    );
  }
  assert.equal((await getLastUsedRecipe(db))?.id, iced.id);
});

test('duplicating keeps the credit and makes the copy the user’s own', async () => {
  const { db } = openDatabase();
  await migrate(db);
  const source = LIBRARY_RECIPES[0];
  const id = await duplicateRecipe(db, source.id, '(copy)');
  assert.ok(id);
  const copy = await getRecipe(db, id);
  assert.equal(copy?.isStarter, false);
  assert.equal(copy?.author, source.author);
  assert.equal(copy?.brewer, source.brewer);
  assert.equal(copy?.totalWaterG, source.totalWaterG);
  await deleteRecipe(db, id);
  assert.equal(await getRecipe(db, id), null);
});

test('any grinder can be deleted and history survives it', async () => {
  const { raw, db } = openDatabase();
  await migrate(db);
  const id = await createGrinder(db, draftFromCatalog(GRINDER_CATALOG[0]));
  await saveGrindSetting(db, {
    grinderProfileId: id,
    coffeeBeanId: null,
    recipeId: null,
    settingValue: 15,
    clicks: 15,
    notes: '',
  });
  await deleteGrinder(db, id);
  assert.equal((await listGrinders(db)).length, 0);
  assert.equal(count(raw, 'SELECT COUNT(*) FROM grind_settings'), 0);
});
