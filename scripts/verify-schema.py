"""
Verifies the Brewmate schema and the SQL statements used by the app services
against a real SQLite engine (temporary file, deleted afterwards).

The SQL here is a mirror of the strings in `src/services/*.ts`; run this after
changing the schema or a query. Usage: python scripts/verify-schema.py
"""

from __future__ import annotations

import os
import re
import sqlite3
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCHEMA_FILE = os.path.join(ROOT, "src", "database", "schema.ts")

RATING_SUM = (
    "(COALESCE(r.acidity, 0) + COALESCE(r.sweetness, 0) + COALESCE(r.bitterness, 0) + "
    "COALESCE(r.body, 0) + COALESCE(r.clarity, 0) + COALESCE(r.aftertaste, 0))"
)
RATING_COUNT = (
    "((r.acidity IS NOT NULL) + (r.sweetness IS NOT NULL) + (r.bitterness IS NOT NULL) + "
    "(r.body IS NOT NULL) + (r.clarity IS NOT NULL) + (r.aftertaste IS NOT NULL))"
)
RATING_AVG = f"ROUND({RATING_SUM} * 1.0 / NULLIF({RATING_COUNT}, 0), 2)"

SESSION_SELECT = f"""
  SELECT s.id, s.brewed_at, s.coffee_bean_id, s.bean_name_snapshot, s.recipe_id,
         s.recipe_name_snapshot, s.grinder_profile_id, s.grinder_name_snapshot,
         s.grind_setting, s.coffee_dose_g, s.ratio, s.water_temp_c, s.total_water_g,
         s.bloom_water_g, s.total_time_s, s.notes, s.brewer, s.grind_size, s.ice_g,
         s.created_at,
         r.acidity, r.sweetness, r.bitterness, r.body, r.clarity, r.aftertaste,
         {RATING_AVG} AS average_rating,
         COALESCE(cb.label_color, br.label_color) AS label_color
    FROM brew_sessions s
    LEFT JOIN brew_session_ratings r ON r.session_id = s.id
    LEFT JOIN coffee_beans cb ON cb.id = s.coffee_bean_id
    LEFT JOIN brew_recipes br ON br.id = s.recipe_id
"""

failures: list[str] = []


def check(label: str, condition: bool, detail: str = "") -> None:
    if condition:
        print(f"  ok  {label}")
    else:
        failures.append(f"{label} {detail}".strip())
        print(f"  FAIL {label} {detail}")


def load_schema() -> str:
    with open(SCHEMA_FILE, "r", encoding="utf-8") as handle:
        source = handle.read()
    match = re.search(r"export const SCHEMA_V1 = `(.+?)`;", source, re.S)
    if not match:
        raise SystemExit("Could not find SCHEMA_V1 in schema.ts")
    return match.group(1)


LABEL_COLOR_COUNT = 8
LABELLED_TABLES = ("brew_recipes", "coffee_beans")


def assign_missing_label_colors(db: sqlite3.Connection) -> None:
    """Mirror of assignMissingLabelColors in src/database/label-colors.ts."""
    for table in LABELLED_TABLES:
        rows = db.execute(f"SELECT id, label_color FROM {table} ORDER BY rowid ASC").fetchall()
        counts = [0] * LABEL_COLOR_COUNT
        for row in rows:
            if row["label_color"] is not None:
                counts[row["label_color"]] += 1
        for row in rows:
            if row["label_color"] is not None:
                continue
            color = counts.index(min(counts))
            counts[color] += 1
            db.execute(f"UPDATE {table} SET label_color = ? WHERE id = ?", (color, row["id"]))


def migrate_to_v2(db: sqlite3.Connection) -> None:
    """Mirror of migration 2 in src/database/migrations.ts."""
    for table in LABELLED_TABLES:
        columns = {row["name"] for row in db.execute(f"PRAGMA table_info({table})")}
        if "label_color" not in columns:
            db.execute(f"ALTER TABLE {table} ADD COLUMN label_color INTEGER")
    assign_missing_label_colors(db)


