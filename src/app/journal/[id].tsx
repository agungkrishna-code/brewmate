import { Facts } from '@/components/brewing/facts';
import { LiveProfile } from '@/components/brewing/pour-profile';
import { ProfileAxis } from '@/components/brewing/profile-axis';
import { StageList } from '@/components/brewing/stage-list';
import { Button, IconButton } from '@/components/common/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { TextField } from '@/components/common/field';
import { StarRating, RatingBar } from '@/components/common/rating';
import { AppIcon } from '@/components/common/icon';
import { LabelHeader, Screen } from '@/components/common/screen';
import { DataRow, SectionHeader } from '@/components/common/section';
import { BottomSheet } from '@/components/common/sheet';
import { AppText } from '@/components/common/text';
import { EMPTY_RATINGS, getRatingCategories } from '@/constants/defaults';
import { brewerName, grindSizeName } from '@/constants/brewers';
import { Radius, Spacing } from '@/constants/theme';
import { useBrewDraft } from '@/contexts/brew-draft-context';
import { useDialog } from '@/contexts/dialog-context';
import { useDatabase, useFocusedQuery } from '@/hooks/use-database';
import { useHaptics } from '@/hooks/use-haptics';
import { useLabel } from '@/hooks/use-label';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { buildTimeline } from '@/services/brewing/timeline';
import { calculateBrew } from '@/services/calculator/v60';
import { deleteSession, getSession, updateSessionReview } from '@/services/journal';
import { getGrinder } from '@/services/grinders';
import type { BrewRatings, BrewSessionDetail } from '@/types';
import {
  formatDateTime,
  formatDuration,
  formatRatio,
  formatRating,
  formatTemperature,
  formatWeight,
} from '@/utils/formatting';
import { formatSetting } from '@/utils/grinder';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

