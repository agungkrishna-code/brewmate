/**
 * Grinder display maths.
 *
 * These helpers only ever describe a single grinder. Nothing here maps a setting
 * from one model onto another: click counts, burr travel and zero points differ.
 */

import { catalogGrinder } from '@/constants/grinder-catalog';
import type { Language } from '@/i18n';
import type { GrinderProfile, GrinderSettingUnit, GrindSize, ReferenceSource } from '@/types';
import { roundTo } from './calculations';

/** Short unit names, used beside a number field. */
const UNIT_LABEL: Record<Language, Record<GrinderSettingUnit, { one: string; many: string }>> = {
  en: {
    rotations: { one: 'rotation', many: 'rotations' },
    clicks: { one: 'click', many: 'clicks' },
    dial: { one: 'dial', many: 'dial' },
  },
  id: {
    rotations: { one: 'putaran', many: 'putaran' },
    clicks: { one: 'klik', many: 'klik' },
    dial: { one: 'dial', many: 'dial' },
  },
};

/** The same units after a value in running text: "6.5 on the dial". */
function withUnit(text: string, unit: GrinderSettingUnit, lang: Language, one = false): string {
  if (unit === 'dial') return lang === 'id' ? `${text} pada dial` : `${text} on the dial`;
  const label = UNIT_LABEL[lang][unit];
  return `${text} ${one ? label.one : label.many}`;
}

/** Number of clicks a stored setting corresponds to, or null when the grinder's clicks are unknown. */
export function clicksForSetting(profile: GrinderProfile, value: number | null): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  if (profile.settingUnit === 'clicks') return Math.round(value);
  const perUnit =
    profile.settingUnit === 'rotations' ? profile.clicksPerRotation : profile.clicksPerNumber;
  return perUnit ? Math.round(value * perUnit) : null;
}

/** Cumulative burr travel from the zero point, in millimetres. */
export function burrTravelMm(profile: GrinderProfile, value: number | null): number | null {
  const clicks = clicksForSetting(profile, value);
  if (clicks == null || profile.micronsPerClick <= 0) return null;
  return Math.round(((clicks * profile.micronsPerClick) / 1000) * 100) / 100;
}

export function macroStepsFor(profile: GrinderProfile, value: number | null): number | null {
  if (!profile.macroStepsPerRotation) return null;
  const clicks = clicksForSetting(profile, value);
  if (clicks == null) return null;
  const clicksPerMacro = profile.clicksPerRotation / profile.macroStepsPerRotation;
  if (!Number.isFinite(clicksPerMacro) || clicksPerMacro <= 0) return null;
  return Math.round((clicks / clicksPerMacro) * 10) / 10;
}

export function unitLabel(
  profile: GrinderProfile,
  value: number | null,
  lang: Language = 'en'
): string {
  const unit = UNIT_LABEL[lang][profile.settingUnit];
  return value === 1 ? unit.one : unit.many;
}

export function formatSetting(
  profile: GrinderProfile,
  value: number | null,
  lang: Language = 'en'
): string {
  if (value == null) return lang === 'id' ? 'Belum diatur' : 'Not set';
  return withUnit(String(value), profile.settingUnit, lang, value === 1);
}

/** Secondary technical line: clicks, rotations and burr travel. Empty when nothing is known. */
export function settingDetail(
  profile: GrinderProfile,
  value: number | null,
  lang: Language = 'en'
): string {
  const isId = lang === 'id';
  if (value == null) return isId ? 'Belum ada setelan tercatat' : 'No setting recorded';
  const clicks = clicksForSetting(profile, value);
  if (clicks == null) return '';

  const parts: string[] = [];
  if (profile.settingUnit !== 'clicks') {
    parts.push(withUnit(String(clicks), 'clicks', lang, clicks === 1));
    const travel = burrTravelMm(profile, value);
    if (travel != null) parts.push(`${travel.toFixed(2)} mm ${isId ? 'dari nol' : 'from zero'}`);
  } else if (profile.clicksPerRotation > 0) {
    const rotations = Math.floor(clicks / profile.clicksPerRotation);
    const rest = clicks % profile.clicksPerRotation;
    parts.push(
      isId
        ? `${rotations} putaran ${rest} klik`
        : `${rotations} rot ${rest} click${rest === 1 ? '' : 's'}`
    );
    const macro = macroStepsFor(profile, value);
    if (macro != null) parts.push(`${macro} ${isId ? 'langkah makro' : 'macro steps'}`);
  }
  return parts.join(' · ');
}

