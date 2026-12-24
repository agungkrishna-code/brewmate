/**
 * The editable brew plan, as pure state transitions.
 *
 * `useBrewPlan` wraps these in React state. They live here so the "water must
 * always add up" rules can be tested without a renderer. A plan works in
 * per-stage amounts; stored steps hold cumulative scale targets.
 */

import { hasValve } from '@/constants/brewers';
import {
  DEFAULT_BREW,
  MAX_POUR_STAGES,
  getStageLabels,
  localizeStepLabel,
} from '@/constants/defaults';
import type { Language } from '@/i18n';
import type { BrewerId, BrewRecipe, BrewSetup, PourStep, ValveState } from '@/types';
import {
  adjustStageAmount,
  bloomWaterFor,
  distributeWater,
  round1,
  sum,
} from '@/utils/calculations';
import { pourLabel } from './v60';

export interface PourDraft {
  label: string;
  amountG: number;
  durationS: number;
  /** Ignored unless the dripper has a valve. */
  valve: ValveState | null;
  /** Null follows the plan's temperature. */
  waterTempC: number | null;
}

export interface PlanState extends BrewSetup {
  doseG: number;
  totalWaterG: number;
  /**
   * Water and ice per gram of coffee, unrounded. Kept apart from the rounded
   * weights so typing a new dose digit by digit does not make them drift.
   */
  exactRatio: number;
  icePerGram: number;
  tempC: number;
  bloomMultiplier: number;
  bloomDurationS: number;
  bloomValve: ValveState | null;
  pours: PourDraft[];
  drawdownEnabled: boolean;
  drawdownDurationS: number;
}

const DEFAULT_POUR_LABEL_RE =
  /^(?:(?:Single|Final|First|Second|Third|Fourth|Fifth|Sixth)\s+pour|Pour\s+\d+|Tuang\s+(?:tunggal|terakhir|pertama|kedua|ketiga|keempat|kelima|keenam|\d+))$/i;

function syncPourLabel(currentLabel: string, index: number, count: number, lang: Language): string {
  const trimmed = currentLabel.trim();
  if (!trimmed || DEFAULT_POUR_LABEL_RE.test(trimmed)) return pourLabel(index, count, lang);
  return currentLabel;
}

export function bloomWaterOf(state: PlanState): number {
  return bloomWaterFor(state.doseG, state.bloomMultiplier);
}

export function remainingWaterOf(state: PlanState): number {
  return round1(state.totalWaterG - bloomWaterOf(state));
}

export function defaultPlan(lang: Language): PlanState {
  const { coffeeDoseG, ratio, bloomMultiplier, pourCount } = DEFAULT_BREW;
  const total = round1(coffeeDoseG * ratio);
  const amounts = distributeWater(
    round1(total - bloomWaterFor(coffeeDoseG, bloomMultiplier)),
    pourCount
  );
  return {
    brewer: null,
    grindSize: null,
    iceG: null,
    doseG: coffeeDoseG,
    totalWaterG: total,
    exactRatio: ratio,
    icePerGram: 0,
    tempC: DEFAULT_BREW.waterTempC,
    bloomMultiplier,
    bloomDurationS: DEFAULT_BREW.bloomDurationS,
    bloomValve: null,
    pours: amounts.map((amountG, index) => ({
      label: pourLabel(index, amounts.length, lang),
      amountG,
      durationS: 30,
      valve: null,
      waterTempC: null,
    })),
    drawdownEnabled: true,
    drawdownDurationS: 45,
  };
}

type PlanSource = Pick<
  BrewRecipe,
  | 'brewer'
  | 'grindSize'
  | 'iceG'
  | 'coffeeDoseG'
  | 'ratio'
  | 'waterTempC'
  | 'bloomMultiplier'
  | 'bloomDurationS'
  | 'steps'
>;

