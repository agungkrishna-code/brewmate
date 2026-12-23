import { StyleSheet, View } from 'react-native';
import type { LabelTone } from '@/hooks/use-label';
import { formatDuration, formatWeight } from '@/utils/formatting';
import { AppText } from '../common/text';

interface ProfileAxisProps {
  label: LabelTone;
  totalWaterG: number;
  durationS: number;
}

/** Reads a pour profile out: where it starts, the water it ends on, and when. */
export function ProfileAxis({ label, totalWaterG, durationS }: ProfileAxisProps) {
  return (
    <View style={styles.row}>
      <AppText variant="caption" tabular color={label.muted}>
        0:00
      </AppText>
      <AppText variant="caption" tabular color={label.muted}>
        {formatWeight(totalWaterG, true)} · {formatDuration(durationS)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
});
