import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Spacing } from '@/constants/theme';
import type { LabelTone } from '@/hooks/use-label';
import { useTheme } from '@/hooks/use-theme';
import { AppText } from '../common/text';

export interface Fact {
  label: string;
  value: string;
  unit?: string;
}

interface FactsProps {
  items: Fact[];
  /** Set when the facts sit on a label-coloured surface. */
  label?: LabelTone;
  style?: StyleProp<ViewStyle>;
}

export function Facts({ items, label, style }: FactsProps) {
  const theme = useTheme();
  const valueColor = label?.text ?? theme.text;
  const labelColor = label?.muted ?? theme.textMuted;
  const ruleColor = label?.line ?? theme.border;

  return (
    <View style={[styles.row, style]}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <View
            key={`${item.label}-${index}`}
            style={[
              styles.fact,
              !isLast && {
                borderRightWidth: StyleSheet.hairlineWidth,
                borderRightColor: ruleColor,
                paddingRight: Spacing.sm,
              },
            ]}>
            <View style={styles.valueRow}>
              <AppText variant="metric" color={valueColor}>
                {item.value}
              </AppText>
              {item.unit ? (
                <AppText variant="caption" color={labelColor} tabular>
                  {item.unit}
                </AppText>
              ) : null}
            </View>
            <AppText variant="caption" color={labelColor} numberOfLines={1}>
              {item.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.md },
  fact: { flex: 1, gap: 2 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
});
