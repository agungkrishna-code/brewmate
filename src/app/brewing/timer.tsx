import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useBrewDraft } from '@/contexts/brew-draft-context';
import { useDialog } from '@/contexts/dialog-context';
import { useSettings } from '@/contexts/settings-context';
import { useDatabase, useQuery } from '@/hooks/use-database';
import { useBrewingTimer } from '@/hooks/use-brewing-timer';
import { useHaptics } from '@/hooks/use-haptics';
import { useLabel, type LabelTone } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { buildTimeline, stageCue, totalWaterOfSteps } from '@/services/brewing/timeline';
import { StatusBar } from 'expo-status-bar';
import { listBeans } from '@/services/beans';
import { listGrinders } from '@/services/grinders';
import { createSession } from '@/services/journal';
import type { BrewRatings, BrewDraft, RatingKey } from '@/types';
import { grindSizeName } from '@/constants/brewers';
import {
  EMPTY_RATINGS,
  getRatingCategories,
  getStageInstructions,
  localizeProcessMethod,
  localizeRoastLevel,
  localizeStepLabel,
} from '@/constants/defaults';
import { formatDuration, formatStopwatch, formatTemperature, formatWeight } from '@/utils/formatting';
import { grinderSpecs, referenceRangeLabel, startingRangeLabel, unitLabel } from '@/utils/grinder';
import { AppIcon } from '@/components/common/icon';
import { Button, IconButton } from '@/components/common/button';
import { NumberField, SelectField, TextField } from '@/components/common/field';
import { StarRating } from '@/components/common/rating';
import { BottomSheet } from '@/components/common/sheet';
import { AppText } from '@/components/common/text';
import { LiveProfile } from '@/components/brewing/pour-profile';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const KEEP_AWAKE_TAG = 'brewmate-brewing';

/** The next stage counts in over its last seconds, so there is time to lift the kettle. */
const COUNT_IN_S = 3;

export default function BrewingTimerScreen() {
  const { draft, clearBrew } = useBrewDraft();

  if (!draft) {
    return <EmptyTimer onBack={() => router.back()} />;
  }

  return <BrewingTimer draft={draft} onLeave={clearBrew} />;
}

