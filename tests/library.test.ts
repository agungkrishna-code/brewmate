/**
 * Checks for the shipped recipe library, the grinder catalogue and the maths
 * that connects them.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hasValve } from '@/constants/brewers';
import { EMPTY_GRINDER_DRAFT, MAX_POUR_STAGES, localizeStarterRecipe } from '@/constants/defaults';
import { draftFromCatalog, GRINDER_CATALOG, searchCatalog } from '@/constants/grinder-catalog';
import { LEGACY_STARTERS, LIBRARY_RECIPES, STARTER_RECIPES } from '@/constants/starter-recipes';
import { brewDraftFromRecipe, stageCue } from '@/services/brewing/timeline';
import {
  bloomWaterOf,
  composeSteps,
  defaultPlan,
  planFromRecipe,
  withAddedPour,
  withBloomMultiplier,
  withBrewer,
  withDose,
  withoutPour,
  withPourAmount,
  withRatio,
  withStageTemps,
  withTotalWater,
  type PlanState,
} from '@/services/calculator/plan';
import type { GrinderDraft, GrinderProfile, PourStep } from '@/types';
import { round1, sum } from '@/utils/calculations';
import {
  burrTravelMm,
  clicksForSetting,
  formatSetting,
  grinderSpecs,
  macroStepsFor,
  referenceRangeLabel,
  referenceStatus,
  settingDetail,
  startingRange,
  startingRangeLabel,
} from '@/utils/grinder';
import { filterRecipes, recipeFilters } from '@/utils/recipe-filter';
import { validateGrinder, validateRecipe } from '@/utils/validation';

const profile = (draft: GrinderDraft): GrinderProfile => ({
  ...draft,
  id: 'test',
  createdAt: '',
  updatedAt: '',
});

const fromCatalog = (slug: string): GrinderProfile => {
  const entry = GRINDER_CATALOG.find((item) => item.slug === slug);
  assert.ok(entry, `${slug} is in the catalogue`);
  return profile(draftFromCatalog(entry));
};

const recipe = (name: string) => {
  const found = STARTER_RECIPES.find((item) => item.name === name);
  assert.ok(found, `${name} is in the library`);
  return found;
};

test('the library is complete, credited and translated', () => {
  assert.equal(LEGACY_STARTERS.length, 3);
  assert.equal(LIBRARY_RECIPES.length, 29);
  assert.equal(new Set(STARTER_RECIPES.map((item) => item.id)).size, 32);
  assert.equal(new Set(STARTER_RECIPES.map((item) => item.name)).size, 32);

  for (const item of LIBRARY_RECIPES) {
    assert.ok(item.author && item.source, `${item.name} is credited`);
    assert.ok(item.brewer && item.grindSize, `${item.name} names a dripper and grind size`);
    const translated = localizeStarterRecipe(item, 'id');
    assert.notEqual(translated.description, item.description, `${item.name} description`);
    assert.notEqual(translated.notes, item.notes, `${item.name} notes`);
  }
});

test('every library recipe passes the checks a user recipe has to pass', () => {
  for (const item of STARTER_RECIPES) {
    assert.deepEqual(validateRecipe(item), {}, item.name);
    const pours = item.steps.filter((step) => step.kind === 'pour');
    assert.ok(pours.length >= 1 && pours.length <= MAX_POUR_STAGES, `${item.name} pour count`);
    assert.ok(item.bloomMultiplier >= 1 && item.bloomMultiplier <= 6, `${item.name} bloom`);

    let previous = 0;
    item.steps.forEach((step, index) => {
      assert.equal(step.stepOrder, index, item.name);
      assert.equal(step.targetWaterG, round1(step.targetWaterG), `${item.name} on the 0.1 g grid`);
      if (step.kind !== 'drawdown') {
        assert.ok(step.targetWaterG - previous >= 0.1, `${item.name} stage ${index}`);
      }
      assert.ok(step.durationS >= 5, `${item.name} stage ${index} is long enough`);
      assert.equal(step.valve != null, hasValve(item.brewer), `${item.name} valve`);
      previous = step.targetWaterG;
    });
  }
});

test('opening a library recipe in the editor and composing it again changes nothing', () => {
  const plain = (steps: PourStep[]) =>
    steps.map(({ stepOrder, kind, label, targetWaterG, durationS, valve, waterTempC }) => ({
      stepOrder,
      kind,
      label,
      targetWaterG,
      durationS,
      valve: valve ?? null,
      waterTempC: waterTempC ?? null,
    }));
  for (const item of STARTER_RECIPES) {
    const plan = planFromRecipe(item, 'en');
    assert.deepEqual(plain(composeSteps(plan, 'en')), plain(item.steps), item.name);
    assert.equal(plan.totalWaterG, item.totalWaterG, item.name);
    assert.equal(plan.iceG, item.iceG, item.name);
  }
});

test('water adds up exactly after any chain of plan edits', () => {
  const check = (plan: PlanState, label: string) => {
    const steps = composeSteps(plan, 'en');
    assert.equal(steps[steps.length - 1].targetWaterG, plan.totalWaterG, label);
    assert.equal(
      round1(bloomWaterOf(plan) + sum(plan.pours.map((pour) => pour.amountG))),
      plan.totalWaterG,
      label
    );
    assert.ok(plan.pours.every((pour) => pour.amountG >= 0.1), label);
  };
  for (const item of [...STARTER_RECIPES]) {
    let plan = planFromRecipe(item, 'en');
    const edits: ((state: PlanState) => PlanState)[] = [
      (s) => withDose(s, 17.3),
      (s) => withRatio(s, 15.7),
      (s) => withPourAmount(s, 0, 33.3),
      (s) => withBloomMultiplier(s, 2.35),
      (s) => withAddedPour(s, 'en'),
      (s) => withTotalWater(s, 251.7),
      (s) => withoutPour(s, 0, 'en'),
      (s) => withDose(s, 30),
    ];
    edits.forEach((edit, index) => {
      plan = edit(plan);
      check(plan, `${item.name} after edit ${index}`);
    });
  }
});

test('typing a new dose digit by digit ends on the same plan as setting it once', () => {
  const plan = planFromRecipe(recipe('Better One-Cup V60'), 'en');
  const typed = [1, 18].reduce(withDose, plan);
  assert.equal(typed.totalWaterG, withDose(plan, 18).totalWaterG);
  assert.equal(typed.totalWaterG, 300);
});

test('ice follows the dose and never counts as brew water', () => {
  const iced = STARTER_RECIPES.filter((item) => item.iceG != null);
  assert.equal(iced.length, 3);
  for (const item of iced) {
    const plan = planFromRecipe(item, 'en');
    const doubled = withDose(plan, item.coffeeDoseG * 2);
    assert.equal(doubled.iceG, (item.iceG ?? 0) * 2, item.name);
    assert.equal(doubled.totalWaterG, round1(item.totalWaterG * 2), item.name);
    assert.equal(brewDraftFromRecipe(item).iceG, item.iceG);
  }
});

test('valve positions exist only while the dripper has a valve', () => {
  const plan = withBrewer(defaultPlan('en'), 'switch');
  assert.ok(composeSteps(plan, 'en').every((step) => step.valve != null));
  const back = composeSteps(withBrewer(plan, 'v60'), 'en');
  assert.ok(back.every((step) => step.valve == null));
});

test('per-stage temperatures follow the plan until one differs', () => {
  const plan = withStageTemps(defaultPlan('en'), true);
  assert.ok(plan.pours.every((pour) => pour.waterTempC === plan.tempC));
  // Same as the plan means nothing worth storing.
  assert.ok(composeSteps(plan, 'en').every((step) => step.waterTempC == null));
});

test('stage cues name only what changes', () => {
  const hybrid = recipe('Hybrid Switch');
  const cues = hybrid.steps.map((_, index) => stageCue(hybrid.steps, index, hybrid.waterTempC));
  assert.deepEqual(
    cues.map((cue) => cue.valve),
    ['open', null, 'closed', 'open']
  );
  assert.deepEqual(
    cues.map((cue) => cue.waterTempC),
    [null, null, 70, null]
  );
  const plain = recipe('4:6 Method');
  for (let index = 0; index <= plain.steps.length; index += 1) {
    assert.deepEqual(stageCue(plain.steps, index, plain.waterTempC), {
      valve: null,
      waterTempC: null,
    });
  }
});

test('the S5 Pro dial counts ten clicks per number', () => {
  const s5 = fromCatalog('timemore-s5-pro');
  // Regression: 6.5 used to be read as 6.5 full rotations, or 585 clicks.
  assert.equal(clicksForSetting(s5, 6.5), 65);
  assert.equal(formatSetting(s5, 6.5), '6.5 on the dial');
  assert.equal(referenceRangeLabel(s5), '5–8 on the dial');
  assert.equal(referenceStatus(s5, 6.5), 'inside');
  assert.equal(referenceStatus(s5, 4), 'below');
  assert.equal(referenceStatus(s5, 9), 'above');
});

test('clicks and rotations keep their meaning', () => {
  const c5 = fromCatalog('timemore-c5-pro');
  assert.equal(clicksForSetting(c5, 20), 20);
  assert.equal(macroStepsFor(c5, 20), 6.7);
  const turns = profile({
    ...EMPTY_GRINDER_DRAFT,
    name: 'Mine',
    settingUnit: 'rotations',
    clicksPerRotation: 30,
    micronsPerClick: 20,
  });
  assert.equal(clicksForSetting(turns, 1.5), 45);
  assert.equal(burrTravelMm(turns, 1.5), 0.9);
});

test('unknown hardware numbers stay hidden instead of showing zero', () => {
  for (const settingUnit of ['clicks', 'dial', 'rotations'] as const) {
    const unknown = profile({ ...EMPTY_GRINDER_DRAFT, name: 'Mystery', settingUnit });
    assert.deepEqual(validateGrinder(unknown), {});
    assert.equal(grinderSpecs(unknown), '');
    assert.equal(burrTravelMm(unknown, 5), null);
    assert.equal(macroStepsFor(unknown, 5), null);
    assert.equal(startingRange(unknown, 'medium'), null);
    for (const lang of ['en', 'id'] as const) {
      const text = `${settingDetail(unknown, 5, lang)} ${formatSetting(unknown, 5, lang)}`;
      assert.doesNotMatch(text, /NaN|Infinity|undefined|null/);
    }
  }
});

test('the catalogue is well formed', () => {
  assert.ok(GRINDER_CATALOG.length >= 40);
  assert.equal(new Set(GRINDER_CATALOG.map((entry) => entry.slug)).size, GRINDER_CATALOG.length);
  for (const entry of GRINDER_CATALOG) {
    const draft = draftFromCatalog(entry);
    assert.deepEqual(validateGrinder(draft), {}, entry.slug);
    assert.equal(Boolean(entry.range), Boolean(entry.source), `${entry.slug} range has a source`);
    if (entry.range) assert.ok(entry.range[0] <= entry.range[1], entry.slug);
    for (const size of Object.values(entry.sizes ?? {})) {
      assert.ok(size[0] <= size[1], `${entry.slug} sizes`);
    }
  }
  assert.equal(searchCatalog('').length, GRINDER_CATALOG.length);
  assert.ok(searchCatalog('comandante').length >= 1);
  assert.ok(searchCatalog('TIMEMORE s5').some((entry) => entry.slug === 'timemore-s5-pro'));
  assert.equal(searchCatalog('no such grinder').length, 0);
});

test('starting ranges stay on one grinder and prefer the user’s own numbers', () => {
  const c40 = fromCatalog('comandante-c40');
  assert.deepEqual(startingRange(c40, 'medium-fine'), { min: 18, max: 25, source: 'maker' });
  assert.deepEqual(startingRange(c40, 'coarse'), { min: 35, max: null, source: 'maker' });
  assert.equal(startingRange(c40, null), null);
  assert.equal(startingRangeLabel(c40, 'coarse', 'en'), 'from 35 clicks');

  const calibrated = { ...c40, preferredMin: 20, preferredMax: 30 };
  assert.deepEqual(startingRange(calibrated, 'medium'), { min: 23, max: 27, source: 'yours' });

  // KINGrinder publishes one row per size, used as is until the user edits the range.
  const k6 = fromCatalog('kingrinder-k6');
  assert.deepEqual(startingRange(k6, 'medium-fine'), { min: 60, max: 90, source: 'maker' });
  const edited = { ...k6, referenceMin: 50, referenceMax: 100, referenceSource: null };
  assert.deepEqual(startingRange(edited, 'medium-fine'), { min: 50, max: 70, source: null });
});

test('library filters match what they say', () => {
  const mine = { ...STARTER_RECIPES[0], id: 'mine', isStarter: false, isFavorite: true };
  const all = [...STARTER_RECIPES, mine];
  assert.equal(filterRecipes(all, 'all').length, 33);
  assert.deepEqual(filterRecipes(all, 'mine'), [mine]);
  assert.deepEqual(filterRecipes(all, 'favorites'), [mine]);
  assert.equal(filterRecipes(all, 'iced').length, 3);
  assert.ok(filterRecipes(all, 'switch').every((item) => item.brewer === 'switch'));

  assert.deepEqual(recipeFilters(all).slice(0, 4), ['all', 'favorites', 'mine', 'v60']);
  assert.deepEqual(recipeFilters([mine]), ['all', 'favorites', 'mine', 'v60']);
  assert.deepEqual(recipeFilters([]), ['all', 'favorites', 'mine']);
  // Every offered dripper or style leads somewhere.
  for (const filter of recipeFilters(all).slice(3)) {
    assert.ok(filterRecipes(all, filter).length > 0, filter);
  }
});
