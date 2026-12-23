import { StyleSheet, View } from 'react-native';
import { localizeStepLabel } from '@/constants/defaults';
import { Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-language';
import type { LabelTone } from '@/hooks/use-label';
import { useTheme } from '@/hooks/use-theme';
import type { TimelineStage } from '@/types';
import { formatDuration, formatWeight } from '@/utils/formatting';
import { AppText } from '../common/text';

interface StageListProps {
  stages: TimelineStage[];
  label: LabelTone;
}

/** Pour schedule: when each stage starts and what the scale should read after it. */
export function StageList({ stages, label }: StageListProps) {
  const theme = useTheme();
  const { lang, t } = useTranslation();

  return (
    <View style={[styles.list, { backgroundColor: theme.surface }]}>
      {stages.map((stage, index) => (
        <View
          key={`${stage.stepOrder}-${stage.label}`}
          style={[
            styles.row,
            index < stages.length - 1 && {
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: theme.border,
            },
          ]}>
          <View style={[styles.time, { backgroundColor: label.bg }]}>
            <AppText variant="metricSmall" color={label.text}>
              {formatDuration(stage.startS)}
            </AppText>
          </View>
          <View style={styles.body}>
            <AppText variant="bodyStrong">
              {localizeStepLabel(stage.label, stage.kind, lang)}
            </AppText>
            <AppText variant="caption" tone="muted" tabular>
              {t.stageList.added(
                stage.addedWaterG > 0 ? formatWeight(stage.addedWaterG, true) : null,
                formatDuration(stage.durationS)
              )}
            </AppText>
          </View>
          <AppText variant="metric">{formatWeight(stage.targetWaterG, true)}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderRadius: Radius.md, paddingHorizontal: Spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  time: {
    minWidth: 52,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  body: { flex: 1, gap: 2 },
});
