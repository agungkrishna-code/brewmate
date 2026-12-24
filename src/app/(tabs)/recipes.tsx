import { IconButton } from '@/components/common/button';
import { Chip, ChipRow } from '@/components/common/chip';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { GuideLink } from '@/components/common/guide-link';
import { Screen } from '@/components/common/screen';
import { AppText } from '@/components/common/text';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { brewerName } from '@/constants/brewers';
import { getDisclaimers } from '@/constants/defaults';
import { Spacing } from '@/constants/theme';
import { useFocusedQuery } from '@/hooks/use-database';
import { useTranslation } from '@/hooks/use-language';
import { listRecipeSummaries } from '@/services/recipes';
import { filterRecipes, recipeFilters, type RecipeFilter } from '@/utils/recipe-filter';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

export default function RecipesScreen() {
  const { lang, t } = useTranslation();
  const disclaimers = getDisclaimers(lang);
  const [filter, setFilter] = useState<RecipeFilter>('all');
  const { data, loading, error, reload } = useFocusedQuery(async (db) => listRecipeSummaries(db));
  const recipes = useMemo(() => data ?? [], [data]);

  const filters = useMemo(() => recipeFilters(recipes), [recipes]);
  // A dripper's chip goes away with its last recipe; fall back to everything.
  const active = filters.includes(filter) ? filter : 'all';
  const filtered = useMemo(() => filterRecipes(recipes, active), [active, recipes]);

  const filterLabel = (option: RecipeFilter): string => {
    switch (option) {
      case 'all':
        return t.recipes.filterAll(recipes.length);
      case 'favorites':
        return t.recipes.filterFavourites;
      case 'mine':
        return t.recipes.filterMine;
      case 'iced':
        return t.recipes.filterIced;
      default:
        return brewerName(option, lang) ?? option;
    }
  };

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
        <ChipRow scrollable style={styles.filterRow}>
          {filters.map((option) => (
            <Chip
              key={option}
              label={filterLabel(option)}
              icon={
                option === 'favorites' ? 'star' : option === 'iced' ? 'snowflake' : undefined
              }
              selected={active === option}
              onPress={() => setFilter(option)}
            />
          ))}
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
            title={active === 'all' ? t.recipes.emptyAllTitle : t.recipes.emptyFilterTitle}
            description={
              active === 'favorites'
                ? t.recipes.emptyFavDesc
                : active === 'mine'
                  ? t.recipes.emptyMineDesc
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
  // Runs to the screen edges, so chips scroll out of view instead of being cut.
  filters: { marginTop: Spacing.xl, marginHorizontal: -Spacing.lg },
  filterRow: { paddingHorizontal: Spacing.lg },
  list: { gap: Spacing.sm, marginTop: Spacing.lg },
  stateBox: { marginTop: Spacing.lg },
  disclaimer: { marginTop: Spacing.lg },
  flex: { flex: 1 },
});