export function planFromRecipe(recipe: PlanSource, lang: Language): PlanState {
  const doseG = recipe.coffeeDoseG;
  const bloom = recipe.steps.find((step) => step.kind === 'bloom');
  const pours = recipe.steps.filter((step) => step.kind === 'pour');
  const drawdown = recipe.steps.find((step) => step.kind === 'drawdown');

  // The steps are what gets brewed, so they win over the stored ratio and
  // multiplier, which may have been rounded.
  const lastTarget = recipe.steps[recipe.steps.length - 1]?.targetWaterG;
  const total = round1(lastTarget ?? doseG * recipe.ratio);
  const bloomWater = bloom?.targetWaterG ?? bloomWaterFor(doseG, recipe.bloomMultiplier);
  const bloomMultiplier =
    bloomWaterFor(doseG, recipe.bloomMultiplier) === round1(bloomWater)
      ? recipe.bloomMultiplier
      : bloomWater / doseG;

  let previous = bloomWater;
  return {
    brewer: recipe.brewer,
    grindSize: recipe.grindSize,
    iceG: recipe.iceG,
    doseG,
    totalWaterG: total,
    exactRatio: total / doseG,
    icePerGram: (recipe.iceG ?? 0) / doseG,
    tempC: recipe.waterTempC,
    bloomMultiplier,
    bloomDurationS: recipe.bloomDurationS,
    bloomValve: bloom?.valve ?? null,
    pours: pours.map((step, index) => {
      const amountG = Math.max(0, round1(step.targetWaterG - previous));
      previous = step.targetWaterG;
      return {
        label: step.label
          ? localizeStepLabel(step.label, 'pour', lang)
          : pourLabel(index, pours.length, lang),
        amountG,
        durationS: step.durationS,
        valve: step.valve ?? null,
        waterTempC: step.waterTempC ?? null,
      };
    }),
    drawdownEnabled: Boolean(drawdown),
    drawdownDurationS: drawdown?.durationS ?? 45,
  };
}

export function composeSteps(state: PlanState, lang: Language): PourStep[] {
  const stageLabels = getStageLabels(lang);
  const valved = hasValve(state.brewer);
  let cumulative = bloomWaterOf(state);

  const steps: PourStep[] = [
    {
      stepOrder: 0,
      label: stageLabels.bloom,
      kind: 'bloom',
      targetWaterG: cumulative,
      durationS: Math.max(1, Math.round(state.bloomDurationS)),
      valve: valved ? (state.bloomValve ?? 'open') : null,
      waterTempC: null,
    },
  ];

  state.pours.forEach((pour, index) => {
    cumulative = round1(cumulative + pour.amountG);
    steps.push({
      stepOrder: index + 1,
      label: localizeStepLabel(pour.label || `${stageLabels.pour} ${index + 1}`, 'pour', lang),
      kind: 'pour',
      targetWaterG: cumulative,
      durationS: Math.max(1, Math.round(pour.durationS)),
      valve: valved ? (pour.valve ?? 'closed') : null,
      waterTempC: pour.waterTempC === state.tempC ? null : pour.waterTempC,
    });
  });

  if (state.drawdownEnabled) {
    steps.push({
      stepOrder: steps.length,
      label: stageLabels.drawdown,
      kind: 'drawdown',
      targetWaterG: cumulative,
      durationS: Math.max(1, Math.round(state.drawdownDurationS)),
      valve: valved ? 'open' : null,
      waterTempC: null,
    });
  }

  return steps;
}

function rescalePours(pours: PourDraft[], oldRemaining: number, newRemaining: number): PourDraft[] {
  if (pours.length === 0) return pours;
  if (oldRemaining <= 0.2 || newRemaining <= 0.2) {
    const even = distributeWater(Math.max(0, newRemaining), pours.length);
    return pours.map((pour, index) => ({ ...pour, amountG: even[index] }));
  }

  const factor = newRemaining / oldRemaining;
  const scaled = pours.map((pour) => round1(pour.amountG * factor));
  const drift = round1(newRemaining - sum(scaled));
  if (Math.abs(drift) > 0.001) {
    let largest = 0;
    scaled.forEach((amount, index) => {
      if (amount > scaled[largest]) largest = index;
    });
    scaled[largest] = round1(scaled[largest] + drift);
  }
  if (scaled.some((amount) => amount < 0.1)) {
    const even = distributeWater(newRemaining, pours.length);
    return pours.map((pour, index) => ({ ...pour, amountG: even[index] }));
  }
  return pours.map((pour, index) => ({ ...pour, amountG: scaled[index] }));
}

