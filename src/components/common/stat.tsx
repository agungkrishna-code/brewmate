import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AppText } from './text';

export interface MetricItem {
  value: string;
  label: string;
  unit?: string;
}

interface MetricStripProps {
  items: MetricItem[];
  style?: StyleProp<ViewStyle>;
}

/** A few counts on one line, without a box around them. */
export function MetricStrip({ items, style }: MetricStripProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.strip,
        style,
      ]}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <View
            key={`${item.label}-${index}`}
            style={[
              styles.cell,
              !isLast && {
                borderRightWidth: StyleSheet.hairlineWidth,
                borderRightColor: theme.borderStrong,
              },
            ]}>
            <View style={styles.valueRow}>
              <AppText variant="metric">{item.value}</AppText>
              {item.unit ? (
                <AppText variant="caption" tone="faint" tabular>
                  {item.unit}
                </AppText>
              ) : null}
            </View>
            <AppText variant="caption" tone="muted" numberOfLines={2}>
              {item.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  cell: {
    flex: 1,
    gap: 2,
  },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
});
