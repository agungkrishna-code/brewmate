/** Recipe and pour-step domain types. */

export type StepKind = 'bloom' | 'pour' | 'drawdown';

export type BrewerId = 'v60' | 'origami' | 'kalita' | 'orea' | 'switch' | 'chemex' | 'other';

/** Grinder-independent size, matched to each grinder's own range by `startingRange`. */
export type GrindSize = 'medium-fine' | 'medium' | 'medium-coarse' | 'coarse';

/** State of the valve on an immersion dripper such as the Hario Switch. */
export type ValveState = 'open' | 'closed';

/** What a brew is made with, beyond dose and water. Null when not specified. */
export interface BrewSetup {
  brewer: BrewerId | null;
  grindSize: GrindSize | null;
  /** Ice in the server, in grams. Never part of the hot water total. */
  iceG: number | null;
}

export interface PourStep {
  id?: string;
  stepOrder: number;
  label: string;
  kind: StepKind;
  /** Cumulative target weight on the scale, in grams. */
  targetWaterG: number;
  durationS: number;
  /** Valve position during the stage; null or absent when there is no valve. */
  valve?: ValveState | null;
  /** Water temperature for this stage; null or absent follows the recipe. */
  waterTempC?: number | null;
}

export interface BrewRecipe extends BrewSetup {
  id: string;
  name: string;
  description: string | null;
  coffeeDoseG: number;
  /** Brew ratio expressed as the water part of 1:N. */
  ratio: number;
  /** Exact total water target, equal to the last pour step. */
  totalWaterG: number;
  waterTempC: number;
  bloomMultiplier: number;
  bloomDurationS: number;
  grinderProfileId: string | null;
  grindSetting: number | null;
  targetTimeS: number;
  notes: string | null;
  isFavorite: boolean;
  isStarter: boolean;
  /** Who the recipe is credited to, and where it was published. */
  author: string | null;
  source: string | null;
  /** Index into LABEL_COLORS. */
  labelColor: number | null;
  createdAt: string;
  updatedAt: string;
  steps: PourStep[];
}

export interface BrewRecipeSummary extends BrewRecipe {
  stepCount: number;
  grinderName: string | null;
  brewCount: number;
}

export interface RecipeDraft extends BrewSetup {
  name: string;
  description: string;
  coffeeDoseG: number;
  ratio: number;
  waterTempC: number;
  bloomMultiplier: number;
  bloomDurationS: number;
  grinderProfileId: string | null;
  grindSetting: number | null;
  notes: string;
  isFavorite: boolean;
  author: string | null;
  source: string | null;
  /** Null picks the least used colour. */
  labelColor: number | null;
  steps: PourStep[];
}
