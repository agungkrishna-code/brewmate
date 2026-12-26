# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

AGENTS.md (imported above) holds the generic Expo rules. Everything below is specific to Brewmate, an offline-first pour-over companion for any dripper and any grinder. Android is the only target: iOS is neither configured nor tested. The app makes no network calls, by design.

## Commands

```bash
npm ci
npx expo start                       # Metro; add --clear if a newly installed module cannot be resolved
npm run typecheck                    # tsc --noEmit
npm run lint                         # eslint
npm test                             # all logic tests (node:test through tsx)
npx tsx --test --test-name-pattern="timeline" tests/logic.test.ts   # a single test, by name
python scripts/verify-schema.py      # schema, queries and cascades against real SQLite
npx expo export --platform android   # proves the production bundle compiles
node scripts/generate-assets.js      # redraws the logo files; brewmate-web's generate-icons.js draws the same mark
```

Build an APK with the script rather than calling Gradle directly. It works around the old ninja bundled with the SDK's CMake (260-character path limit) and non-ASCII checkout paths, and it re-runs prebuild when the generated `android/` version differs from `app.json`:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1 -Variant release   # or debug (needs Metro)
```

## Architecture

**Layers.** Screens in `src/app` compose components and call `src/services/*`. Each service function takes the `SQLiteDatabase` as its first argument, owns its SQL, and maps snake_case rows to the camelCase types in `src/types`. Keep SQL out of screens (the three library counts in Settings are the only exception).

**Startup.** `src/app/_layout.tsx` nests `SQLiteProvider` (runs `initializeDatabase`: WAL, foreign keys, migrations) > `SettingsProvider` > `DialogProvider` > `BrewDraftProvider`. The splash screen stays up until preferences have loaded.

**Reading data.** Use the hooks in `src/hooks/use-database.ts`. `useFocusedQuery(loader, key)` refetches when the screen regains focus, which is how lists pick up edits made on other screens; there is no cache or global store. The loader is held in a ref, so changing what it closes over does not refetch. Put route params and filters in `key`. After a write on the same screen, call `reload()`.

**Brew flow.** Home, the calculator, recipe detail and "brew again" in the journal all build a `BrewDraft`, call `beginBrew(draft)`, then push `/brewing/timer`. The draft lives only in memory. The timer turns `draft.steps` into a timeline (`services/brewing/timeline.ts`) and saves through `createSession`. Elapsed time comes from wall-clock timestamps; the interval in `use-brewing-timer.ts` only forces re-renders, so never accumulate ticks.

### Water invariant

- Pour stages must always add up exactly to the total water, on a 0.1 g grid with each stage at least 0.1 g. Use the helpers in `utils/calculations.ts` (`round1`, `distributeWater`, `adjustStageAmount`) instead of ad hoc arithmetic.
- `useBrewPlan` is the only place a plan is edited. The calculator and the recipe form share it. Its rules are pure functions in `services/calculator/plan.ts`; the hook only holds the state.
- Ice (`iceG`) is separate from the water total. A step may carry a `valve` position and its own `waterTempC` (null follows the recipe); `stageCue` tells the UI what changes at a stage.
- Stored steps hold **cumulative** scale targets (`targetWaterG`), while the editor works in per-stage amounts. The last step's target, drawdown included, is the source of truth for total water.

### Database changes

- Do not edit `SCHEMA_V1`. Add a numbered entry to `MIGRATIONS` in `database/migrations.ts`, written so it can safely run again.
- Bump `SCHEMA_VERSION` in `database/schema.ts` by hand (it is stamped into backups and is not derived from `MIGRATIONS`).
- Add new tables to `BACKUP_TABLES` in foreign-key-safe order. If rows belong to a parent, also add them to `OWNED_CHILD_TABLES` in `services/backup.ts`: restore runs with foreign keys off, so nothing cascades and stale children would survive.
- `scripts/verify-schema.py` holds hand-copied versions of the service queries and mirrors each later migration (`migrate_to_v2`, `migrate_to_v3`). Mirror query and migration changes there.
- `label_color` may be null in rows from old backups; `assignMissingLabelColors` fills it after the migration and after every restore.
- `normalizeLegacyGrinders` and `completeLegacyStarters` upgrade rows from before version 3. They run in migration 3 and after every restore, so they must stay safe to repeat.
- Sessions store name snapshots of their bean, recipe and grinder so that history survives deletes.

### Language (English and Indonesian)

- UI strings go through `useTranslation()`. A new key must be added to `i18n/types.ts`, `en.ts` and `id.ts`; typecheck enforces it.
- Text outside the dictionaries has its own Indonesian counterpart: guide articles (`constants/guide.ts` and `guide-id.ts`, same slugs in the same order) the labels and disclaimers in `constants/defaults.ts`, the starter recipes in `constants/starter-recipes.ts`, and the drippers and grind sizes in `constants/brewers.ts`.
- Seeded rows are stored in English and pour labels in whichever language was active when saved. Translate them at render time with the `localize*` helpers in `constants/defaults.ts`. Starter recipes are seeded only once, so if you reword one, keep the old English text in `STARTER_TEXT_TO_ID` (`constants/starter-recipes.ts`) as well. New default pour labels also need entries in those maps and in `DEFAULT_POUR_LABEL_RE` in `services/calculator/plan.ts`.

### Grinders

- Never convert a setting between grinder models. A stored setting means clicks, the number on the dial or full rotations, depending on the profile's `settingUnit`; `utils/grinder.ts` converts within one profile only.
- `clicksPerRotation` and `micronsPerClick` are 0 when unknown. Hide them then; `grinderSpecs` and `settingDetail` return an empty string.
- Nothing is seeded: users add grinders from `constants/grinder-catalog.ts` or by hand, so every screen must work without one. A catalogue `slug` is stored in `grinder_profiles.model`, so never rename one that has shipped.
- Recipes name a `grindSize`; `startingRange` places it on one grinder. Give a catalogue entry a range only when a source states it, mark it `maker` or `tested`, and list the source in `docs/recipe-sources.md`. The same goes for recipes: say in the notes which values Brewmate filled in.

### UI conventions

- Colour means content, ink means action. Recipes and coffees carry a label colour (`constants/label-colors.ts`, read through `useLabel(index)`); buttons, tabs and selection use the theme's ink `accent`; red is only for destructive actions. Label colours are the same in both themes.
- `labelColor` is stored as an index into `LABEL_COLORS`: append colours, never reorder them. Never let colour be the only cue; show the name or the pour profile with it.
- The pour profile (`components/brewing/pour-profile.tsx`) draws the stage targets over time. On the timer it fills with elapsed time, not water: the app does not read a scale, so do not present it as measured weight.
- Take neutral colours from `useTheme()` and spacing, radii, type and motion durations from `constants/theme.ts`. Every `Screen` sets its own status bar style; pass `label` when it starts with a `LabelHeader`.
- Use `PressableScale` for tappable surfaces; it also fires the haptic. Archivo is embedded at build time by the `expo-font` plugin, so font changes need a new native build.
- Ask for confirmation and report results through `useDialog()` (`contexts/dialog-context.tsx`), never React Native's `Alert`; lint blocks it. Pass `labelColor` when the dialog is about one recipe, coffee or brew. The dialog fires the haptic for a confirmed action itself.
- Use `AppText` for text and `AppIcon` for icons; register new lucide icons in `ICON_MAP` in `components/common/icon.tsx`.
- Fire haptics through `useHaptics()`, which respects the Settings switch, not `utils/haptics` directly (`use-brewing-timer.ts` does so but is gated by its `hapticsEnabled` option). Controls pulse on press-in and `Button` and `PressableScale` do this themselves, so pass `haptic="none"` when the handler fires its own success or error pulse.

## Tests

The tests run in plain Node, so anything they import must be free of runtime React Native and Expo imports (`import type` is fine). That rules out `utils/haptics.ts` and `services/backup.ts`, as well as hooks and components. Keep new logic that needs tests in `utils/`, `services/calculator/` or `services/brewing/`. `tests/library.test.ts` covers the recipes, the catalogue and plan edits; `tests/database.test.ts` runs the real migrations and services on `node:sqlite` through a small `expo-sqlite` stand-in.

## Releases

A version bump touches `app.json` (`version` and `android.versionCode`), `package.json` and its lockfile, `APP_VERSION` in `constants/defaults.ts`, and the release links in `README.md` and `README.id.md`, which mirror each other section by section. Tags are `vX.Y.Z`.
