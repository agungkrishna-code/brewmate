/**
 * Label colours: each recipe and coffee wears one, like the label on a bag.
 *
 * The database stores only the index into `LABEL_COLORS`, so the order is part
 * of the data: append new colours, never reorder or remove existing ones.
 * Kept free of React Native imports so the contrast tests can run in Node.
 */

export type LabelColorKey =
  | 'cherry'
  | 'apricot'
  | 'teal'
  | 'plum'
  | 'lemon'
  | 'blueberry'
  | 'guava'
  | 'leaf';

export interface LabelColor {
  key: LabelColorKey;
  bg: string;
  text: string;
  /** Secondary text, tinted from the label rather than grey. */
  muted: string;
  /** Pour profile and other tone-on-tone marks (3:1 or better on `bg`). */
  profile: string;
  /** Hairlines and quiet fills on top of `bg`. */
  line: string;
  /** Whether light system bar icons are needed on top of `bg`. */
  isDark: boolean;
}

export const LABEL_COLORS: readonly LabelColor[] = [
  { key: 'cherry', bg: '#BE2D45', text: '#FFFFFF', muted: '#FCE3E6', profile: '#F9B4BE', line: 'rgba(255, 255, 255, 0.22)', isDark: true },
  { key: 'apricot', bg: '#F2A93B', text: '#2B1A00', muted: '#472C00', profile: '#8A4B00', line: 'rgba(43, 26, 0, 0.18)', isDark: false },
  { key: 'teal', bg: '#1C6A66', text: '#FFFFFF', muted: '#D5ECE9', profile: '#86CDC6', line: 'rgba(255, 255, 255, 0.22)', isDark: true },
  { key: 'plum', bg: '#6B2F5C', text: '#FFFFFF', muted: '#EFD9EA', profile: '#D69BC6', line: 'rgba(255, 255, 255, 0.22)', isDark: true },
  { key: 'lemon', bg: '#E9D24A', text: '#2A2400', muted: '#453C00', profile: '#7D6A00', line: 'rgba(42, 36, 0, 0.18)', isDark: false },
  { key: 'blueberry', bg: '#2F4B9B', text: '#FFFFFF', muted: '#DBE3F8', profile: '#9DB3EA', line: 'rgba(255, 255, 255, 0.22)', isDark: true },
  { key: 'guava', bg: '#F08A7E', text: '#38100B', muted: '#54190F', profile: '#8F2F22', line: 'rgba(56, 16, 11, 0.18)', isDark: false },
  { key: 'leaf', bg: '#8DB255', text: '#17230A', muted: '#26380F', profile: '#3F5E16', line: 'rgba(23, 35, 10, 0.18)', isDark: false },
];

/** Resolves a stored index, or null when nothing (valid) is stored. */
export function labelColorAt(index: number | null | undefined): LabelColor | null {
  if (index == null || !Number.isInteger(index)) return null;
  return LABEL_COLORS[index] ?? null;
}

/** Stable colour for things without a stored one (grinders, guide articles). */
export function labelColorForId(id: string): LabelColor {
  // FNV-1a. The high bits are used because the low ones barely differ between
  // ids that end alike, which gave both built-in grinders the same colour.
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i += 1) {
    hash = Math.imul(hash ^ id.charCodeAt(i), 0x01000193) >>> 0;
  }
  return LABEL_COLORS[(hash >>> 16) % LABEL_COLORS.length];
}

/** The least used colour, taking the earliest one on a tie. */
export function nextLabelColor(used: readonly (number | null)[]): number {
  const counts = LABEL_COLORS.map(() => 0);
  for (const index of used) {
    if (index != null && counts[index] != null) counts[index] += 1;
  }
  return counts.indexOf(Math.min(...counts));
}
