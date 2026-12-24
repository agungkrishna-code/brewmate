import type { Language } from '@/i18n';
import type { BrewerId, GrindSize } from '@/types';

export interface Brewer {
  id: BrewerId;
  /** Product names are the same in every language; `other` is translated. */
  name: string;
  /** True for drippers with a valve that can hold the water back. */
  hasValve: boolean;
}

export const BREWERS: readonly Brewer[] = [
  { id: 'v60', name: 'V60', hasValve: false },
  { id: 'origami', name: 'Origami', hasValve: false },
  { id: 'kalita', name: 'Kalita Wave', hasValve: false },
  { id: 'orea', name: 'Orea', hasValve: false },
  { id: 'switch', name: 'Hario Switch', hasValve: true },
  { id: 'chemex', name: 'Chemex', hasValve: false },
  { id: 'other', name: 'Other dripper', hasValve: false },
];

export function brewerName(id: BrewerId | null, lang: Language): string | null {
  if (id === 'other') return lang === 'id' ? 'Dripper lain' : 'Other dripper';
  return BREWERS.find((brewer) => brewer.id === id)?.name ?? null;
}

export function hasValve(id: BrewerId | null): boolean {
  return BREWERS.some((brewer) => brewer.id === id && brewer.hasValve);
}

/** Finest first. */
export const GRIND_SIZES: readonly GrindSize[] = [
  'medium-fine',
  'medium',
  'medium-coarse',
  'coarse',
];

const GRIND_SIZE_NAMES: Record<Language, Record<GrindSize, string>> = {
  en: {
    'medium-fine': 'Medium-fine',
    medium: 'Medium',
    'medium-coarse': 'Medium-coarse',
    coarse: 'Coarse',
  },
  id: {
    'medium-fine': 'Sedang-halus',
    medium: 'Sedang',
    'medium-coarse': 'Sedang-kasar',
    coarse: 'Kasar',
  },
};

const GRIND_SIZE_HINTS: Record<Language, Record<GrindSize, string>> = {
  en: {
    'medium-fine': 'Like table salt',
    medium: 'Like beach sand',
    'medium-coarse': 'Like coarse sand',
    coarse: 'Like coarse sea salt',
  },
  id: {
    'medium-fine': 'Seperti garam meja',
    medium: 'Seperti pasir pantai',
    'medium-coarse': 'Seperti pasir kasar',
    coarse: 'Seperti garam laut kasar',
  },
};

export function grindSizeName(size: GrindSize | null, lang: Language): string | null {
  return size ? GRIND_SIZE_NAMES[lang][size] : null;
}

export function grindSizeHint(size: GrindSize, lang: Language): string {
  return GRIND_SIZE_HINTS[lang][size];
}
