import type { TextStyle } from 'react-native';

/**
 * Brewmate design tokens.
 *
 * Neutral ground and ink controls. Colour belongs to content: every recipe and
 * coffee carries its own label colour (`constants/label-colors.ts`), so buttons,
 * tabs and selection stay ink and never compete with it.
 */

export type ThemeMode = 'light' | 'dark';

/** What the user picked in Settings; `system` follows the device. */
export type ThemePreference = ThemeMode | 'system';

export interface AppTheme {
  mode: ThemeMode;
  /** Page background. */
  bg: string;
  /** Slightly recessed section background. */
  bgSubtle: string;
  /** Primary card / grouped list surface. */
  surface: string;
  /** Elevated surface above another surface. */
  surfaceRaised: string;
  /** Inset wells, inputs, recessed tracks. */
  surfaceSunken: string;
  text: string;
  textMuted: string;
  textFaint: string;
  /** Primary action background (high-contrast monochrome ink). */
  primary: string;
  onPrimary: string;
  primarySoft: string;
  /** Ink for active states, links and primary controls. */
  accent: string;
  accentSoft: string;
  onAccent: string;
  border: string;
  borderStrong: string;
  danger: string;
  dangerSoft: string;
  success: string;
  /** Switch knob. Stays light in both themes so a toggle reads as a physical knob. */
  switchThumb: string;
  shadow: string;
  tabBar: string;
  tabInactive: string;
  overlay: string;
}

export const Themes: Record<ThemeMode, AppTheme> = {
  light: {
    mode: 'light',
    bg: '#F1F3F1',
    bgSubtle: '#E9ECE9',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#E9ECE9',
    text: '#16181A',
    textMuted: '#50565A',
    textFaint: '#5E6468',
    primary: '#16181A',
    onPrimary: '#FFFFFF',
    primarySoft: '#DFE4E0',
    accent: '#16181A',
    accentSoft: '#DFE4E0',
    onAccent: '#FFFFFF',
    border: '#DDE1DD',
    borderStrong: '#7C8387',
    danger: '#B3261E',
    dangerSoft: '#F9E3E1',
    success: '#2F6B3F',
    switchThumb: '#FFFFFF',
    shadow: '#16181A',
    tabBar: '#FFFFFF',
    tabInactive: '#50565A',
    overlay: 'rgba(18, 20, 21, 0.52)',
  },
  dark: {
    mode: 'dark',
    bg: '#121415',
    bgSubtle: '#181B1C',
    surface: '#1B1E1F',
    surfaceRaised: '#262A2B',
    surfaceSunken: '#262A2B',
    text: '#F1F3F1',
    textMuted: '#B3B9BB',
    textFaint: '#959C9F',
    primary: '#F1F3F1',
    onPrimary: '#16181A',
    primarySoft: '#2F3435',
    accent: '#F1F3F1',
    accentSoft: '#2F3435',
    onAccent: '#16181A',
    border: '#2C3132',
    borderStrong: '#737B7E',
    danger: '#F2938A',
    dangerSoft: '#3A1F1D',
    success: '#8CC49A',
    switchThumb: '#FFFFFF',
    shadow: '#000000',
    tabBar: '#1B1E1F',
    tabInactive: '#B3B9BB',
    overlay: 'rgba(0, 0, 0, 0.68)',
  },
};

/** Embedded by the expo-font plugin in app.json; the family is the file name. */
export const FontFamily = {
  label: 'ArchivoLabel-Bold',
  sans: 'Archivo-Regular',
  sansMedium: 'Archivo-Medium',
  sansStrong: 'Archivo-SemiBold',
} as const;

export const Typography = {
  display: {
    fontFamily: FontFamily.label,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.5,
  } satisfies TextStyle,
  h1: {
    fontFamily: FontFamily.label,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.4,
  } satisfies TextStyle,
  h2: {
    fontFamily: FontFamily.label,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: -0.2,
  } satisfies TextStyle,
  h3: {
    fontFamily: FontFamily.label,
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.1,
  } satisfies TextStyle,
  body: {
    fontFamily: FontFamily.sans,
    fontSize: 15,
    lineHeight: 22,
  } satisfies TextStyle,
  bodyStrong: {
    fontFamily: FontFamily.sansStrong,
    fontSize: 15,
    lineHeight: 21,
  } satisfies TextStyle,
  small: {
    fontFamily: FontFamily.sans,
    fontSize: 14,
    lineHeight: 20,
  } satisfies TextStyle,
  caption: {
    fontFamily: FontFamily.sans,
    fontSize: 12.5,
    lineHeight: 17,
  } satisfies TextStyle,
  /** Form and table field label. */
  fieldLabel: {
    fontFamily: FontFamily.sansMedium,
    fontSize: 13,
    lineHeight: 18,
  } satisfies TextStyle,
  /** Numeric readouts: tabular so digits align and never jitter. */
  metricHero: {
    fontFamily: FontFamily.label,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
  metric: {
    fontFamily: FontFamily.label,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
  metricSmall: {
    fontFamily: FontFamily.sansStrong,
    fontSize: 14,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
  /** The scale target on the brewing timer, read from an arm's length away. */
  target: {
    fontFamily: FontFamily.label,
    fontSize: 96,
    lineHeight: 104,
    letterSpacing: -3,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
} as const;

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 36,
} as const;

export const Radius = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const TouchTarget = 48;

/** Durations in ms. Motion marks a change of state, never decoration. */
export const Motion = {
  press: 120,
  change: 220,
} as const;