V3_COLUMNS = (
    ("brew_recipes", "brewer", "TEXT"),
    ("brew_recipes", "grind_size", "TEXT"),
    ("brew_recipes", "author", "TEXT"),
    ("brew_recipes", "source", "TEXT"),
    ("brew_recipes", "ice_g", "REAL"),
    ("brew_sessions", "brewer", "TEXT"),
    ("brew_sessions", "grind_size", "TEXT"),
    ("brew_sessions", "ice_g", "REAL"),
    ("brew_pour_steps", "valve", "TEXT"),
    ("brew_pour_steps", "water_temp_c", "REAL"),
    ("brew_session_steps", "valve", "TEXT"),
    ("brew_session_steps", "water_temp_c", "REAL"),
    ("grinder_profiles", "clicks_per_number", "REAL"),
    ("grinder_profiles", "reference_source", "TEXT"),
)
LEGACY_S5_PRO_ID = "grinder-timemore-s5-pro"
LEGACY_C5_PRO_ID = "grinder-timemore-c5-pro"


def normalize_legacy_grinders(db: sqlite3.Connection) -> None:
    """Mirror of normalizeLegacyGrinders in src/database/legacy-grinders.ts."""
    db.execute(
        """UPDATE grind_settings
              SET clicks = CAST(ROUND(setting_value * 10) AS INTEGER)
            WHERE grinder_profile_id IN (
              SELECT id FROM grinder_profiles WHERE id = ? AND is_builtin = 1
            )""",
        (LEGACY_S5_PRO_ID,),
    )
    db.execute(
        """UPDATE grinder_profiles
              SET setting_unit = 'dial', clicks_per_number = 10,
                  reference_source = 'maker', reference_note = NULL
            WHERE id = ? AND is_builtin = 1""",
        (LEGACY_S5_PRO_ID,),
    )
    db.execute(
        """UPDATE grinder_profiles
              SET reference_min = 30, reference_max = 51,
                  reference_source = 'tested', reference_note = NULL
            WHERE id = ? AND is_builtin = 1""",
        (LEGACY_C5_PRO_ID,),
    )
    db.execute(
        """DELETE FROM grinder_profiles
            WHERE is_builtin = 1
              AND preferred_min IS NULL AND preferred_max IS NULL AND notes IS NULL
              AND id NOT IN (SELECT grinder_profile_id FROM grind_settings)
              AND id NOT IN (SELECT grinder_profile_id FROM brew_recipes WHERE grinder_profile_id IS NOT NULL)
              AND id NOT IN (SELECT grinder_profile_id FROM brew_sessions WHERE grinder_profile_id IS NOT NULL)
              AND id NOT IN (SELECT value FROM user_preferences WHERE key = 'lastGrinderId')"""
    )
    db.execute("UPDATE grinder_profiles SET is_builtin = 0 WHERE is_builtin = 1")


def migrate_to_v3(db: sqlite3.Connection) -> None:
    """
    Mirror of migration 3 in src/database/migrations.ts, without the recipe
    texts: tests/database.test.ts runs the real seeds.
    """
    for table, column, kind in V3_COLUMNS:
        columns = {row["name"] for row in db.execute(f"PRAGMA table_info({table})")}
        if column not in columns:
            db.execute(f"ALTER TABLE {table} ADD COLUMN {column} {kind}")
    normalize_legacy_grinders(db)
    assign_missing_label_colors(db)


