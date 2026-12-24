/** Seed data: the editable starter recipes. */

import { LEGACY_STARTERS, LIBRARY_RECIPES } from '@/constants/starter-recipes';
import type { BrewRecipe } from '@/types';
import type { SQLiteDatabase } from 'expo-sqlite';

/** Columns every schema version has. Version 1 seeds run before the v3 columns exist. */
async function insertStarter(db: SQLiteDatabase, recipe: BrewRecipe): Promise<boolean> {
  const result = await db.runAsync(
    `INSERT OR IGNORE INTO brew_recipes (
      id, name, description, coffee_dose_g, ratio, total_water_g, water_temp_c, bloom_multiplier,
      bloom_duration_s, grinder_profile_id, grind_setting, target_time_s, notes,
      is_favorite, is_starter, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, 0, 1, ?, ?)`,
    [
      recipe.id,
      recipe.name,
      recipe.description,
      recipe.coffeeDoseG,
      recipe.ratio,
      recipe.totalWaterG,
      recipe.waterTempC,
      recipe.bloomMultiplier,
      recipe.bloomDurationS,
      recipe.targetTimeS,
      recipe.notes,
      recipe.createdAt,
      recipe.updatedAt,
    ]
  );
  return result.changes > 0;
}

/** Seeds the three original starters once, on database creation. */
export async function seedLegacyStarters(db: SQLiteDatabase): Promise<void> {
  for (const recipe of LEGACY_STARTERS) {
    if (!(await insertStarter(db, recipe))) continue;
    for (const step of recipe.steps) {
      await db.runAsync(
        `INSERT INTO brew_pour_steps (id, recipe_id, step_order, label, kind, target_water_g, duration_s)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          `${recipe.id}-step-${step.stepOrder}`,
          recipe.id,
          step.stepOrder,
          step.label,
          step.kind,
          step.targetWaterG,
          step.durationS,
        ]
      );
    }
  }
}

/**
 * Gives the original starters their dripper and grind size. Also runs after a
 * restore, because older backups bring them back without either.
 */
export async function completeLegacyStarters(db: SQLiteDatabase): Promise<void> {
  for (const recipe of LEGACY_STARTERS) {
    await db.runAsync(
      `UPDATE brew_recipes
          SET brewer = COALESCE(brewer, ?), grind_size = COALESCE(grind_size, ?)
        WHERE id = ?`,
      [recipe.brewer, recipe.grindSize, recipe.id]
    );
  }
}

/** Seeds the credited recipe library once. A recipe that already exists is left alone. */
export async function seedRecipeLibrary(db: SQLiteDatabase): Promise<void> {
  for (const recipe of LIBRARY_RECIPES) {
    if (!(await insertStarter(db, recipe))) continue;
    await db.runAsync(
      `UPDATE brew_recipes
          SET brewer = ?, grind_size = ?, author = ?, source = ?, ice_g = ?
        WHERE id = ?`,
      [recipe.brewer, recipe.grindSize, recipe.author, recipe.source, recipe.iceG, recipe.id]
    );
    for (const step of recipe.steps) {
      await db.runAsync(
        `INSERT INTO brew_pour_steps (
           id, recipe_id, step_order, label, kind, target_water_g, duration_s, valve, water_temp_c
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `${recipe.id}-step-${step.stepOrder}`,
          recipe.id,
          step.stepOrder,
          step.label,
          step.kind,
          step.targetWaterG,
          step.durationS,
          step.valve ?? null,
          step.waterTempC ?? null,
        ]
      );
    }
  }
}
