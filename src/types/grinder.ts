/**
 * Grinder domain types.
 *
 * A grind "setting" is always stored in the grinder's own native unit. We never
 * convert a setting from one grinder model to another: clicks per rotation,
 * burr travel per click and the zero point all differ between models.
 */

import type { GrindSize } from './recipe';

/** Slug of an entry in `constants/grinder-catalog.ts`, or `custom`. */
export type GrinderModel = string;

/**
 * The unit a user types their grind setting in.
 * - `rotations`: full turns from the zero position.
 * - `clicks`: total clicks from the zero position.
 * - `dial`: the number printed on the dial, such as 6.5 on a TIMEMORE S5 Pro.
 */
export type GrinderSettingUnit = 'rotations' | 'clicks' | 'dial';

/** Who a reference range comes from: the maker, or independent testing. */
export type ReferenceSource = 'maker' | 'tested';

export type GrindSizeRanges = Partial<Record<GrindSize, readonly [number, number]>>;

export interface GrinderProfile {
  id: string;
  name: string;
  brand: string;
  model: GrinderModel;
  /** 0 when unknown. */
  clicksPerRotation: number;
  settingUnit: GrinderSettingUnit;
  /** Clicks between two numbers on the dial; only used by the `dial` unit. */
  clicksPerNumber: number | null;
  /** Burr gap change per click, in microns. 0 when unknown. */
  micronsPerClick: number;
  macroStepsPerRotation: number | null;
  /** Pour-over reference range, expressed in `settingUnit`. */
  referenceMin: number | null;
  referenceMax: number | null;
  referenceNote: string | null;
  referenceSource: ReferenceSource | null;
  /** The user's own working range ("personal calibration"). */
  preferredMin: number | null;
  preferredMax: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GrinderDraft {
  name: string;
  brand: string;
  model: GrinderModel;
  clicksPerRotation: number;
  settingUnit: GrinderSettingUnit;
  clicksPerNumber: number | null;
  micronsPerClick: number;
  macroStepsPerRotation: number | null;
  referenceMin: number | null;
  referenceMax: number | null;
  referenceNote: string | null;
  referenceSource: ReferenceSource | null;
  preferredMin: number | null;
  preferredMax: number | null;
  notes: string | null;
}

export interface GrindSetting {
  id: string;
  grinderProfileId: string;
  coffeeBeanId: string | null;
  recipeId: string | null;
  settingValue: number;
  clicks: number | null;
  notes: string | null;
  createdAt: string;
}

/** A saved grind setting joined with the bean, recipe and latest tasting score. */
export interface GrindSettingDetail extends GrindSetting {
  grinderName: string;
  beanName: string | null;
  recipeName: string | null;
  lastRating: number | null;
  lastBrewedAt: string | null;
}