/** Applies a new total or bloom, keeping the shape of the pour split. */
function commitWater(previous: PlanState, change: Partial<PlanState>): PlanState {
  const next = { ...previous, ...change };
  const oldRemaining = remainingWaterOf(previous);
  const newRemaining = remainingWaterOf(next);
  if (Math.abs(newRemaining - oldRemaining) < 0.001) return next;
  return { ...next, pours: rescalePours(next.pours, oldRemaining, newRemaining) };
}

export function withDose(state: PlanState, dose: number): PlanState {
  const doseG = Math.max(0.1, dose);
  return commitWater(state, {
    doseG,
    totalWaterG: round1(doseG * state.exactRatio),
    iceG: state.iceG == null ? null : Math.round(doseG * state.icePerGram),
  });
}

export function withRatio(state: PlanState, ratio: number): PlanState {
  const exactRatio = Math.max(1, ratio);
  return commitWater(state, { exactRatio, totalWaterG: round1(state.doseG * exactRatio) });
}

export function withTotalWater(state: PlanState, water: number): PlanState {
  const totalWaterG = round1(Math.max(state.doseG * 2, water));
  return commitWater(state, { totalWaterG, exactRatio: totalWaterG / state.doseG });
}

export function withBloomMultiplier(state: PlanState, multiplier: number): PlanState {
  return commitWater(state, { bloomMultiplier: Math.min(6, Math.max(1, multiplier)) });
}

export function withIce(state: PlanState, iceG: number | null): PlanState {
  return { ...state, iceG, icePerGram: (iceG ?? 0) / state.doseG };
}

export function withBrewer(state: PlanState, brewer: BrewerId | null): PlanState {
  return { ...state, brewer };
}

export function withPourAmount(state: PlanState, index: number, amount: number): PlanState {
  if (!state.pours[index]) return state;
  const amounts = adjustStageAmount(
    state.pours.map((pour) => pour.amountG),
    index,
    amount,
    remainingWaterOf(state)
  );
  return {
    ...state,
    pours: state.pours.map((pour, position) => ({
      ...pour,
      amountG: amounts[position] ?? pour.amountG,
    })),
  };
}

export function withPour(
  state: PlanState,
  index: number,
  change: Partial<Omit<PourDraft, 'amountG'>>
): PlanState {
  if (!state.pours[index]) return state;
  return {
    ...state,
    pours: state.pours.map((pour, position) =>
      position === index ? { ...pour, ...change } : pour
    ),
  };
}

/** Gives every pour its own temperature, or returns them all to the plan's. */
export function withStageTemps(state: PlanState, enabled: boolean): PlanState {
  return {
    ...state,
    pours: state.pours.map((pour) => ({ ...pour, waterTempC: enabled ? state.tempC : null })),
  };
}

function redistribute(state: PlanState, pours: PourDraft[], lang: Language): PlanState {
  const even = distributeWater(remainingWaterOf(state), pours.length);
  return {
    ...state,
    pours: pours.map((pour, index) => ({
      ...pour,
      label: syncPourLabel(pour.label, index, pours.length, lang),
      amountG: even[index],
    })),
  };
}

export function withAddedPour(state: PlanState, lang: Language): PlanState {
  if (state.pours.length >= MAX_POUR_STAGES) return state;
  const last = state.pours[state.pours.length - 1];
  const added: PourDraft = {
    label: '',
    amountG: 0,
    durationS: 30,
    valve: last?.valve ?? null,
    waterTempC: last?.waterTempC ?? null,
  };
  return redistribute(state, [...state.pours, added], lang);
}

export function withoutPour(state: PlanState, index: number, lang: Language): PlanState {
  if (state.pours.length <= 1) return state;
  return redistribute(
    state,
    state.pours.filter((_, position) => position !== index),
    lang
  );
}