export default function SessionDetailScreen() {
  const theme = useTheme();
  const dialog = useDialog();
  const db = useDatabase();
  const { lang, t } = useTranslation();
  const ratingCategories = getRatingCategories(lang);
  const { beginBrew } = useBrewDraft();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = typeof id === 'string' ? id : '';

  const { data, loading, error, reload } = useFocusedQuery(
    async (database) => {
      const session = sessionId ? await getSession(database, sessionId) : null;
      if (!session) return null;
      const grinder = session.grinderProfileId
        ? await getGrinder(database, session.grinderProfileId)
        : null;
      return { session, grinder };
    },
    sessionId
  );

  const label = useLabel(data?.session.labelColor);
  const [sheetOpen, setSheetOpen] = useState(false);

  const confirmDelete = useCallback(async () => {
    if (!data) return;
    const confirmed = await dialog.confirm({
      title: t.journal.deleteTitle,
      message: t.journal.deleteMsg,
      confirmLabel: t.common.delete,
      labelColor: data.session.labelColor,
    });
    if (!confirmed) return;
    await deleteSession(db, data.session.id);
    router.back();
  }, [data, db, dialog, t]);

  const brewAgain = useCallback(() => {
    if (!data) return;
    const { session } = data;
    const bloomMultiplier =
      session.bloomWaterG != null && session.coffeeDoseG > 0
        ? Math.round((session.bloomWaterG / session.coffeeDoseG) * 100) / 100
        : 3;
    const bloomDurationS = session.steps[0]?.durationS ?? 45;
    const steps =
      session.steps.length > 0
        ? session.steps
        : calculateBrew({
            doseG: session.coffeeDoseG,
            ratio: session.ratio,
            bloomMultiplier,
            bloomDurationS,
            pourCount: 3,
            drawdownDurationS: 45,
          }).steps;
    beginBrew({
      recipeId: session.recipeId,
      recipeName: session.recipeNameSnapshot ?? t.journal.rebrewName,
      coffeeDoseG: session.coffeeDoseG,
      ratio: session.ratio,
      waterTempC: session.waterTempC,
      bloomMultiplier,
      bloomDurationS,
      steps,
      grinderProfileId: session.grinderProfileId,
      grindSetting: session.grindSetting,
      coffeeBeanId: session.coffeeBeanId,
      notes: '',
      labelColor: session.labelColor,
      brewer: session.brewer,
      grindSize: session.grindSize,
      iceG: session.iceG,
      source: 'recipe',
    });
    router.push('/brewing/timer');
  }, [beginBrew, data, t.journal.rebrewName]);

  if (loading && !data) {
    return (
      <Screen>
        <View style={styles.loading}>
          <LoadingState label={t.journal.loadingSingle} />
        </View>
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <View style={styles.loading}>
          <ErrorState message={error} onRetry={reload} />
        </View>
      </Screen>
    );
  }

  if (!data) {
    return (
      <Screen>
        <View style={styles.loading}>
          <EmptyState
            icon="alert-circle"
            title={t.journal.notFoundTitle}
            description={t.journal.notFoundDesc}
            actionLabel={t.journal.backToJournal}
            onAction={() => router.replace('/journal')}
          />
        </View>
      </Screen>
    );
  }

  const { session, grinder } = data;
  const timeline = buildTimeline(
    session.steps.map((step) => ({
      stepOrder: step.stepOrder,
      label: step.label,
      kind: step.kind,
      targetWaterG: step.targetWaterG,
      durationS: step.durationS,
      valve: step.valve,
      waterTempC: step.waterTempC,
    }))
  );
  const title = session.beanNameSnapshot ?? session.recipeNameSnapshot ?? t.journal.defaultSessionTitle;
  const average =
    session.ratings != null
      ? Object.values(session.ratings).filter((value): value is number => value != null)
      : [];
  const averageValue =
    average.length > 0 ? average.reduce((total, value) => total + value, 0) / average.length : null;

  return (
    <Screen
      label={label}
      footer={
        <View style={[styles.footer, { backgroundColor: theme.bg, borderTopColor: theme.border }]}>
          <Button
            label={t.journal.brewAgain}
            icon="repeat"
            variant="accent"
            size="lg"
            onPress={brewAgain}
            fullWidth
          />
        </View>
      }>
      <LabelHeader
        label={label}
        actions={
          <IconButton
            icon="trash"
            labelTone={label}
            label={t.journal.deleteSessionA11y}
            onPress={confirmDelete}
          />
        }>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <AppText variant="display" color={label.text}>
              {title}
            </AppText>
            <AppText variant="small" color={label.muted} tabular>
              {formatDateTime(session.brewedAt, lang)}
            </AppText>
            {session.beanNameSnapshot && session.recipeNameSnapshot ? (
              <AppText variant="small" color={label.muted}>
                {t.journal.brewedWith(session.recipeNameSnapshot)}
              </AppText>
            ) : null}
          </View>
          <View
            style={styles.score}
            accessible
            accessibilityLabel={`${t.journal.tastingScore}: ${
              averageValue != null ? formatRating(averageValue) : t.journal.notRated
            }`}>
            {averageValue != null ? (
              <>
                <AppText variant="metricHero" color={label.text}>
                  {formatRating(averageValue)}
                </AppText>
                <AppIcon name="star" size={18} color={label.text} filled />
              </>
            ) : (
              <AppText variant="small" color={label.muted}>
                {t.journal.notRated}
              </AppText>
            )}
          </View>
        </View>
        {timeline.length > 0 ? (
          <>
            <LiveProfile stages={timeline} label={label} height={104} style={styles.profile} />
            <ProfileAxis
              label={label}
              totalWaterG={session.totalWaterG}
              durationS={timeline[timeline.length - 1].endS}
            />
          </>
        ) : null}
        <Facts
          label={label}
          style={styles.facts}
          items={[
            { label: t.common.dose, value: formatWeight(session.coffeeDoseG), unit: 'g' },
            { label: t.common.water, value: formatWeight(session.totalWaterG), unit: 'g' },
            { label: t.common.ratio, value: formatRatio(session.ratio) },
            { label: t.common.time, value: formatDuration(session.totalTimeS) },
          ]}
        />
      </LabelHeader>

      <View style={styles.section}>
        <SectionHeader
          title={t.journal.cupProfile}
          actionLabel={t.common.edit}
          onAction={() => setSheetOpen(true)}
        />
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {ratingCategories.map((category) => (
            <RatingBar
              key={category.key}
              label={category.label}
              value={session.ratings?.[category.key] ?? null}
              // Whichever shade of the label stands out on the card.
              color={label.isDark === (theme.mode === 'dark') ? label.profile : label.bg}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title={t.journal.brewDetails} />
        <View
          style={[
            styles.detailsCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <DataRow label={t.journal.coffee} value={session.beanNameSnapshot ?? t.common.notRecorded} />
          <DataRow
            label={t.journal.grinder}
            tabular
            value={
              session.grinderNameSnapshot && grinder
                ? `${session.grinderNameSnapshot} · ${
                    session.grindSetting != null
                      ? formatSetting(grinder, session.grindSetting, lang)
                      : t.journal.noSetting
                  }`
                : (session.grinderNameSnapshot ?? t.common.notRecorded)
            }
          />
          {session.brewer ? (
            <DataRow
              label={t.recipes.dripper}
              value={brewerName(session.brewer, lang) ?? t.common.notRecorded}
            />
          ) : null}
          {session.grindSize ? (
            <DataRow
              label={t.recipes.grindSize}
              value={grindSizeName(session.grindSize, lang) ?? t.common.notRecorded}
            />
          ) : null}
          {session.iceG != null ? (
            <DataRow label={t.recipes.ice} tabular value={formatWeight(session.iceG, true)} />
          ) : null}
          <DataRow label={t.journal.waterTemp} tabular value={formatTemperature(session.waterTempC)} />
          <DataRow
            label={t.journal.bloomWater}
            tabular
            value={session.bloomWaterG != null ? formatWeight(session.bloomWaterG, true) : '–'}
          />
          <DataRow label={t.journal.totalBrewTime} tabular value={formatDuration(session.totalTimeS)} />
          <DataRow label={t.journal.stages} tabular last value={String(timeline.length)} />
        </View>
      </View>

      {timeline.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title={t.journal.stageBreakdown} />
          <StageList stages={timeline} label={label} waterTempC={session.waterTempC} />
        </View>
      ) : null}

      {session.notes ? (
        <View style={styles.section}>
          <SectionHeader title={t.journal.notes} />
          <View
            style={[
              styles.notes,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <AppText variant="body">{session.notes}</AppText>
          </View>
        </View>
      ) : null}

      {sheetOpen ? (
        <ReviewSheet
          session={session}
          onClose={() => setSheetOpen(false)}
          onSaved={() => {
            setSheetOpen(false);
            reload();
          }}
        />
      ) : null}
    </Screen>
  );
}

function ReviewSheet({
  session,
  onClose,
  onSaved,
}: {
  session: BrewSessionDetail;
  onClose: () => void;
  onSaved: () => void;
}) {
  const db = useDatabase();
  const theme = useTheme();
  const dialog = useDialog();
  const haptics = useHaptics();
  const { lang, t } = useTranslation();
  const ratingCategories = getRatingCategories(lang);
  const [ratings, setRatings] = useState<BrewRatings>(session.ratings ?? EMPTY_RATINGS);
  const [notes, setNotes] = useState(session.notes ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateSessionReview(db, session.id, notes, ratings);
      haptics.success();
      onSaved();
    } catch (caught) {
      haptics.error();
      dialog.notify({
        title: t.journal.reviewSaveErr,
        message: caught instanceof Error ? caught.message : t.timer.tryAgain,
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title={t.journal.reviewTitle}
      subtitle={t.journal.reviewSub}
      footer={
        <Button
          label={t.journal.saveReview}
          variant="accent"
          onPress={save}
          loading={saving}
          size="lg"
          fullWidth
          // Result feedback comes from the save handler.
          haptic="none"
        />
      }>
      <View style={styles.ratingRows}>
        {ratingCategories.map((category) => (
          <View key={category.key} style={[styles.ratingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{category.label}</AppText>
              <AppText variant="caption" tone="faint">
                {category.hint}
              </AppText>
            </View>
            <StarRating
              value={ratings[category.key]}
              onChange={(value) =>
                setRatings((current) => ({
                  ...current,
                  [category.key]: value === 0 ? null : value,
                }))
              }
              clearable
              size={22}
            />
          </View>
        ))}
      </View>
      <View style={styles.sheetField}>
        <TextField
          label={t.journal.whatStoodOut}
          value={notes}
          onChangeText={setNotes}
          placeholder={t.journal.reviewNotesPlaceholder}
          multiline
          maxLength={600}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  loading: { paddingTop: Spacing.xxxl },
  titleRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  score: { alignItems: 'flex-end' },
  profile: { marginTop: Spacing.xl },
  facts: { marginTop: Spacing.xl },
  section: { marginTop: Spacing.xxxl },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  detailsCard: {
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
  },
  notes: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  ratingRows: { gap: Spacing.sm },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetField: { marginTop: Spacing.lg },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1 },
});