def main() -> int:
    schema = load_schema()
    handle, path = tempfile.mkstemp(suffix=".db")
    os.close(handle)
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row

    try:
        db.executescript(schema)
        db.execute("PRAGMA foreign_keys = ON")
        print("schema")

        tables = {
            row["name"]
            for row in db.execute("SELECT name FROM sqlite_master WHERE type = 'table'")
        }
        expected = {
            "grinder_profiles",
            "coffee_beans",
            "brew_recipes",
            "brew_pour_steps",
            "brew_sessions",
            "brew_session_steps",
            "brew_session_ratings",
            "grind_settings",
            "user_preferences",
        }
        check("all nine tables exist", expected <= tables, str(expected - tables))

        indexes = {
            row["name"]
            for row in db.execute("SELECT name FROM sqlite_master WHERE type = 'index'")
        }
        check(
            "session and step indexes exist",
            {"idx_sessions_brewed_at", "idx_sessions_bean", "idx_pour_steps_recipe"}
            <= indexes,
        )

        # ---------------------------------------------------------------- seed
        now = "2026-11-13T08:00:00.000Z"
        db.execute(
            """INSERT INTO grinder_profiles (
                 id, name, brand, model, clicks_per_rotation, setting_unit, microns_per_click,
                 macro_steps_per_rotation, reference_min, reference_max, reference_note,
                 preferred_min, preferred_max, is_builtin, notes, created_at, updated_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                LEGACY_S5_PRO_ID,
                "Chestnut S5 Pro",
                "TIMEMORE",
                "timemore-s5-pro",
                90,
                "rotations",
                15,
                None,
                5.0,
                8.0,
                "reference",
                None,
                None,
                1,
                None,
                now,
                now,
            ),
        )
        db.execute(
            """INSERT INTO coffee_beans (
                 id, name, origin, country, region, farm, variety, process, roast_level,
                 roast_date, tasting_notes, notes, is_archived, created_at, updated_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)""",
            (
                "bean-1",
                "Guji Hambela",
                "Ethiopia",
                "Ethiopia",
                "Guji",
                None,
                "Heirloom",
                "Washed",
                "Light",
                "2026-11-01",
                "Jasmine",
                None,
                now,
                now,
            ),
        )
        db.execute(
            """INSERT INTO brew_recipes (
                 id, name, description, coffee_dose_g, ratio, total_water_g, water_temp_c,
                 bloom_multiplier, bloom_duration_s, grinder_profile_id, grind_setting,
                 target_time_s, notes, is_favorite, is_starter, created_at, updated_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                "recipe-1",
                "Classic 4-Pour",
                None,
                15,
                16,
                240,
                92,
                3,
                45,
                LEGACY_S5_PRO_ID,
                6.5,
                195,
                None,
                1,
                1,
                now,
                now,
            ),
        )
        for order, (label, kind, target, duration) in enumerate(
            [
                ("Bloom", "bloom", 45, 45),
                ("First pour", "pour", 120, 30),
                ("Second pour", "pour", 190, 40),
                ("Final pour", "pour", 240, 35),
                ("Drawdown", "drawdown", 240, 45),
            ]
        ):
            db.execute(
                """INSERT INTO brew_pour_steps
                     (id, recipe_id, step_order, label, kind, target_water_g, duration_s)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (f"step-{order}", "recipe-1", order, label, kind, target, duration),
            )

        db.execute(
            """INSERT INTO brew_sessions (
                 id, brewed_at, coffee_bean_id, bean_name_snapshot, recipe_id,
                 recipe_name_snapshot, grinder_profile_id, grinder_name_snapshot, grind_setting,
                 coffee_dose_g, ratio, water_temp_c, total_water_g, bloom_water_g, total_time_s,
                 notes, created_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                "session-1",
                now,
                "bean-1",
                "Guji Hambela",
                "recipe-1",
                "Classic 4-Pour",
                LEGACY_S5_PRO_ID,
                "Chestnut S5 Pro",
                6.5,
                15,
                16,
                92,
                240,
                45,
                195,
                "Sweet and clean",
                now,
            ),
        )
        db.execute(
            """INSERT INTO brew_session_steps
                 (id, session_id, step_order, label, kind, target_water_g, duration_s)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            ("sstep-1", "session-1", 0, "Bloom", "bloom", 45, 45),
        )
        db.execute(
            """INSERT INTO brew_session_ratings
                 (session_id, acidity, sweetness, bitterness, body, clarity, aftertaste)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            ("session-1", 4, 5, 2, 3, 5, 4),
        )
        db.execute(
            """INSERT INTO grind_settings
                 (id, grinder_profile_id, coffee_bean_id, recipe_id, setting_value, clicks, notes, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            ("grind-1", LEGACY_S5_PRO_ID, "bean-1", "recipe-1", 6.5, 585, None, now),
        )

        print("migration 2 on a filled version 1 database")
        for index in range(2, 11):
            db.execute(
                """INSERT INTO brew_recipes (id, name, coffee_dose_g, ratio, water_temp_c,
                     bloom_multiplier, bloom_duration_s, created_at, updated_at)
                   VALUES (?, ?, 15, 16, 92, 3, 45, ?, ?)""",
                (f"recipe-{index}", f"Recipe {index}", now, now),
            )
        before = {
            table: [tuple(row) for row in db.execute(f"SELECT * FROM {table} ORDER BY rowid")]
            for table in sorted(expected)
        }
        migrate_to_v2(db)
        colors = [r["label_color"] for r in db.execute("SELECT label_color FROM brew_recipes ORDER BY rowid")]
        check("recipes get colours in order", colors == [0, 1, 2, 3, 4, 5, 6, 7, 0, 1], str(colors))
        after = {
            table: [
                tuple(row)[: len(before[table][0])] if before[table] else tuple(row)
                for row in db.execute(f"SELECT * FROM {table} ORDER BY rowid")
            ]
            for table in sorted(expected)
        }
        check("existing data is untouched", before == after)
        db.execute("UPDATE brew_recipes SET label_color = 6 WHERE id = 'recipe-2'")
        migrate_to_v2(db)
        check(
            "running it again keeps chosen colours",
            db.execute("SELECT label_color FROM brew_recipes WHERE id = 'recipe-2'").fetchone()[0] == 6,
        )
        db.execute(
            """INSERT OR REPLACE INTO coffee_beans (id, name, created_at, updated_at)
               VALUES ('bean-old', 'From an old backup', ?, ?)""",
            (now, now),
        )
        assign_missing_label_colors(db)
        check(
            "rows restored without a colour get one",
            db.execute("SELECT label_color FROM coffee_beans WHERE id = 'bean-old'").fetchone()[0] == 1,
        )

        print("migration 3 on a filled version 2 database")
        db.execute(
            """INSERT INTO grinder_profiles (id, name, model, clicks_per_rotation, setting_unit,
                 microns_per_click, is_builtin, created_at, updated_at)
               VALUES (?, 'Chestnut C5 Pro', 'timemore-c5-pro', 48, 'clicks', 31, 1, ?, ?)""",
            (LEGACY_C5_PRO_ID, now, now),
        )
        for attempt in ("first run", "second run"):
            migrate_to_v3(db)
            grinders = db.execute("SELECT * FROM grinder_profiles").fetchall()
            check(
                f"only the used grinder stays ({attempt})",
                [row["id"] for row in grinders] == [LEGACY_S5_PRO_ID],
            )
            check(
                f"S5 Pro reads its dial ({attempt})",
                grinders[0]["setting_unit"] == "dial"
                and grinders[0]["clicks_per_number"] == 10
                and grinders[0]["is_builtin"] == 0,
            )
            grind = db.execute("SELECT setting_value, clicks FROM grind_settings").fetchone()
            check(f"6.5 on the dial is 65 clicks ({attempt})", tuple(grind) == (6.5, 65))
        db.execute(
            """INSERT INTO brew_pour_steps
                 (id, recipe_id, step_order, label, kind, target_water_g, duration_s, valve, water_temp_c)
               VALUES ('step-valve', 'recipe-2', 0, 'Bloom', 'bloom', 45, 45, 'closed', 80)"""
        )
        step = db.execute("SELECT valve, water_temp_c FROM brew_pour_steps WHERE id = 'step-valve'").fetchone()
        check("steps store valve and temperature", tuple(step) == ("closed", 80))
        db.execute("DELETE FROM brew_pour_steps WHERE id = 'step-valve'")

        print("queries")
        session = db.execute(
            SESSION_SELECT + " WHERE s.id = ?", ("session-1",)
        ).fetchone()
        check("session query returns the row", session is not None)
        check("session takes the coffee's colour", session["label_color"] == 0)
        check(
            "average rating is computed",
            session["average_rating"] == 3.83,
            str(session["average_rating"]),
        )

        totals = db.execute(
            """SELECT COUNT(*) AS count, SUM(coffee_dose_g) AS coffee,
                      SUM(total_water_g) AS water, MAX(brewed_at) AS last
                 FROM brew_sessions"""
        ).fetchone()
        check("stats totals", totals["count"] == 1 and totals["coffee"] == 15)
        check("stats last brew", totals["last"] == now)

        ratings = db.execute(
            f"""SELECT SUM({RATING_SUM}) AS sum, SUM({RATING_COUNT}) AS count
                  FROM brew_session_ratings r"""
        ).fetchone()
        check("stats ratings aggregate", ratings["sum"] == 23 and ratings["count"] == 6)

        favourite = db.execute(
            """SELECT bean_name_snapshot AS name, COUNT(*) AS count
                 FROM brew_sessions
                WHERE bean_name_snapshot IS NOT NULL
                GROUP BY COALESCE(coffee_bean_id, bean_name_snapshot)
                ORDER BY COUNT(*) DESC, name COLLATE NOCASE ASC
                LIMIT 1"""
        ).fetchone()
        check("favourite bean", favourite["name"] == "Guji Hambela")

        best = db.execute(
            f"""SELECT s.id AS id,
                       COALESCE(s.bean_name_snapshot, s.recipe_name_snapshot, 'Brew') AS label,
                       {RATING_AVG} AS rating,
                       s.brewed_at AS brewed_at
                  FROM brew_sessions s
                  JOIN brew_session_ratings r ON r.session_id = s.id
                 GROUP BY s.id
                HAVING rating IS NOT NULL
                 ORDER BY rating DESC, s.brewed_at DESC
                 LIMIT 1"""
        ).fetchone()
        check("best session query", best is not None and best["rating"] == 3.83)

        grind = db.execute(
            """SELECT gs.id, gs.setting_value, gp.name AS grinder_name, cb.name AS bean_name,
                      br.name AS recipe_name
                 FROM grind_settings gs
                 JOIN grinder_profiles gp ON gp.id = gs.grinder_profile_id
                 LEFT JOIN coffee_beans cb ON cb.id = gs.coffee_bean_id
                 LEFT JOIN brew_recipes br ON br.id = gs.recipe_id
                ORDER BY gs.created_at DESC"""
        ).fetchone()
        check(
            "grind setting joins",
            grind["grinder_name"] == "Chestnut S5 Pro" and grind["bean_name"] == "Guji Hambela",
        )

        pref = db.execute(
            """INSERT INTO user_preferences (key, value, updated_at) VALUES (?, ?, ?)
               ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at""",
            ("themeMode", "dark", now),
        )
        check("preference upsert works", pref.rowcount == 1)

        print("cascades")
        db.execute("DELETE FROM brew_recipes WHERE id = 'recipe-1'")
        check(
            "recipe steps cascade",
            db.execute("SELECT COUNT(*) FROM brew_pour_steps").fetchone()[0] == 0,
        )
        session = db.execute(SESSION_SELECT + " WHERE s.id = ?", ("session-1",)).fetchone()
        check("session survives recipe delete", session is not None)
        check("recipe reference nulled", session["recipe_id"] is None)
        check("recipe name snapshot kept", session["recipe_name_snapshot"] == "Classic 4-Pour")

        db.execute("DELETE FROM coffee_beans WHERE id = 'bean-1'")
        session = db.execute(SESSION_SELECT + " WHERE s.id = ?", ("session-1",)).fetchone()
        check("bean reference nulled", session["coffee_bean_id"] is None)
        check("session without coffee or recipe has no colour", session["label_color"] is None)
        check("bean snapshot kept", session["bean_name_snapshot"] == "Guji Hambela")
        check(
            "grind setting bean reference nulled",
            db.execute("SELECT coffee_bean_id FROM grind_settings").fetchone()[0] is None,
        )

        db.execute("DELETE FROM grinder_profiles WHERE id = ?", (LEGACY_S5_PRO_ID,))
        check(
            "grinder settings cascade",
            db.execute("SELECT COUNT(*) FROM grind_settings").fetchone()[0] == 0,
        )
        session = db.execute(SESSION_SELECT + " WHERE s.id = ?", ("session-1",)).fetchone()
        check("grinder reference nulled", session["grinder_profile_id"] is None)
        check("grinder snapshot kept", session["grinder_name_snapshot"] == "Chestnut S5 Pro")

        db.execute("DELETE FROM brew_sessions WHERE id = 'session-1'")
        check(
            "session children cascade",
            db.execute("SELECT COUNT(*) FROM brew_session_ratings").fetchone()[0] == 0
            and db.execute("SELECT COUNT(*) FROM brew_session_steps").fetchone()[0] == 0,
        )

        db.execute("PRAGMA user_version = 3")
        check(
            "user_version migration marker",
            db.execute("PRAGMA user_version").fetchone()[0] == 3,
        )
    finally:
        db.close()
        os.remove(path)

    print()
    if failures:
        print(f"{len(failures)} check(s) failed")
        for failure in failures:
            print(f" - {failure}")
        return 1
    print("All schema checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
