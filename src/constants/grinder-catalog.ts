/**
 * Grinders the user can add with one tap.
 *
 * Every range is in the grinder's own unit and comes from its maker or from
 * published testing; `docs/recipe-sources.md` lists where each one was read.
 * A model without a trustworthy range has none: never fill one in by converting
 * from another grinder. Leave clicks and microns out when no source states them.
 */

import type { GrinderDraft, GrinderSettingUnit, GrindSizeRanges, ReferenceSource } from '@/types';

export interface CatalogGrinder {
  /** Stored in `grinder_profiles.model`: never rename one that has shipped. */
  slug: string;
  brand: string;
  name: string;
  unit: GrinderSettingUnit;
  clicksPerRotation?: number;
  clicksPerNumber?: number;
  micronsPerClick?: number;
  macroSteps?: number;
  /** Pour-over range. Two equal ends mean the source names a single setting. */
  range?: readonly [number, number];
  source?: ReferenceSource;
  /** Set only when the maker publishes a range per grind size. */
  sizes?: GrindSizeRanges;
}

/** KINGrinder publishes one row per grind size instead of a pour-over range. */
function kingrinder(
  model: string,
  mediumFine: readonly [number, number],
  medium: readonly [number, number],
  coarse: readonly [number, number]
): CatalogGrinder {
  return {
    slug: `kingrinder-${model.toLowerCase()}`,
    brand: 'KINGrinder',
    name: model,
    unit: 'clicks',
    range: [mediumFine[0], medium[1]],
    source: 'maker',
    sizes: {
      'medium-fine': mediumFine,
      medium,
      // Not on the maker's chart: the gap between its medium and coarse rows.
      'medium-coarse': [medium[1], coarse[0]],
      coarse,
    },
  };
}

