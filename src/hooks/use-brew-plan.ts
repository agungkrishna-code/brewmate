/**
 * Single source of truth for a brew plan while the user edits it.
 *
 * Both the calculator tab and the recipe editor use this hook. The rules live in
 * `services/calculator/plan.ts`; this file only holds the state.
 */

import { useMemo, useState } from 'react';
import { localizeStepLabel } from '@/constants/defaults';
import { useLanguage } from '@/hooks/use-language';
import type { Language } from '@/i18n';
import * as plan from '@/services/calculator/plan';
import type { PlanState } from '@/services/calculator/plan';
import type { BrewerId, BrewRecipe, GrindSize, PourStep, ValveState } from '@/types';
import { roundTo } from '@/utils/calculations';

export type { PourDraft } from '@/services/calculator/plan';

function initialPlan(recipe: BrewRecipe | null | undefined, lang: Language): PlanState {
  return recipe ? plan.planFromRecipe(recipe, lang) : plan.defaultPlan(lang);
}

export interface BrewPlan extends PlanState {
  /** Derived 1:N ratio, rounded for display. */
  ratio: number;
  bloomWaterG: number;
  remainingWaterG: number;
  pourAmounts: number[];
  steps: PourStep[];
  totalTimeS: number;
  setDose: (dose: number) => void;
  setRatio: (ratio: number) => void;
  setTotalWater: (water: number) => void;
  setTemp: (celsius: number) => void;
  setBrewer: (brewer: BrewerId | null) => void;
  setGrindSize: (size: GrindSize | null) => void;
  setIce: (grams: number | null) => void;
  setBloomMultiplier: (multiplier: number) => void;
  setBloomDuration: (seconds: number) => void;
  setBloomValve: (valve: ValveState) => void;
  setPourAmount: (index: number, amount: number) => void;
  setPourDuration: (index: number, seconds: number) => void;
  setPourLabel: (index: number, label: string) => void;
  setPourValve: (index: number, valve: ValveState) => void;
  setPourTemp: (index: number, celsius: number) => void;
  setStageTemps: (enabled: boolean) => void;
  addPour: () => void;
  removePour: (index: number) => void;
  setDrawdownEnabled: (enabled: boolean) => void;
  setDrawdownDuration: (seconds: number) => void;
  reset: () => void;
}

export function useBrewPlan(recipe?: BrewRecipe | null): BrewPlan {
  const lang = useLanguage();
  const [state, setState] = useState<PlanState>(() => initialPlan(recipe, lang));

  const actions = useMemo(
    () => ({
      setDose: (dose: number) => setState((s) => plan.withDose(s, dose)),
      setRatio: (ratio: number) => setState((s) => plan.withRatio(s, ratio)),
      setTotalWater: (water: number) => setState((s) => plan.withTotalWater(s, water)),
      setTemp: (tempC: number) => setState((s) => ({ ...s, tempC })),
      setBrewer: (brewer: BrewerId | null) => setState((s) => plan.withBrewer(s, brewer)),
      setGrindSize: (grindSize: GrindSize | null) => setState((s) => ({ ...s, grindSize })),
      setIce: (grams: number | null) => setState((s) => plan.withIce(s, grams)),
      setBloomMultiplier: (multiplier: number) =>
        setState((s) => plan.withBloomMultiplier(s, multiplier)),
      setBloomDuration: (seconds: number) =>
        setState((s) => ({ ...s, bloomDurationS: Math.max(1, seconds) })),
      setBloomValve: (bloomValve: ValveState) => setState((s) => ({ ...s, bloomValve })),
      setPourAmount: (index: number, amount: number) =>
        setState((s) => plan.withPourAmount(s, index, amount)),
      setPourDuration: (index: number, seconds: number) =>
        setState((s) => plan.withPour(s, index, { durationS: Math.max(1, seconds) })),
      setPourLabel: (index: number, label: string) =>
        setState((s) => plan.withPour(s, index, { label })),
      setPourValve: (index: number, valve: ValveState) =>
        setState((s) => plan.withPour(s, index, { valve })),
      setPourTemp: (index: number, waterTempC: number) =>
        setState((s) => plan.withPour(s, index, { waterTempC })),
      setStageTemps: (enabled: boolean) => setState((s) => plan.withStageTemps(s, enabled)),
      addPour: () => setState((s) => plan.withAddedPour(s, lang)),
      removePour: (index: number) => setState((s) => plan.withoutPour(s, index, lang)),
      setDrawdownEnabled: (drawdownEnabled: boolean) =>
        setState((s) => ({ ...s, drawdownEnabled })),
      setDrawdownDuration: (seconds: number) =>
        setState((s) => ({ ...s, drawdownDurationS: Math.max(1, seconds) })),
      reset: () => setState(initialPlan(recipe, lang)),
    }),
    [lang, recipe]
  );

  return useMemo(() => {
    const steps = plan.composeSteps(state, lang);
    return {
      ...state,
      ...actions,
      pours: state.pours.map((pour) => ({
        ...pour,
        label: localizeStepLabel(pour.label, 'pour', lang),
      })),
      ratio: state.doseG > 0 ? roundTo(state.totalWaterG / state.doseG, 2) : 0,
      bloomWaterG: plan.bloomWaterOf(state),
      remainingWaterG: plan.remainingWaterOf(state),
      pourAmounts: state.pours.map((pour) => pour.amountG),
      steps,
      totalTimeS: steps.reduce((total, step) => total + step.durationS, 0),
    };
  }, [actions, lang, state]);
}
