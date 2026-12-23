import type { BrewSessionDetail } from '@/types';
import { StyleSheet, View } from 'react-native';
import { Radius, Spacing } from '@/constants/theme';
import { useLabel } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, formatDuration, formatRatio, formatRating, formatWeight } from '@/utils/formatting';
import { AppIcon } from '../common/icon';
import { LabelTile } from '../common/label-card';
import { PressableScale } from '../common/pressable-scale';
import { AppText } from '../common/text';

interface SessionCardProps {
  session: BrewSessionDetail;
  onPress: () => void;
}

export function SessionCard({ session, onPress }: SessionCardProps) {
  const theme = useTheme();
  const label = useLabel(session.labelColor);
  const { lang, t } = useTranslation();
  const title = session.beanNameSnapshot ?? session.recipeNameSnapshot ?? t.journal.defaultSessionTitle;

  const details = [
    formatWeight(session.coffeeDoseG, true),
    formatRatio(session.ratio),
    formatDuration(session.totalTimeS),
    session.grindSetting != null ? `${t.common.grind} ${session.grindSetting}` : null,
  ].filter(Boolean);

  return (
    <PressableScale
      accessibilityLabel={t.journal.cardA11y(title, formatDate(session.brewedAt, lang))}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.surface }]}>
      <LabelTile label={label} size={56}>
        {session.averageRating != null ? (
          <>
            <AppText variant="metric" color={label.text}>
              {formatRating(session.averageRating)}
            </AppText>
            <AppIcon name="star" size={12} color={label.text} filled />
          </>
        ) : (
          <AppIcon name="coffee" size={22} color={label.text} />
        )}
      </LabelTile>
      <View style={styles.body}>
        <AppText variant="h3" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>
          {formatDate(session.brewedAt, lang)}
          {session.recipeNameSnapshot && session.recipeNameSnapshot !== title
            ? ` · ${session.recipeNameSnapshot}`
            : ''}
        </AppText>
        <AppText variant="metricSmall">{details.join(' · ')}</AppText>
        {session.notes || session.grinderNameSnapshot ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {[session.grinderNameSnapshot, session.notes].filter(Boolean).join(' · ')}
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.lg,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  body: { flex: 1, gap: 2 },
});
