import type { BrewRecipeSummary } from '@/types';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { localizeStarterRecipe } from '@/constants/defaults';
import { Radius, Spacing } from '@/constants/theme';
import { useLabel } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { buildTimeline } from '@/services/brewing/timeline';
import { formatDuration, formatRatio, formatWeight } from '@/utils/formatting';
import { PourProfile } from '../brewing/pour-profile';
import { AppIcon } from '../common/icon';
import { PressableScale } from '../common/pressable-scale';
import { AppText } from '../common/text';

interface RecipeCardProps {
  recipe: BrewRecipeSummary;
  onPress: () => void;
  /** Narrow card for the horizontal list on the dashboard. */
  compact?: boolean;
}

export function RecipeCard({ recipe: rawRecipe, onPress, compact }: RecipeCardProps) {
  const { lang, t } = useTranslation();
  const recipe = localizeStarterRecipe(rawRecipe, lang);
  const label = useLabel(recipe.labelColor);
  const timeline = useMemo(() => buildTimeline(recipe.steps), [recipe.steps]);
  const amounts = `${formatWeight(recipe.coffeeDoseG, true)} · ${formatRatio(recipe.ratio)}`;
  const outcome = `${formatWeight(recipe.totalWaterG, true)} · ${formatDuration(recipe.targetTimeS)}`;
  const credit = recipe.author ?? (recipe.isStarter ? t.recipes.starterBadge : null);
  const star = recipe.isFavorite ? (
    <AppIcon name="star" size={16} color={label.text} filled />
  ) : null;

  if (compact) {
    return (
      <PressableScale
        accessibilityLabel={t.recipes.cardA11y(recipe.name)}
        onPress={onPress}
        style={[styles.compact, { backgroundColor: label.bg }]}>
        <PourProfile stages={timeline} label={label} height={56} />
        <AppText variant="h3" color={label.text} numberOfLines={2} style={styles.compactTitle}>
          {recipe.name}
        </AppText>
        <AppText variant="caption" color={label.muted} tabular>
          {amounts}
        </AppText>
        <AppText variant="caption" color={label.muted} tabular>
          {outcome}
        </AppText>
      </PressableScale>
    );
  }

  return (
    <PressableScale
      accessibilityLabel={t.recipes.cardA11y(recipe.name)}
      onPress={onPress}
      style={[styles.card, { backgroundColor: label.bg }]}>
      <View style={styles.titleRow}>
        <AppText variant="h2" color={label.text} numberOfLines={2} style={styles.flex}>
          {recipe.name}
        </AppText>
        {star}
      </View>
      {recipe.description ? (
        <AppText variant="small" color={label.muted} numberOfLines={2}>
          {recipe.description}
        </AppText>
      ) : null}
      <View style={styles.bottomRow}>
        <View style={styles.flex}>
          <AppText variant="metricSmall" color={label.text}>
            {amounts}
          </AppText>
          <AppText variant="metricSmall" color={label.text}>
            {outcome}
          </AppText>
          {credit ? (
            <AppText variant="caption" color={label.muted} numberOfLines={1}>
              {credit}
            </AppText>
          ) : null}
        </View>
        <PourProfile stages={timeline} label={label} height={64} style={styles.profile} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.lg,
    marginTop: Spacing.sm,
  },
  profile: { width: '46%' },
  compact: { width: 176, borderRadius: Radius.lg, padding: Spacing.lg },
  compactTitle: { marginTop: Spacing.md, marginBottom: Spacing.xs },
  flex: { flex: 1 },
});
