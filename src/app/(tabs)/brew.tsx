import { LiveProfile } from '@/components/brewing/pour-profile';
import { ProfileAxis } from '@/components/brewing/profile-axis';
import { PlanInputs } from '@/components/brewing/plan-inputs';
import { StageEditor } from '@/components/brewing/stage-editor';
import { Button, IconButton } from '@/components/common/button';
import { ErrorState } from '@/components/common/empty-state';
import { NumberField, SelectField } from '@/components/common/field';
import { AppIcon } from '@/components/common/icon';
import { GuideLink } from '@/components/common/guide-link';
import { LabelCard } from '@/components/common/label-card';
import { Screen } from '@/components/common/screen';
import { SectionHeader } from '@/components/common/section';
import { OptionSheet } from '@/components/common/sheet';
import { AppText } from '@/components/common/text';
import { grindSizeName } from '@/constants/brewers';
import { Spacing } from '@/constants/theme';
import { useBrewDraft } from '@/contexts/brew-draft-context';
import { useDialog } from '@/contexts/dialog-context';
import { useSettings } from '@/contexts/settings-context';
import { useFocusedQuery } from '@/hooks/use-database';
import { useBrewPlan } from '@/hooks/use-brew-plan';
import { useHaptics } from '@/hooks/use-haptics';
import { useLabel } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { buildTimeline } from '@/services/brewing/timeline';
import { listGrinders } from '@/services/grinders';
import {
  formatDuration,
  formatRatio,
  formatWeight,
} from '@/utils/formatting';
import {
  clicksForSetting,
  grinderSpecs,
  referenceRangeLabel,
  referenceStatus,
  settingDetail,
  startingRangeLabel,
  unitLabel,
} from '@/utils/grinder';
import { validateRecipe } from '@/utils/validation';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function BrewScreen() {
  const theme = useTheme();
  const dialog = useDialog();
  const haptics = useHaptics();
  const { lang, t } = useTranslation();
  const plan = useBrewPlan();
  const { beginBrew } = useBrewDraft();
  const { preferences, setLastGrinderId } = useSettings();

  const { data, error, reload } = useFocusedQuery(async (db) => ({
    grinders: await listGrinders(db),
  }));
  const grinders = useMemo(() => data?.grinders ?? [], [data]);

  const [selectedGrinderId, setSelectedGrinderId] = useState<string | null>(null);
  const [grindSetting, setGrindSetting] = useState<number | null>(null);
  const [grinderSheetOpen, setGrinderSheetOpen] = useState(false);

  // Looked up in the list, so a grinder deleted meanwhile is never brewed with.
  const grinder =
    grinders.find((item) => item.id === selectedGrinderId) ??
    grinders.find((item) => item.id === preferences.lastGrinderId) ??
    grinders[0] ??
    null;
  const grinderId = grinder?.id ?? null;
  const noGrinders = data != null && grinders.length === 0;
  const label = useLabel(0);
  const pourCount = plan.pours.length;
  const rangeState = grinder ? referenceStatus(grinder, grindSetting) : 'none';
  const rangeStatusText =
    rangeState === 'inside'
      ? t.brew.withinRange
      : rangeState === 'below'
        ? t.brew.finerThanRange
        : rangeState === 'above'
          ? t.brew.coarserThanRange
          : null;
  const publishedRef = grinder ? referenceRangeLabel(grinder, lang) : null;
  const startingAt = grinder ? startingRangeLabel(grinder, plan.grindSize, lang) : null;
  const clicks = grinder ? clicksForSetting(grinder, grindSetting) : null;

  const start = () => {
    // Number fields commit what was typed before the blur clamps it, so the plan
    // has to be checked here: typing "1:400" and tapping Start used to log a
    // brew with an impossible water target.
    const blocking = Object.values(
      validateRecipe(
        {
          name: t.brew.calculatorBrewName,
          coffeeDoseG: plan.doseG,
          ratio: plan.ratio,
          waterTempC: plan.tempC,
          bloomMultiplier: plan.bloomMultiplier,
          bloomDurationS: plan.bloomDurationS,
          steps: plan.steps,
          totalWaterG: plan.totalWaterG,
        },
        lang
      )
    ).find(Boolean);
    if (blocking) {
      haptics.warning();
      dialog.notify({ title: t.brew.checkPlanTitle, message: blocking, tone: 'info' });
      return;
    }
    if (grinderId) {
      setLastGrinderId(grinderId).catch(() => undefined);
    }
    beginBrew({
      recipeId: null,
      recipeName: t.brew.calculatorBrewName,
      coffeeDoseG: plan.doseG,
      ratio: plan.ratio,
      waterTempC: plan.tempC,
      bloomMultiplier: plan.bloomMultiplier,
      bloomDurationS: plan.bloomDurationS,
      steps: plan.steps,
      grinderProfileId: grinderId,
      grindSetting,
      coffeeBeanId: null,
      notes: '',
      labelColor: null,
      brewer: plan.brewer,
      grindSize: plan.grindSize,
      iceG: plan.iceG,
      source: 'calculator',
    });
    router.push('/brewing/timer');
  };

  const saveAsRecipe = () => {
    const prefill = {
      name: '',
      description: '',
      coffeeDoseG: plan.doseG,
      ratio: plan.ratio,
      waterTempC: plan.tempC,
      bloomMultiplier: plan.bloomMultiplier,
      bloomDurationS: plan.bloomDurationS,
      grinderProfileId: grinderId,
      grindSetting,
      notes: '',
      brewer: plan.brewer,
      grindSize: plan.grindSize,
      iceG: plan.iceG,
      steps: plan.steps,
    };
    router.push(`/recipes/new?prefill=${encodeURIComponent(JSON.stringify(prefill))}`);
  };

  return (
    <Screen
      footer={
        <View
          style={[
            styles.footer,
            { backgroundColor: theme.bg, borderTopColor: theme.border },
          ]}>
          <View style={styles.footerText}>
            <AppText variant="caption" tone="faint">
              {t.brew.totalTime}
            </AppText>
            <AppText variant="metric">{formatDuration(plan.totalTimeS)}</AppText>
          </View>
          <Button
            label={t.brew.startBrewing}
            icon="play"
            variant="accent"
            size="lg"
            onPress={start}
            style={styles.footerButton}
          />
        </View>
      }>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <AppText variant="display">{t.brew.title}</AppText>
          <AppText variant="small" tone="muted" style={styles.subtitle}>
            {t.brew.subtitle}
          </AppText>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="reset"
            label={t.brew.resetA11y}
            onPress={() => {
              plan.reset();
              setGrindSetting(null);
            }}
            haptic="heavy"
          />
          <IconButton
            icon="book"
            label={t.brew.saveRecipeA11y}
            onPress={saveAsRecipe}
          />
        </View>
      </View>

      <LabelCard label={label} style={styles.summary}>
        <AppText variant="metricHero" color={label.text}>
          {formatWeight(plan.totalWaterG, true)}
        </AppText>
        <AppText variant="small" color={label.muted} tabular>
          {t.brew.summaryLine(
            formatWeight(plan.doseG, true),
            formatRatio(plan.ratio),
            formatWeight(plan.bloomWaterG, true),
            pourCount
          )}
        </AppText>
        <LiveProfile
          stages={buildTimeline(plan.steps)}
          label={label}
          height={104}
          style={styles.profile}
        />
        <ProfileAxis label={label} totalWaterG={plan.totalWaterG} durationS={plan.totalTimeS} />
      </LabelCard>

      {error ? (
        <View style={styles.section}>
          <ErrorState message={error} onRetry={reload} />
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title={t.brew.coffeeAndWater} subtitle={t.brew.coffeeAndWaterSub} />
        <PlanInputs plan={plan} />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title={t.brew.bloomAndPours}
          subtitle={t.brew.bloomAndPoursSub}
        />
        <StageEditor plan={plan} />
      </View>

      <View style={styles.section}>
        <SectionHeader title={t.brew.grinderSection} subtitle={t.brew.grinderSectionSub} />
        <SelectField
          label={t.brew.grinderModel}
          value={grinder?.name ?? (noGrinders ? t.brew.addGrinder : t.brew.chooseGrinder)}
          icon="disc"
          hint={grinder ? undefined : t.brew.pickGrinderHint}
          onPress={() => (noGrinders ? router.push('/grinders/new') : setGrinderSheetOpen(true))}
        />
        {grinder ? (
          <>
            <View style={styles.grinderSpacer} />
            <NumberField
              label={t.brew.grindSetting}
              value={grindSetting}
              onChange={setGrindSetting}
              suffix={unitLabel(grinder, grindSetting, lang)}
              step={0.5}
              decimals={2}
              stepper
              allowEmpty
              placeholder={t.brew.grindPlaceholder}
              hint={
                [
                  grindSetting != null ? settingDetail(grinder, grindSetting, lang) : null,
                  startingAt
                    ? t.brew.startingHint(grindSizeName(plan.grindSize, lang) ?? '', startingAt)
                    : publishedRef
                      ? t.brew.publishedReference(publishedRef)
                      : t.brew.noPublishedReference,
                ]
                  .filter(Boolean)
                  .join(' · ')
              }
            />
            {grindSetting != null ? (
              <View style={styles.grindMetaRow}>
                <AppText variant="caption" tone="muted" tabular style={styles.flex}>
                  {[
                    clicks != null ? t.brew.clicksOnGrinder(clicks, grinder.name) : null,
                    rangeStatusText,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.brew.clearGrindA11y}
                  hitSlop={8}
                  onPress={() => setGrindSetting(null)}
                  onPressIn={() => haptics.fire('light')}
                  style={({ pressed }) => [styles.clearButton, { opacity: pressed ? 0.6 : 1 }]}>
                  <AppIcon name="x-circle" size={14} color={theme.accent} />
                  <AppText variant="caption" tone="accent">
                    {t.common.clear}
                  </AppText>
                </Pressable>
              </View>
            ) : null}
          </>
        ) : null}
      </View>

      <GuideLink
        title={t.brew.guideTitle}
        description={t.brew.guideSubtitle}
        accessibilityLabel={t.brew.guideA11y}
        href="/guide/water-and-ratio"
      />

      <OptionSheet
        visible={grinderSheetOpen}
        onClose={() => setGrinderSheetOpen(false)}
        title={t.brew.grinderModel}
        subtitle={t.brew.grinderSheetSub}
        options={grinders.map((item) => ({
          label: item.name,
          value: item.id,
          detail: [item.brand, grinderSpecs(item, lang)].filter(Boolean).join(' · '),
        }))}
        selected={grinderId}
        onSelect={(value) => {
          setSelectedGrinderId(value);
          setGrindSetting(null);
          setLastGrinderId(value).catch(() => undefined);
        }}
      />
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  subtitle: { marginTop: Spacing.xs },
  summary: { marginTop: Spacing.xl },
  profile: { marginTop: Spacing.lg },
  section: { marginTop: Spacing.xxxl },
  grinderSpacer: { height: Spacing.md },
  grindMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 32,
    paddingHorizontal: Spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerText: { gap: 1 },
  footerButton: { flex: 1 },
  flex: { flex: 1 },
});