function EmptyTimer({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const label = useLabel(0);
  return (
    <View
      style={[
        styles.root,
        styles.empty,
        { backgroundColor: label.bg, paddingTop: insets.top + Spacing.xxl },
      ]}>
      <StatusBar style={label.isDark ? 'light' : 'dark'} />
      <AppText variant="display" color={label.text}>
        {t.timer.emptyTitle}
      </AppText>
      <AppText variant="body" color={label.muted} style={styles.emptyText}>
        {t.timer.emptyDesc}
      </AppText>
      <Button
        label={t.timer.goToCalculator}
        variant="onLabel"
        labelTone={label}
        size="lg"
        onPress={() => router.replace('/brew')}
        style={styles.emptyButton}
      />
      <Button label={t.common.back} variant="onLabelQuiet" labelTone={label} onPress={onBack} />
    </View>
  );
}

function BrewingTimer({ draft, onLeave }: { draft: BrewDraft; onLeave: () => void }) {
  const insets = useSafeAreaInsets();
  const db = useDatabase();
  const theme = useTheme();
  const dialog = useDialog();
  const haptics = useHaptics();
  const { lang, t } = useTranslation();
  const { preferences, setLastGrinderId } = useSettings();
  const hapticsEnabled = preferences.haptics;
  const stageInstructions = getStageInstructions(lang);
  const ratingCategories = getRatingCategories(lang);

  const stages = useMemo(() => buildTimeline(draft.steps), [draft.steps]);

  const timer = useBrewingTimer({
    stages,
    hapticsEnabled,
  });

  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [beanId, setBeanId] = useState<string | null>(draft.coffeeBeanId);
  // A recipe without a grinder is brewed on the last one used, as its page shows.
  // The calculator has its own grinder field, so leaving that empty is a choice.
  const [grinderId, setGrinderId] = useState<string | null>(
    draft.grinderProfileId ?? (draft.recipeId ? preferences.lastGrinderId : null)
  );
  const [grindSetting, setGrindSetting] = useState<number | null>(draft.grindSetting);
  const [ratings, setRatings] = useState<BrewRatings>(EMPTY_RATINGS);
  const [notes, setNotes] = useState('');
  const [picker, setPicker] = useState<'bean' | 'grinder' | null>(null);

  const { data: library } = useQuery(async (database) => {
    const [beans, grinders] = await Promise.all([listBeans(database), listGrinders(database)]);
    return { beans, grinders };
  });

  const beans = library?.beans ?? [];
  const grinders = library?.grinders ?? [];
  const grinder = grinders.find((item) => item.id === grinderId) ?? null;
  // Null when the grinder was deleted since, which a foreign key would reject.
  const savedGrinderId = grinder?.id ?? null;
  const bean = beans.find((item) => item.id === beanId) ?? null;

  useEffect(() => {
    if (!preferences.keepAwake) return;
    if (timer.status !== 'running' && timer.status !== 'paused') return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => undefined);
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
    };
  }, [preferences.keepAwake, timer.status]);

  const label = useLabel(draft.labelColor ?? 0);
  const totalWaterG = totalWaterOfSteps(draft.steps);
  const activeStage = timer.activeStage;
  const addedWaterG = activeStage?.addedWaterG ?? 0;
  const countIn =
    timer.isRunning && timer.nextStage && timer.stageRemainingS <= COUNT_IN_S
      ? Math.max(1, Math.ceil(timer.stageRemainingS))
      : null;
  const instruction = activeStage
    ? stageInstructions[activeStage.kind]
    : t.timer.defaultInstruction;

  // What the hands have to do beyond pouring: ice, valve and kettle.
  const cue = stageCue(stages, timer.activeIndex, draft.waterTempC);
  const cueText = [
    draft.iceG && timer.activeIndex === 0 ? t.timer.addIce(formatWeight(draft.iceG, true)) : null,
    cue.valve ? (cue.valve === 'open' ? t.timer.openValve : t.timer.closeValve) : null,
    cue.waterTempC != null ? t.timer.useWaterAt(formatTemperature(cue.waterTempC)) : null,
  ]
    .filter(Boolean)
    .join(' ');
  const nextCue = stageCue(stages, timer.activeIndex + 1, draft.waterTempC);
  const startingAt = grinder ? startingRangeLabel(grinder, draft.grindSize, lang) : null;

  const exit = useCallback(async () => {
    if (timer.status !== 'idle') {
      const confirmed = await dialog.confirm({
        ...(timer.isFinished
          ? {
              title: t.timer.discardTitle,
              message: t.timer.discardMsg,
              confirmLabel: t.timer.discardBrew,
              cancelLabel: t.common.back,
            }
          : {
              title: t.timer.leaveTitle,
              message: t.timer.leaveMsg,
              confirmLabel: t.timer.leave,
              cancelLabel: t.timer.keepBrewing,
            }),
        icon: 'timer',
        labelColor: draft.labelColor ?? 0,
      });
      if (!confirmed) return;
    }
    onLeave();
    router.back();
  }, [dialog, draft.labelColor, onLeave, t, timer.isFinished, timer.status]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      exit();
      return true;
    });
    return () => subscription.remove();
  }, [exit]);

  const saveSession = async () => {
    setSaving(true);
    try {
      const id = await createSession(db, {
        brewedAt: new Date().toISOString(),
        coffeeBeanId: beanId,
        recipeId: draft.recipeId,
        recipeNameFallback: draft.recipeName,
        grinderProfileId: savedGrinderId,
        grindSetting,
        coffeeDoseG: draft.coffeeDoseG,
        ratio: draft.ratio,
        waterTempC: draft.waterTempC,
        totalWaterG: totalWaterG || draft.coffeeDoseG * draft.ratio,
        bloomWaterG:
          draft.steps.find((step) => step.kind === 'bloom')?.targetWaterG ?? null,
        totalTimeS: Math.round(timer.elapsedS || timer.totalDurationS),
        notes,
        ratings,
        steps: draft.steps,
        brewer: draft.brewer,
        grindSize: draft.grindSize,
        iceG: draft.iceG,
      });
      if (savedGrinderId) {
        await setLastGrinderId(savedGrinderId);
      }
      // Success lands with the save, not with the tap that opened the sheet.
      haptics.success();
      setSheetOpen(false);
      onLeave();
      router.replace(`/journal/${id}`);
    } catch (caught) {
      haptics.error();
      dialog.notify({
        title: t.timer.saveErrorTitle,
        message: caught instanceof Error ? caught.message : t.timer.tryAgain,
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const setRating = (key: RatingKey, value: number) =>
    setRatings((current) => ({ ...current, [key]: value === 0 ? null : value }));

  const statusLabel =
    timer.status === 'idle'
      ? t.timer.readyWhenYouAre
      : timer.status === 'paused'
        ? t.timer.paused
        : timer.status === 'finished'
          ? t.timer.brewComplete
          : t.timer.stageOf(timer.activeIndex + 1, stages.length);

  const activeStageLabel = activeStage
    ? localizeStepLabel(activeStage.label, activeStage.kind, lang)
    : t.timer.readyLabel;
  const nextStageLabel = timer.nextStage
    ? localizeStepLabel(timer.nextStage.label, timer.nextStage.kind, lang)
    : '';

  return (
    <View style={[styles.root, { backgroundColor: label.bg }]}>
      <StatusBar style={label.isDark ? 'light' : 'dark'} />
      <View style={{ height: insets.top }} />
      <View style={styles.header}>
        <IconButton
          icon="chevron-down"
          label={t.timer.leaveA11y}
          labelTone={label}
          onPress={exit}
          haptic="selection"
        />
        <AppText
          variant="bodyStrong"
          color={label.text}
          numberOfLines={1}
          align="center"
          style={styles.flex}>
          {draft.recipeName}
        </AppText>
        {/* Balances the leave button so the name stays centred. */}
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View>
          <AppText variant="h1" color={label.text} accessibilityLiveRegion="polite">
            {timer.isFinished ? t.timer.brewComplete : activeStageLabel}
          </AppText>
          {timer.isFinished ? null : (
            <AppText variant="body" color={label.muted} tabular>
              {statusLabel}
            </AppText>
          )}
        </View>

        <View>
          <AppText variant="bodyStrong" color={label.muted}>
            {timer.isFinished ? t.timer.finalWeight : t.timer.pourTo}
          </AppText>
          <View style={styles.targetRow}>
            <AppText variant="target" color={label.text} maxFontSizeMultiplier={1.1}>
              {formatWeight(timer.isFinished ? totalWaterG : (activeStage?.targetWaterG ?? 0))}
            </AppText>
            <AppText variant="h1" color={label.text}>
              g
            </AppText>
          </View>
          <AppText variant="bodyStrong" color={label.muted} tabular>
            {timer.isFinished
              ? t.timer.completeMeta(
                  formatDuration(timer.elapsedS || timer.totalDurationS),
                  formatWeight(totalWaterG, true),
                  formatWeight(draft.coffeeDoseG, true)
                )
              : addedWaterG > 0
                ? t.timer.addInStage(formatWeight(addedWaterG, true))
                : t.timer.noWaterInStage}
          </AppText>
        </View>

        <LiveProfile
          stages={stages}
          label={label}
          height={128}
          elapsedS={timer.isFinished ? timer.totalDurationS : timer.elapsedS}
        />

        <View style={styles.clocks}>
          <Clock
            label={label}
            title={t.timer.elapsed}
            value={
              // Rounded like the saved session, so the final time matches the journal.
              timer.isFinished ? formatDuration(timer.elapsedS) : formatStopwatch(timer.elapsedMs)
            }
          />
          {timer.isFinished ? null : (
            <Clock
              label={label}
              title={timer.nextStage ? t.timer.nextIn : t.timer.remaining}
              value={countIn != null ? String(countIn) : formatDuration(timer.stageRemainingS)}
              solid={countIn != null}
            />
          )}
        </View>

        <View style={styles.guidance}>
          {!timer.isFinished && cueText ? (
            <AppText variant="h3" color={label.text}>
              {cueText}
            </AppText>
          ) : null}
          <AppText variant="body" color={label.text}>
            {timer.isFinished ? t.timer.finishedInstruction : instruction}
          </AppText>
          {!timer.isFinished && timer.nextStage ? (
            <AppText variant="small" color={label.muted} tabular>
              {t.timer.nextStage}:{' '}
              {[
                t.timer.nextStageDetail(
                  nextStageLabel,
                  timer.nextStage.addedWaterG > 0
                    ? formatWeight(timer.nextStage.targetWaterG, true)
                    : null
                ),
                nextCue.valve &&
                  (nextCue.valve === 'open' ? t.timer.nextOpenValve : t.timer.nextCloseValve),
                nextCue.waterTempC != null && formatTemperature(nextCue.waterTempC),
              ]
                .filter(Boolean)
                .join(' · ')}
            </AppText>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.controls, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
        {timer.isFinished ? (
          <>
            <Button
              label={t.timer.saveToJournal}
              icon="book"
              variant="onLabel"
              labelTone={label}
              size="lg"
              fullWidth
              onPress={() => setSheetOpen(true)}
              haptic="none"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.timer.discardBrewA11y}
              onPress={exit}
              onPressIn={() => haptics.fire('heavy')}
              style={({ pressed }) => [styles.textButton, { opacity: pressed ? 0.65 : 1 }]}>
              <AppText variant="small" color={label.text}>
                {t.timer.discardBrew}
              </AppText>
            </Pressable>
          </>
        ) : (
          <>
            <Button
              label={
                timer.status === 'idle'
                  ? t.timer.startBrewing
                  : timer.isRunning
                    ? t.timer.pause
                    : t.timer.resume
              }
              icon={timer.status === 'idle' ? 'play' : timer.isRunning ? 'pause' : 'play'}
              variant="onLabel"
              labelTone={label}
              size="lg"
              fullWidth
              onPress={timer.status === 'idle' ? timer.start : timer.toggle}
              haptic="medium"
            />
            <View style={styles.secondaryRow}>
              <Button
                label={t.timer.skipStage}
                icon="skip-forward"
                variant="onLabelQuiet"
                labelTone={label}
                disabled={timer.status === 'idle'}
                onPress={timer.skipStage}
                haptic="medium"
                style={styles.flex}
              />
              <Button
                label={t.timer.reset}
                icon="reset"
                variant="onLabelQuiet"
                labelTone={label}
                disabled={timer.status === 'idle'}
                onPress={timer.reset}
                haptic="heavy"
                style={styles.flex}
              />
            </View>
            {timer.status !== 'idle' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.timer.finishEarlyA11y}
                onPress={timer.finish}
                // `finish` fires the completion pulse itself, so the touch
                // stays quiet instead of buzzing twice.
                style={({ pressed }) => [styles.textButton, { opacity: pressed ? 0.65 : 1 }]}>
                <AppText variant="small" color={label.text}>
                  {t.timer.finishEarly}
                </AppText>
              </Pressable>
            ) : null}
          </>
        )}
      </View>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => {
          setPicker(null);
          setSheetOpen(false);
        }}
        title={t.timer.saveSheetTitle}
        subtitle={t.timer.saveSheetSub}
        footer={
          picker === null ? (
            <Button
              label={t.timer.saveToJournal}
              variant="accent"
              onPress={saveSession}
              loading={saving}
              size="lg"
              fullWidth
              // Save success/error feedback comes from saveSession itself.
              haptic="none"
            />
          ) : undefined
        }>
        {picker === null ? (
          <View style={styles.form}>
            <SelectField
              label={t.timer.coffeeLabel}
              value={bean?.name ?? t.timer.noCoffeeSelected}
              icon="coffee"
              onPress={() => setPicker('bean')}
            />
            <SelectField
              label={t.timer.grinderLabel}
              value={grinder?.name ?? t.timer.noGrinderSelected}
              icon="disc"
              onPress={() => setPicker('grinder')}
            />
            <NumberField
              label={t.timer.grindSettingLabel}
              value={grindSetting}
              onChange={setGrindSetting}
              suffix={grinder ? unitLabel(grinder, grindSetting, lang) : undefined}
              step={0.5}
              decimals={2}
              stepper
              allowEmpty
              placeholder={t.timer.grindPlaceholder}
              hint={
                grinder
                  ? startingAt
                    ? t.brew.startingHint(grindSizeName(draft.grindSize, lang) ?? '', startingAt)
                    : (referenceRangeLabel(grinder, lang) ?? undefined)
                  : undefined
              }
            />
            <View style={styles.ratingBlock}>
              {ratingCategories.map((category) => (
                <View key={category.key} style={styles.ratingRow}>
                  <AppText variant="small" style={styles.flex}>
                    {category.label}
                  </AppText>
                  <StarRating
                    value={ratings[category.key]}
                    onChange={(value) => setRating(category.key, value)}
                    clearable
                    size={20}
                  />
                </View>
              ))}
            </View>
            <TextField
              label={t.timer.notesLabel}
              value={notes}
              onChangeText={setNotes}
              placeholder={t.timer.notesPlaceholder}
              multiline
              maxLength={600}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.common.back}
              hitSlop={6}
              onPress={() => setPicker(null)}
              onPressIn={() => haptics.fire('selection')}
              style={({ pressed }) => [styles.pickerBack, { opacity: pressed ? 0.6 : 1 }]}>
              <AppIcon name="chevron-left" size={16} color={theme.textMuted} />
              <AppText variant="small" tone="muted">
                {t.common.back}
              </AppText>
            </Pressable>
            {picker === 'bean' ? (
              <>
                <PickerOption
                  label={t.timer.noCoffeeOption}
                  detail={t.timer.noCoffeeDetail}
                  selected={beanId == null}
                  onPress={() => {
                    setBeanId(null);
                    setPicker(null);
                  }}
                />
                {beans.map((item) => (
                  <PickerOption
                    key={item.id}
                    label={item.name}
                    detail={[
                      localizeProcessMethod(item.process, lang),
                      localizeRoastLevel(item.roastLevel, lang),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    selected={beanId === item.id}
                    onPress={() => {
                      setBeanId(item.id);
                      setPicker(null);
                    }}
                  />
                ))}
              </>
            ) : (
              <>
                <PickerOption
                  label={t.timer.noGrinderOption}
                  detail={t.timer.noGrinderDetail}
                  selected={grinderId == null}
                  onPress={() => {
                    setGrinderId(null);
                    setGrindSetting(null);
                    setPicker(null);
                  }}
                />
                {grinders.map((item) => (
                  <PickerOption
                    key={item.id}
                    label={item.name}
                    detail={[item.brand, grinderSpecs(item, lang)].filter(Boolean).join(' · ')}
                    selected={grinderId === item.id}
                    onPress={() => {
                      setGrinderId(item.id);
                      setGrindSetting(null);
                      setPicker(null);
                    }}
                  />
                ))}
                {grinders.length === 0 ? (
                  <AppText variant="small" tone="muted">
                    {t.timer.noGrindersHint}
                  </AppText>
                ) : null}
              </>
            )}
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

/** One of the two running clocks; `solid` flips it to count the next stage in. */
function Clock({
  label,
  title,
  value,
  solid = false,
}: {
  label: LabelTone;
  title: string;
  value: string;
  solid?: boolean;
}) {
  return (
    <View
      style={[
        styles.clock,
        { backgroundColor: solid ? label.text : 'transparent', borderColor: label.muted },
      ]}>
      <AppText variant="small" color={solid ? label.bg : label.muted} numberOfLines={1}>
        {title}
      </AppText>
      <AppText variant="metricHero" color={solid ? label.bg : label.text} maxFontSizeMultiplier={1.2}>
        {value}
      </AppText>
    </View>
  );
}

function PickerOption({
  label,
  detail,
  selected,
  onPress,
}: {
  label: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const haptics = useHaptics();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onPressIn={() => haptics.fire('selection')}
      style={({ pressed }) => [
        styles.pickerOption,
        {
          backgroundColor: selected ? theme.accentSoft : 'transparent',
          borderColor: selected ? theme.accent : theme.border,
          opacity: pressed ? 0.72 : 1,
        },
      ]}>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{label}</AppText>
        {detail ? (
          <AppText variant="caption" tone="muted">
            {detail}
          </AppText>
        ) : null}
      </View>
      {selected ? <AppIcon name="check" size={18} color={theme.accent} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  empty: { paddingHorizontal: Spacing.xl, justifyContent: 'center' },
  emptyText: { marginTop: Spacing.sm },
  emptyButton: { marginTop: Spacing.xxl, marginBottom: Spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  headerSpacer: { width: TouchTarget },
  content: {
    flexGrow: 1,
    justifyContent: 'space-evenly',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  targetRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm },
  clocks: { flexDirection: 'row', gap: Spacing.md },
  clock: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  guidance: { gap: Spacing.sm },
  controls: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  secondaryRow: { flexDirection: 'row', gap: Spacing.sm },
  textButton: {
    minHeight: TouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: { gap: Spacing.md },
  ratingBlock: { gap: Spacing.xs, paddingVertical: Spacing.xs },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  pickerBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    paddingBottom: Spacing.xs,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 52,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  flex: { flex: 1 },
});
