import type { GrinderProfile, GrindSettingDetail } from '@/types';
import { StyleSheet, View } from 'react-native';
import { labelColorForId } from '@/constants/label-colors';
import { Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import {
  formatSetting,
  grinderSpecs,
  preferredRangeLabel,
  referenceRangeLabel,
  settingDetail,
} from '@/utils/grinder';
import { AppIcon } from '../common/icon';
import { LabelTile } from '../common/label-card';
import { PressableScale } from '../common/pressable-scale';
import { Badge, Divider } from '../common/section';
import { AppText } from '../common/text';

interface GrinderCardProps {
  grinder: GrinderProfile;
  lastSetting?: GrindSettingDetail | null;
  onPress: () => void;
}

export function GrinderCard({ grinder, lastSetting, onPress }: GrinderCardProps) {
  const theme = useTheme();
  const label = labelColorForId(grinder.id);
  const { lang, t } = useTranslation();
  const reference = referenceRangeLabel(grinder, lang);
  const preferred = preferredRangeLabel(grinder, lang);
  const specs = grinderSpecs(grinder, lang);
  const lastDetail = lastSetting ? settingDetail(grinder, lastSetting.settingValue, lang) : '';

  return (
    <PressableScale
      accessibilityLabel={t.grinder.cardA11y(grinder.name)}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.surface }]}>
      <View style={styles.header}>
        <LabelTile label={label}>
          <AppIcon name="disc" size={24} color={label.text} />
        </LabelTile>
        <View style={styles.flex}>
          <AppText variant="h2">{grinder.name}</AppText>
          <AppText variant="caption" tone="muted">
            {grinder.brand}
          </AppText>
        </View>
        <AppIcon name="chevron-right" size={18} color={theme.textMuted} />
      </View>

      {specs ? (
        <AppText variant="caption" tone="muted" tabular>
          {specs}
        </AppText>
      ) : null}

      <Divider style={styles.divider} />

      {reference ? (
        <View style={styles.row}>
          <AppText variant="caption" tone="muted" style={styles.flex}>
            {t.grinder.publishedRefLabel}
          </AppText>
          <AppText variant="caption" tabular style={styles.value}>
            {reference}
          </AppText>
        </View>
      ) : null}
      <View style={styles.row}>
        <AppText variant="caption" tone="muted" style={styles.flex}>
          {t.grinder.workingRangeLabel}
        </AppText>
        <AppText variant="caption" tabular tone={preferred ? 'default' : 'faint'} style={styles.value}>
          {preferred ?? t.common.notSet}
        </AppText>
      </View>

      {lastSetting ? (
        <View
          style={[
            styles.lastSetting,
            { backgroundColor: theme.surfaceSunken },
          ]}>
          <View style={styles.flex}>
            <AppText variant="caption" tone="muted">
              {t.grinder.lastSavedLabel}
            </AppText>
            <AppText variant="bodyStrong" tabular>
              {formatSetting(grinder, lastSetting.settingValue, lang)}
            </AppText>
            {lastDetail ? (
              <AppText variant="caption" tone="faint" tabular>
                {lastDetail}
              </AppText>
            ) : null}
          </View>
          {lastSetting.beanName ? <Badge label={lastSetting.beanName} /> : null}
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  divider: { marginVertical: Spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  lastSetting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    marginTop: Spacing.xs,
  },
  value: { flexShrink: 1, textAlign: 'right' },
  flex: { flex: 1 },
});