/** What is known about the adjustment, for list rows. Empty when nothing is. */
export function grinderSpecs(profile: GrinderProfile, lang: Language = 'en'): string {
  const isId = lang === 'id';
  const parts: string[] = [];
  if (profile.clicksPerRotation > 0) {
    parts.push(`${profile.clicksPerRotation} ${isId ? 'klik/putaran' : 'clicks/rotation'}`);
  }
  if (profile.micronsPerClick > 0) {
    parts.push(`${profile.micronsPerClick} µm/${isId ? 'klik' : 'click'}`);
  }
  if (profile.macroStepsPerRotation) {
    parts.push(`${profile.macroStepsPerRotation} ${isId ? 'langkah makro' : 'macro steps'}`);
  }
  return parts.join(' · ');
}

/** A range in the grinder's own unit. Equal ends read as one approximate setting. */
export function formatRange(
  unit: GrinderSettingUnit,
  min: number | null,
  max: number | null,
  lang: Language = 'en'
): string | null {
  const isId = lang === 'id';
  if (min != null && max != null) {
    if (min === max) return `${isId ? 'sekitar' : 'about'} ${withUnit(String(min), unit, lang)}`;
    return withUnit(`${min}–${max}`, unit, lang);
  }
  if (min != null) return `${isId ? 'mulai' : 'from'} ${withUnit(String(min), unit, lang)}`;
  if (max != null) return `${isId ? 'hingga' : 'up to'} ${withUnit(String(max), unit, lang)}`;
  return null;
}

export function referenceRangeLabel(profile: GrinderProfile, lang: Language = 'en'): string | null {
  return formatRange(profile.settingUnit, profile.referenceMin, profile.referenceMax, lang);
}

export function preferredRangeLabel(profile: GrinderProfile, lang: Language = 'en'): string | null {
  return formatRange(profile.settingUnit, profile.preferredMin, profile.preferredMax, lang);
}

export type ReferenceStatus = 'inside' | 'below' | 'above' | 'unknown';

/** Compares a setting against the user's preferred range first, then the published one. */
export function referenceStatus(profile: GrinderProfile, value: number | null): ReferenceStatus {
  if (value == null) return 'unknown';
  const min = profile.preferredMin ?? profile.referenceMin;
  const max = profile.preferredMax ?? profile.referenceMax;
  if (min == null && max == null) return 'unknown';
  // A single published setting is a starting point, not a range to fall outside of.
  if (min === max) return 'unknown';
  if (min != null && value < min) return 'below';
  if (max != null && value > max) return 'above';
  return 'inside';
}

export interface StartingRange {
  min: number;
  /** Null means "from `min` upwards". */
  max: number | null;
  /** `yours` is the user's calibration; null is a range they typed in themselves. */
  source: ReferenceSource | 'yours' | null;
}

/** Share of a pour-over range each size covers. Coarse starts where the range ends. */
const SIZE_SHARE: Record<Exclude<GrindSize, 'coarse'>, readonly [number, number]> = {
  'medium-fine': [0, 0.4],
  medium: [0.3, 0.7],
  'medium-coarse': [0.6, 1],
};

/**
 * Where to start on this grinder for a grind size.
 *
 * Uses only this grinder's own numbers: the user's calibration, then the maker's
 * range for that size, then a slice of the pour-over range.
 */
export function startingRange(
  profile: GrinderProfile,
  size: GrindSize | null
): StartingRange | null {
  if (!size) return null;
  const { preferredMin, preferredMax, referenceMin, referenceMax } = profile;

  if (preferredMin != null && preferredMax != null) {
    return { ...sliceRange(profile.settingUnit, preferredMin, preferredMax, size), source: 'yours' };
  }
  // A range the user has rewritten no longer has the maker's source, nor its sizes.
  const published =
    profile.referenceSource === 'maker' ? catalogGrinder(profile.model)?.sizes?.[size] : undefined;
  if (published) return { min: published[0], max: published[1], source: 'maker' };
  if (referenceMin != null && referenceMax != null) {
    return {
      ...sliceRange(profile.settingUnit, referenceMin, referenceMax, size),
      source: profile.referenceSource,
    };
  }
  return null;
}

function sliceRange(
  unit: GrinderSettingUnit,
  min: number,
  max: number,
  size: GrindSize
): { min: number; max: number | null } {
  if (size === 'coarse') return { min: max, max: null };
  const [from, to] = SIZE_SHARE[size];
  const decimals = unit === 'clicks' ? 0 : 1;
  return {
    min: roundTo(min + (max - min) * from, decimals),
    max: roundTo(min + (max - min) * to, decimals),
  };
}

export function startingRangeLabel(
  profile: GrinderProfile,
  size: GrindSize | null,
  lang: Language = 'en'
): string | null {
  const range = startingRange(profile, size);
  return range ? formatRange(profile.settingUnit, range.min, range.max, lang) : null;
}
