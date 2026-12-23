import { IconButton } from '@/components/common/button';
import { Chip, ChipRow } from '@/components/common/chip';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { GuideLink } from '@/components/common/guide-link';
import { Screen } from '@/components/common/screen';
import { AppText } from '@/components/common/text';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { getDisclaimers } from '@/constants/defaults';
import { Spacing } from '@/constants/theme';
import { useFocusedQuery } from '@/hooks/use-database';
import { useTranslation } from '@/hooks/use-language';
import { listRecipeSummaries } from '@/services/recipes';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type Filter = 'all' | 'favorites' | 'starters';

export default function RecipesScreen() {
  const { lang, t } = useTranslation();
  const disclaimers = getDisclaimers(lang);
  const [filter, setFilter] = useState<Filter>('all');
  const { data, loading, error, reload } = useFocusedQuery(async (db) => listRecipeSummaries(db));
  const recipes = useMemo(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    if (filter === 'favorites') return recipes.filter((recipe) => recipe.isFavorite);
    if (filter === 'starters') return recipes.filter((recipe) => recipe.isStarter);
    return recipes;
  }, [filter, recipes]);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <AppText variant="display">{t.recipes.title}</AppText>
          <AppText variant="small" tone="muted" tabular style={styles.subtitle}>
            {recipes.length === 0
              ? t.recipes.emptySubtitle
              : t.recipes.countSubtitle(recipes.length)}
          </AppText>
        </View>
        <IconButton
          icon="plus"
          label={t.recipes.newRecipe}
          variant="accent"
          onPress={() => router.push('/recipes/new')}
        />
      </View>

      <View style={styles.filters}>
        <ChipRow>
          <Chip
            label={t.recipes.filterAll(recipes.length)}
            selected={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <Chip
            label={t.recipes.filterFavourites}
            icon="star"
            selected={filter === 'favorites'}
            onPress={() => setFilter('favorites')}
          />
          <Chip
            label={t.recipes.filterStarters}
            icon="compass"
            selected={filter === 'starters'}
            onPress={() => setFilter('starters')}
          />
        </ChipRow>
      </View>

      {error && !data ? (
        <View style={styles.stateBox}>
          <ErrorState message={error} onRetry={reload} />
        </View>
      ) : loading && !data ? (
        <LoadingState label={t.recipes.loading} />
      ) : filtered.length > 0 ? (
        <View style={styles.list}>
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onPress={() => router.push(`/recipes/${recipe.id}`)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.stateBox}>
          <EmptyState
            icon="book-open"
            title={filter === 'all' ? t.recipes.emptyAllTitle : t.recipes.emptyFilterTitle}
            description={
              filter === 'favorites'
                ? t.recipes.emptyFavDesc
                : t.recipes.emptyAllDesc
            }
            actionLabel={t.recipes.newRecipe}
            onAction={() => router.push('/recipes/new')}
          />
        </View>
      )}

      <GuideLink
        title={t.recipes.starterGuideTitle}
        description={t.recipes.starterGuideSub}
        accessibilityLabel={t.recipes.starterGuideA11y}
        href="/guide/v60-basics"
      />

      <AppText variant="caption" tone="faint" align="center" style={styles.disclaimer}>
        {disclaimers.starterRecipes}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingTop: Spacing.lg,
  },
  subtitle: { marginTop: Spacing.xs },
  filters: { marginTop: Spacing.xl },
  list: { gap: Spacing.sm, marginTop: Spacing.lg },
  stateBox: { marginTop: Spacing.lg },
  disclaimer: { marginTop: Spacing.lg },
  flex: { flex: 1 },
});
