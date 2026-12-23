/** Resolves a stored label colour for the current theme. */

import { useMemo } from 'react';
import { labelColorAt, type LabelColor } from '@/constants/label-colors';
import { useTheme } from './use-theme';

export type LabelTone = Omit<LabelColor, 'key'>;

/** Falls back to a neutral label when the recipe or coffee is gone. */
export function useLabel(index: number | null | undefined): LabelTone {
  const theme = useTheme();
  return useMemo(
    () =>
      labelColorAt(index) ?? {
        bg: theme.accentSoft,
        text: theme.text,
        muted: theme.textMuted,
        profile: theme.textMuted,
        line: theme.border,
        isDark: theme.mode === 'dark',
      },
    [index, theme]
  );
}
