import { StyleSheet, View } from 'react-native';
import { localizeStepLabel } from '@/constants/defaults';
import { Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-language';
import type { LabelTone } from '@/hooks/use-label';
import { useTheme } from '@/hooks/use-theme';
import { stageCue } from '@/services/brewing/timeline';
import type { TimelineStage } from '@/types';
import { formatDuration, formatTemperature, formatWeight } from '@/utils/formatting';
import { AppText } from '../common/text';

interface StageListProps {
  stages: TimelineStage[];
  label: LabelTone;
  /** The brew's own temperature; stages that differ from it say so. */
  waterTempC: number;
}

/** Pour schedule: when each stage starts and what the scale should read after it. */
export function StageList({ stages, label, waterTempC }: StageListProps) {
  const theme = useTheme();
  const { lang, t } = useTranslation();

  const detail = (stage: TimelineStage, index: number) => {
    const cue = stageCue(stages, index, waterTempC);
    return [
      t.stageList.added(
        stage.addedWaterG > 0 ? formatWeight(stage.addedWaterG, true) : null,
        formatDuration(stage.durationS)
      ),
      cue.valve && (cue.valve === 'open' ? t.stageList.valveOpen : t.stageList.valveClosed),
      cue.waterTempC != null && formatTemperature(cue.waterTempC),
    ]
      .filter(Boolean)
      .join(' · ');
  };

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
              {detail(stage, index)}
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
