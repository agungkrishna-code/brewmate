import { BeanRow } from '@/components/beans/bean-row';
import { LiveProfile } from '@/components/brewing/pour-profile';
import { ProfileAxis } from '@/components/brewing/profile-axis';
import { Button, IconButton } from '@/components/common/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { GuideLink } from '@/components/common/guide-link';
import { AppIcon } from '@/components/common/icon';
import { LabelCard } from '@/components/common/label-card';
import { PressableScale } from '@/components/common/pressable-scale';
import { Screen } from '@/components/common/screen';
import { SectionHeader } from '@/components/common/section';
import { MetricStrip } from '@/components/common/stat';
import { AppText } from '@/components/common/text';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { Spacing } from '@/constants/theme';
import { useBrewDraft } from '@/contexts/brew-draft-context';
import { useFocusedQuery } from '@/hooks/use-database';
import { useLabel } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { listBeans, recentBeans } from '@/services/beans';
import {
  brewDraftFromRecipe,
  buildTimeline,
  defaultBrewDraft,
  timelineDuration,
  totalWaterOfSteps,
} from '@/services/brewing/timeline';
import { getBrewStats } from '@/services/journal';
import { getLastUsedRecipe, listFavoriteRecipes, countFavoriteRecipes } from '@/services/recipes';
import { formatRatio, formatRating, formatTemperature, formatWeight, greeting } from '@/utils/formatting';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function HomeScreen() {
  const { lang, t } = useTranslation();
  const { beginBrew } = useBrewDraft();

  const { data, loading, error, reload } = useFocusedQuery(async (db) => {
    const [favorites, favouriteCount, beans, allBeans, stats, lastRecipe] = await Promise.all([
      listFavoriteRecipes(db, 4),
      countFavoriteRecipes(db),
      recentBeans(db, 3),
      listBeans(db),
      getBrewStats(db),
      getLastUsedRecipe(db),
    ]);
    return {
      favorites,
      favouriteCount,
      beans,
      hasCoffees: allBeans.length > 0,
      stats,
      lastRecipe,
    };
  });

  const greetingText = useMemo(() => greeting(new Date(), lang), [lang]);
  const stats = data?.stats;
  const lastRecipe = data?.lastRecipe ?? null;
  const draft = useMemo(
    () => (lastRecipe ? brewDraftFromRecipe(lastRecipe) : defaultBrewDraft()),
    [lastRecipe]
  );
  const timeline = useMemo(() => buildTimeline(draft.steps), [draft]);
  const label = useLabel(draft.labelColor ?? 0);

  const startBrew = () => {
    beginBrew(draft);
    router.push('/brewing/timer');
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <AppText variant="display" style={styles.flex}>
          {greetingText}
        </AppText>
        <IconButton
          icon="settings"
          label={t.home.settingsLabel}
          onPress={() => router.push('/settings')}
        />
      </View>

      {/* Held back until the first query resolves: starting earlier would brew
          the default plan instead of the last used recipe. */}
      {loading && !data ? null : (
        <LabelCard label={label} style={styles.hero}>
          <AppText variant="h1" color={label.text}>
            {lastRecipe?.name ?? t.home.defaultHeroTitle}
          </AppText>
          <AppText variant="small" color={label.muted}>
            {lastRecipe ? t.home.lastUsedRecipe : t.home.readyToBrew}
          </AppText>
          <LiveProfile stages={timeline} label={label} height={112} style={styles.heroProfile} />
          <ProfileAxis
            label={label}
            totalWaterG={totalWaterOfSteps(draft.steps)}
            durationS={timelineDuration(timeline)}
          />
          <AppText variant="bodyStrong" color={label.text} tabular style={styles.heroFacts}>
            {[
              t.home.heroFacts(formatWeight(draft.coffeeDoseG, true)),
              formatRatio(draft.ratio),
              formatTemperature(draft.waterTempC),
            ].join(' · ')}
          </AppText>
          <Button
            label={t.home.startBrewing}
            icon="play"
            variant="onLabel"
            labelTone={label}
            size="lg"
            fullWidth
            onPress={startBrew}
          />
          <PressableScale
            accessibilityLabel={t.home.adjustPlanA11y}
            onPress={() => router.push('/brew')}
            style={styles.heroLink}>
            <AppText variant="small" color={label.text}>
              {t.home.adjustPlan}
            </AppText>
            <AppIcon name="arrow-right" size={16} color={label.text} />
          </PressableScale>
        </LabelCard>
      )}

      {error && !data ? (
        <View style={styles.section}>
          <ErrorState message={error} onRetry={reload} />
        </View>
      ) : loading && !data ? (
        <LoadingState label={t.home.loadingBar} />
      ) : (
        <>
          {stats && stats.sessionCount > 0 ? (
          <MetricStrip
            style={styles.statsStrip}
            items={[
              { value: String(stats?.sessionCount ?? 0), label: t.home.brewsLogged },
              { value: String(data?.favouriteCount ?? 0), label: t.home.favourites },
              {
                value: stats?.averageRating != null ? formatRating(stats.averageRating) : '–',
                label: t.home.averageCup,
              },
            ]}
          />
          ) : null}

          <View style={styles.section}>
            <SectionHeader
              title={t.home.pinnedRecipes}
              subtitle={t.home.pinnedSubtitle}
              actionLabel={t.home.allRecipes}
              onAction={() => router.push('/recipes')}
            />
            {data && data.favorites.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}>
                {data.favorites.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    compact
                    onPress={() => router.push(`/recipes/${recipe.id}`)}
                  />
                ))}
              </ScrollView>
            ) : (
              <EmptyState
                compact
                icon="star"
                title={t.home.noPinnedTitle}
                description={t.home.noPinnedDesc}
                actionLabel={t.home.browse}
                onAction={() => router.push('/recipes')}
              />
            )}
          </View>

          <View style={styles.section}>
            <SectionHeader
              title={t.home.recentCoffees}
              subtitle={t.home.recentSubtitle}
              actionLabel={t.home.allCoffees}
              onAction={() => router.push('/beans')}
            />
            {data && data.beans.length > 0 ? (
              <View style={styles.list}>
                {data.beans.map((bean) => (
                  <BeanRow
                    key={bean.id}
                    bean={bean}
                    onPress={() => router.push(`/beans/${bean.id}`)}
                  />
                ))}
              </View>
            ) : data?.hasCoffees ? (
              <EmptyState
                compact
                icon="coffee"
                title={t.home.noneBrewedTitle}
                description={t.home.noneBrewedDesc}
                actionLabel={t.home.startBrewing}
                onAction={() => router.push('/brew')}
              />
            ) : (
              <EmptyState
                compact
                icon="coffee"
                title={t.home.noCoffeesTitle}
                description={t.home.noCoffeesDesc}
                actionLabel={t.home.addBag}
                onAction={() => router.push('/beans/new')}
              />
            )}
          </View>
        </>
      )}

      <GuideLink
        title={t.home.brewGuideTitle}
        description={t.home.brewGuideSubtitle}
        accessibilityLabel={t.home.brewGuideA11y}
        href="/guide"
      />

      <AppText variant="caption" tone="faint" align="center" style={styles.footerNote}>
        {t.home.footerNote}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.lg,
  },
  hero: { marginTop: Spacing.xl },
  heroProfile: { marginTop: Spacing.xl },
  heroFacts: { marginTop: Spacing.lg, marginBottom: Spacing.lg },
  heroLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    marginTop: Spacing.xs,
    marginBottom: -Spacing.md,
  },
  statsStrip: { marginTop: Spacing.xxl, paddingHorizontal: Spacing.xs },
  section: { marginTop: Spacing.xxxl },
  horizontalList: { gap: Spacing.md, paddingRight: Spacing.lg },
  list: { gap: Spacing.sm },
  footerNote: { marginTop: Spacing.xl },
  flex: { flex: 1 },
});