export const GRINDER_CATALOG: readonly CatalogGrinder[] = [
  { slug: 'timemore-c2', brand: 'TIMEMORE', name: 'Chestnut C2', unit: 'clicks', range: [11, 18], source: 'maker' },
  { slug: 'timemore-c3s-pro', brand: 'TIMEMORE', name: 'Chestnut C3S Pro', unit: 'clicks', clicksPerRotation: 12, micronsPerClick: 83.3, range: [13, 16], source: 'maker' },
  { slug: 'timemore-c3-esp-pro', brand: 'TIMEMORE', name: 'Chestnut C3 ESP Pro', unit: 'rotations', clicksPerRotation: 30, micronsPerClick: 23.3, range: [1.4, 2], source: 'tested' },
  // Reviews give 10–17 on the dial; at 3 clicks per number that is 30–51 clicks.
  { slug: 'timemore-c5-pro', brand: 'TIMEMORE', name: 'Chestnut C5 Pro', unit: 'clicks', clicksPerRotation: 48, micronsPerClick: 31, macroSteps: 16, range: [30, 51], source: 'tested' },
  { slug: 'timemore-c5-esp-pro', brand: 'TIMEMORE', name: 'Chestnut C5 ESP Pro', unit: 'rotations', micronsPerClick: 15, range: [1.5, 2], source: 'tested' },
  { slug: 'timemore-s3', brand: 'TIMEMORE', name: 'Chestnut S3', unit: 'clicks', micronsPerClick: 15, range: [50, 80], source: 'maker' },
  { slug: 'timemore-s5-pro', brand: 'TIMEMORE', name: 'Chestnut S5 Pro', unit: 'dial', clicksPerRotation: 90, clicksPerNumber: 10, micronsPerClick: 15, range: [5, 8], source: 'maker' },

  { slug: '1zpresso-j', brand: '1Zpresso', name: 'J', unit: 'clicks', clicksPerRotation: 30, micronsPerClick: 25, range: [60, 75], source: 'tested' },
  { slug: '1zpresso-q2', brand: '1Zpresso', name: 'Q2', unit: 'clicks', clicksPerRotation: 30, micronsPerClick: 25, range: [60, 75], source: 'tested' },
  { slug: '1zpresso-q-air', brand: '1Zpresso', name: 'Q Air', unit: 'clicks', range: [60, 90], source: 'tested' },
  { slug: '1zpresso-jx-pro', brand: '1Zpresso', name: 'JX-Pro', unit: 'clicks', clicksPerRotation: 40, micronsPerClick: 12.5, range: [100, 140], source: 'tested' },
  { slug: '1zpresso-j-max', brand: '1Zpresso', name: 'J-Max', unit: 'clicks', clicksPerRotation: 90, micronsPerClick: 8.8, range: [240, 300], source: 'tested' },
  { slug: '1zpresso-j-ultra', brand: '1Zpresso', name: 'J-Ultra', unit: 'clicks', clicksPerRotation: 100, micronsPerClick: 8 },
  { slug: '1zpresso-x-ultra', brand: '1Zpresso', name: 'X-Ultra', unit: 'clicks', clicksPerRotation: 60, micronsPerClick: 12.5, range: [120, 160], source: 'tested' },
  { slug: '1zpresso-k-ultra', brand: '1Zpresso', name: 'K-Ultra', unit: 'dial', clicksPerRotation: 100, clicksPerNumber: 10, micronsPerClick: 20, range: [6, 9], source: 'tested' },
  { slug: '1zpresso-k-max', brand: '1Zpresso', name: 'K-Max', unit: 'dial', clicksPerRotation: 90, clicksPerNumber: 10, micronsPerClick: 22 },
  { slug: '1zpresso-k-plus', brand: '1Zpresso', name: 'K-Plus', unit: 'dial', clicksPerRotation: 90, clicksPerNumber: 10, micronsPerClick: 22 },
  { slug: '1zpresso-k-pro', brand: '1Zpresso', name: 'K-Pro', unit: 'dial', clicksPerRotation: 90, clicksPerNumber: 10, micronsPerClick: 22 },
  { slug: '1zpresso-zp6', brand: '1Zpresso', name: 'ZP6 Special', unit: 'dial', clicksPerRotation: 90, clicksPerNumber: 10, micronsPerClick: 22, range: [3, 5], source: 'tested' },

  kingrinder('P0', [30, 40], [45, 60], [70, 80]),
  kingrinder('P1', [30, 40], [45, 60], [70, 80]),
  kingrinder('P2', [30, 40], [45, 60], [70, 80]),
  kingrinder('K0', [60, 80], [80, 100], [140, 140]),
  kingrinder('K1', [60, 80], [80, 100], [140, 140]),
  kingrinder('K2', [60, 80], [80, 100], [140, 140]),
  kingrinder('K3', [60, 80], [80, 120], [140, 140]),
  kingrinder('K4', [60, 90], [90, 120], [150, 150]),
  kingrinder('K5', [60, 80], [80, 100], [140, 140]),
  kingrinder('K6', [60, 90], [90, 120], [150, 150]),
  kingrinder('K7', [40, 50], [60, 80], [80, 100]),

  { slug: 'comandante-c40', brand: 'Comandante', name: 'C40', unit: 'clicks', range: [18, 35], source: 'maker' },
  { slug: 'kinu-m47', brand: 'Kinu', name: 'M47', unit: 'rotations', range: [3, 3], source: 'tested' },
  { slug: 'hario-skerton-pro', brand: 'Hario', name: 'Skerton Pro', unit: 'clicks', range: [6, 10], source: 'tested' },
  { slug: 'hario-skerton-plus', brand: 'Hario', name: 'Skerton Plus', unit: 'clicks', range: [7, 9], source: 'maker' },

  { slug: 'baratza-encore', brand: 'Baratza', name: 'Encore', unit: 'dial', range: [12, 18], source: 'tested' },
  { slug: 'baratza-encore-esp', brand: 'Baratza', name: 'Encore ESP', unit: 'dial', range: [24, 28], source: 'tested' },
  { slug: 'baratza-virtuoso-plus', brand: 'Baratza', name: 'Virtuoso+', unit: 'dial', range: [15, 15], source: 'maker' },
  { slug: 'fellow-ode-gen-2', brand: 'Fellow', name: 'Ode Gen 2', unit: 'dial', range: [4, 8], source: 'maker' },
  { slug: 'fellow-opus', brand: 'Fellow', name: 'Opus', unit: 'dial', range: [4, 6], source: 'maker' },
  { slug: 'df64-gen-1', brand: 'Turin', name: 'DF64 Gen 1', unit: 'dial', range: [35, 80], source: 'tested' },
  { slug: 'df64-gen-2', brand: 'Turin', name: 'DF64 Gen 2', unit: 'dial', range: [35, 55], source: 'tested' },
  { slug: 'niche-zero', brand: 'Niche', name: 'Zero', unit: 'dial', range: [35, 50], source: 'tested' },
  { slug: 'wilfa-uniform', brand: 'Wilfa', name: 'Uniform', unit: 'dial', range: [14, 28], source: 'maker' },
  { slug: 'wilfa-balance', brand: 'Wilfa', name: 'Balance', unit: 'dial', range: [12, 22], source: 'maker' },
  { slug: 'eureka-mignon-filtro', brand: 'Eureka', name: 'Mignon Filtro', unit: 'dial', range: [7, 9.5], source: 'tested' },
  { slug: 'latina-600n', brand: 'Latina / Feima', name: '600N', unit: 'dial' },
  { slug: 'mahlkonig-ek43', brand: 'Mahlkönig', name: 'EK43', unit: 'dial' },
];

const BY_SLUG = new Map(GRINDER_CATALOG.map((entry) => [entry.slug, entry]));

export function catalogGrinder(slug: string): CatalogGrinder | undefined {
  return BY_SLUG.get(slug);
}

/** Matches every word of the query against the brand and model name. */
export function searchCatalog(query: string): CatalogGrinder[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return GRINDER_CATALOG.filter((entry) => {
    const text = `${entry.brand} ${entry.name}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function draftFromCatalog(entry: CatalogGrinder): GrinderDraft {
  return {
    name: entry.name,
    brand: entry.brand,
    model: entry.slug,
    clicksPerRotation: entry.clicksPerRotation ?? 0,
    settingUnit: entry.unit,
    clicksPerNumber: entry.clicksPerNumber ?? null,
    micronsPerClick: entry.micronsPerClick ?? 0,
    macroStepsPerRotation: entry.macroSteps ?? null,
    referenceMin: entry.range?.[0] ?? null,
    referenceMax: entry.range?.[1] ?? null,
    referenceNote: null,
    referenceSource: entry.source ?? null,
    preferredMin: null,
    preferredMax: null,
    notes: null,
  };
}
