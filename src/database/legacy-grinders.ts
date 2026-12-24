/**
 * The two TIMEMORE profiles that versions up to 1.4.0 seeded as built-ins.
 *
 * Grinders now come from the catalogue, so these rows become ordinary profiles.
 * Runs in migration 3 and after a restore, because an older backup brings the
 * built-in rows back. Every statement is limited to rows still marked built-in,
 * so a profile the user has since edited is never touched.
 */

import type { SQLiteDatabase } from 'expo-sqlite';

export const LEGACY_S5_PRO_ID = 'grinder-timemore-s5-pro';
export const LEGACY_C5_PRO_ID = 'grinder-timemore-c5-pro';

export async function normalizeLegacyGrinders(db: SQLiteDatabase): Promise<void> {
  // The S5 Pro dial prints one number per 10 clicks, so 6.5 is 65 clicks. It was
  // stored as 6.5 full rotations, which made the derived click count 585.
  await db.runAsync(
    `UPDATE grind_settings
        SET clicks = CAST(ROUND(setting_value * 10) AS INTEGER)
      WHERE grinder_profile_id IN (
        SELECT id FROM grinder_profiles WHERE id = ? AND is_builtin = 1
      )`,
    [LEGACY_S5_PRO_ID]
  );
  await db.runAsync(
    `UPDATE grinder_profiles
        SET setting_unit = 'dial', clicks_per_number = 10,
            reference_source = 'maker', reference_note = NULL
      WHERE id = ? AND is_builtin = 1`,
    [LEGACY_S5_PRO_ID]
  );
  await db.runAsync(
    `UPDATE grinder_profiles
        SET reference_min = 30, reference_max = 51,
            reference_source = 'tested', reference_note = NULL
      WHERE id = ? AND is_builtin = 1`,
    [LEGACY_C5_PRO_ID]
  );

  // A built-in the user never touched is only clutter now.
  await db.runAsync(
    `DELETE FROM grinder_profiles
      WHERE is_builtin = 1
        AND preferred_min IS NULL AND preferred_max IS NULL AND notes IS NULL
        AND id NOT IN (SELECT grinder_profile_id FROM grind_settings)
        AND id NOT IN (SELECT grinder_profile_id FROM brew_recipes WHERE grinder_profile_id IS NOT NULL)
        AND id NOT IN (SELECT grinder_profile_id FROM brew_sessions WHERE grinder_profile_id IS NOT NULL)
        AND id NOT IN (SELECT value FROM user_preferences WHERE key = 'lastGrinderId')`
  );
  await db.runAsync('UPDATE grinder_profiles SET is_builtin = 0 WHERE is_builtin = 1');
}
