# Architecture

How Brewmate is put together, for people reading or changing the code. To run
it, see [development.md](development.md). Back to the [README](../README.md).

- [Stack](#stack)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [Water arithmetic](#water-arithmetic)
- [Recipe library](#recipe-library)
- [Grinder settings](#grinder-settings)
- [Backups](#backups)
- [Design notes](#design-notes)
- [Known gaps](#known-gaps)

## Stack

- Expo SDK 58, React Native 0.88, React 19.3, TypeScript (strict)
- Expo Router (file-based routing, JavaScript tabs)
- `expo-sqlite` with `PRAGMA user_version` migrations
- React Context and hooks for state, with no external state library
- `react-native-reanimated` for motion, which follows the system animation setting
- `expo-haptics`, `expo-keep-awake`, `expo-file-system`, `expo-sharing`,
  `expo-document-picker`
- React Native `StyleSheet` only, with no UI framework
- `lucide-react-native` for icons, wrapped once in `AppIcon`

## Project structure

```
src/
  app/                       routes (Expo Router)
    (tabs)/index.tsx         Home
    (tabs)/brew.tsx          calculator
    (tabs)/recipes.tsx       recipe library
    (tabs)/grinder.tsx       grinder hub
    (tabs)/journal.tsx       brewing history
    brewing/timer.tsx        full-screen brew timer
    recipes/[id].tsx         recipe detail
    recipes/new.tsx          new recipe (accepts a calculator prefill)
    recipes/edit.tsx         edit recipe
    beans/                   coffee list, create, edit
    guide/index.tsx          brew guide index
    guide/[slug].tsx         guide article
    grinders/[id].tsx        grinder detail and calibration
    grinders/new.tsx         grinder catalogue with search
    grinders/custom.tsx      add a grinder by hand, or edit one (`?id=`)
    journal/[id].tsx         session detail and tasting review
    journal/compare.tsx      two-brew comparison
    settings/index.tsx       theme, language, haptics, backup, about
  components/
    common/                  text, icon, screen, button, field, sheet, dialog,
                             section, stat, empty state, rating, label card
    brewing/                 plan inputs, stage editor, stage list, pour profile
    recipes/  grinder/  journal/  beans/
  constants/                 theme tokens, label colours, defaults, drippers and
                             grind sizes, starter recipes, grinder catalogue,
                             guide content (English and Indonesian)
  contexts/                  settings, dialogs and the in-memory brew draft
  database/                  schema, migrations, seeds, bootstrap
  hooks/                     brew plan, brewing timer, database, haptics,
                             label colour, language, theme
  i18n/                      typed English and Indonesian dictionaries, locale detection
  services/                  calculator, timeline, grinders, beans, recipes,
                             journal, preferences, backup
  types/                     grinder, coffee, recipe, brewing
  utils/                     calculations, formatting, grinder maths, haptics,
                             recipe filters, validation
tests/logic.test.ts          water maths, timeline, validation, contrast, guide
                             integrity, i18n parity
tests/library.test.ts        starter recipes, plan edits, stage cues, grinder
                             catalogue and starting ranges, recipe filters
tests/database.test.ts       real migrations and services on `node:sqlite`
```

Screens compose components and call `services/`. All SQL lives in the services,
apart from three library counts in Settings.

## Data model

```
grinder_profiles ──┬── brew_recipes ── brew_pour_steps
                   │         │
                   │         └── brew_sessions ── brew_session_steps
                   │                    │
                   │                    └── brew_session_ratings
                   ├── grind_settings ── coffee_beans
                   └── (brew_sessions)
coffee_beans ──────┘
user_preferences (key/value)
```

- Ids are UUID-style text, generated on the device (`utils/id.ts`).
- Foreign keys are enabled per connection. Deletes cascade to steps and ratings.
  Where history must survive they `SET NULL`, and a session keeps name snapshots
  of its bean, recipe and grinder.
- There are indexes on session date, bean, grinder, pour steps and grind settings.
- Migrations run in a transaction and bump `PRAGMA user_version`.
- Starter recipes are seeded once, by a migration. One the user deletes never
  comes back. Grinders are not seeded: a new install starts without any.
- Version 3 added the dripper, grind size, credits and ice of a recipe, the valve
  and temperature of a step, and dial grinders. It also turned the two TIMEMORE
  profiles that older versions seeded into ordinary ones, dropping those never
  used. Restoring an older backup repeats that step (`legacy-grinders.ts`).
- `clicks_per_rotation` and `microns_per_click` are `NOT NULL`, so `0` means
  unknown. The UI hides them then.

## Water arithmetic

Pour stages always add up exactly to the total water, on a 0.1 g grid:

1. `totalWater = round1(dose × ratio)`
2. `bloomWater = round1(dose × bloomMultiplier)`
3. `remaining = totalWater − bloomWater`
4. The remaining water is split across the pours, and the last one absorbs the
   rounding.
5. Editing one stage moves the difference into a neighbouring stage, which keeps
   the total exact and every stage at 0.1 g or more.

Stored steps use **cumulative** scale targets, so the timer can show a single
number to pour to. `npm test` checks the totals, the round trip
between per-stage amounts and cumulative targets, and that the targets never
decrease.

Ice is stored apart (`iceG`) and never counts towards the total. It scales with
the dose. `services/calculator/plan.ts` holds the editing rules as pure functions,
and `useBrewPlan` wraps them in React state.

The timer derives elapsed time from wall-clock timestamps, so putting the app in
the background or a slow JavaScript thread does not make it drift.

## Recipe library

`constants/starter-recipes.ts` holds the built-in recipes with their English and
Indonesian texts side by side. Doses, waters and times are written as the source
gives them; the file turns them into steps, exact ratios and bloom multipliers.
Where a source leaves a value out, Brewmate fills it in and says so in the recipe's
notes. [recipe-sources.md](recipe-sources.md) lists every link.

A step may carry a valve position (`open`, `closed`) and its own water
temperature. `stageCue` compares a step with the one before it, so the timer and
the schedule mention only what has to change.

## Grinder settings

A setting is stored as the user reads it. `settingUnit` says how:

| Unit | Example | Clicks |
|---|---|---|
| `clicks` | `20` on a C40 | the value itself |
| `dial` | `6.5` on an S5 Pro | 65, at 10 clicks per number; unknown for most electric grinders |
| `rotations` | `1.5` on a C3 ESP Pro | 45, at 30 clicks per rotation |

Conversion happens within one model only, between that model's units and its burr
travel (`utils/grinder.ts`).

Recipes store a grind size, not a setting. `startingRange` places that size on one
grinder, using the first of these that exists:

1. the user's own range ("your calibration")
2. the maker's range for that size (KINGrinder publishes these)
3. the pour-over range, sliced: medium-fine takes the finest 40%, medium the middle
   (30 to 70%), medium-coarse the coarsest 40%, and coarse starts at the end

The slices are Brewmate's rule of thumb. Ranges are marked `maker` or `tested`, and
a model without a trustworthy source has none. Click size in microns is never used
to compare models.

## Backups

Backups are plain JSON written to the app cache and handed to Android's share
sheet, so the user picks where they go. Restoring merges by id: a row with the
same id is replaced, everything else stays.

## Design notes

- Label colours: every recipe and coffee wears one of eight colours, like the
  label on a bag of beans. New ones get the least used colour, and it can be
  changed in the form. A name or pour profile always accompanies the colour.
- Pour profile: a staircase of cumulative scale targets over time, drawn from
  the recipe's own stages, so each recipe has a shape of its own.
- Colour is for content. Buttons, tabs and selection stay ink on a neutral
  ground (`#F1F3F1` light, `#121415` dark), and red is reserved for deleting.
- Text on every label and theme surface keeps at least 4.5:1 contrast, checked
  by `npm test`.
- Type: Archivo (SIL OFL, `assets/fonts/`), embedded in the app so nothing is
  downloaded, with tabular numerals for every dose, ratio, time and temperature.
- Motion is short (120 to 220 ms) and only marks a change of state.
- Icons come from `lucide-react-native` only, at a uniform 1.65 stroke.
- Haptics: one engine in `utils/haptics.ts`, exposed through `useHaptics()`, so
  the switch in Settings silences the entire app. Android pulses use
  `performAndroidHapticsAsync`, the system's own touch-feedback effects, which
  honour the device's touch-feedback setting. Controls fire on press-in rather
  than release, and timer stage cues stay distinct from control taps.
- Touch targets are 44 to 48 dp, and scroll content measures the fixed footer so
  the primary action never covers the last row.

## Known gaps

- The brew plan lives in memory only. If Android kills the app during a brew, the
  plan is lost.
- Stage changes are signalled by haptics and the screen, not by notifications.
- Roast dates are typed as `yyyy-mm-dd`, which avoids a native date picker.
- Guide articles are static. Corrections ship with an app update, and sources are
  listed as text rather than links.
- iOS is neither configured nor tested.
