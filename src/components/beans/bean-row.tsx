import type { CoffeeBeanWithStats } from '@/types';
import { StyleSheet, View } from 'react-native';
import { localizeProcessMethod, localizeRoastLevel } from '@/constants/defaults';
import { Radius, Spacing } from '@/constants/theme';
import { useLabel } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { formatDateShort, formatRating, formatRoastDate } from '@/utils/formatting';
import { AppIcon } from '../common/icon';
import { LabelTile } from '../common/label-card';
import { PressableScale } from '../common/pressable-scale';
import { AppText } from '../common/text';

interface BeanRowProps {
  bean: CoffeeBeanWithStats;
  onPress: () => void;
}

export function BeanRow({ bean, onPress }: BeanRowProps) {
  const theme = useTheme();
  const label = useLabel(bean.labelColor);
  const { lang, t } = useTranslation();
  const origin = bean.origin || [bean.region, bean.country].filter(Boolean).join(', ');
  const brewMeta =
    bean.sessionCount === 0
      ? t.beans.notBrewedYet
      : t.beans.brewMeta(bean.sessionCount, formatDateShort(bean.lastBrewedAt, lang));
  const roastMeta = bean.roastDate
    ? t.beans.roastedPrefix(formatRoastDate(bean.roastDate, lang))
    : null;

  return (
    <PressableScale
      accessibilityLabel={t.beans.rowA11y(bean.name)}
      onPress={onPress}
      style={[styles.row, { backgroundColor: theme.surface }]}>
      <LabelTile label={label} size={56}>
        <AppText variant="h1" color={label.text}>
          {bean.name.trim().charAt(0).toUpperCase() || '?'}
        </AppText>
      </LabelTile>

      <View style={styles.body}>
        <AppText variant="h3" numberOfLines={1}>
          {bean.name}
        </AppText>
        <AppText variant="caption" tone="muted" numberOfLines={2}>
          {[
            origin,
            localizeProcessMethod(bean.process, lang),
            localizeRoastLevel(bean.roastLevel, lang),
          ]
            .filter(Boolean)
            .join(' · ') || t.beans.coffeeBagFallback}
        </AppText>
        <AppText variant="caption" tone="faint" tabular numberOfLines={2}>
          {[brewMeta, roastMeta].filter(Boolean).join(' · ')}
        </AppText>
      </View>

      <View style={styles.trailing}>
        {bean.averageRating != null ? (
          <View style={styles.rating}>
            <AppIcon name="star" size={12} color={theme.accent} filled />
            <AppText variant="metricSmall" tone="muted" tabular>
              {formatRating(bean.averageRating)}
            </AppText>
          </View>
        ) : null}
        <AppIcon name="chevron-right" size={16} color={theme.textFaint} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.md,
  },
  body: { flex: 1, gap: 2 },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
