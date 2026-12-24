import { Button } from '@/components/common/button';
import { NumberField, SelectField, TextField } from '@/components/common/field';
import { StackScreen } from '@/components/common/screen';
import { SectionHeader } from '@/components/common/section';
import { OptionSheet } from '@/components/common/sheet';
import { AppText } from '@/components/common/text';
import { EMPTY_GRINDER_DRAFT } from '@/constants/defaults';
import { Radius, Spacing } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';
import { useDatabase } from '@/hooks/use-database';
import { useHaptics } from '@/hooks/use-haptics';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { createGrinder, updateGrinder } from '@/services/grinders';
import type { GrinderDraft, GrinderProfile, GrinderSettingUnit } from '@/types';
import { validateGrinder, type GrinderErrorKey, type ValidationErrors } from '@/utils/validation';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

/** Manual entry for grinders outside the catalogue, and the editor for saved ones. */
export function GrinderForm({ grinder }: { grinder?: GrinderProfile }) {
  const theme = useTheme();
  const haptics = useHaptics();
  const db = useDatabase();
  const { lang, t } = useTranslation();
  const { setLastGrinderId } = useSettings();

  const [draft, setDraft] = useState<GrinderDraft>(grinder ?? EMPTY_GRINDER_DRAFT);
  const [unitSheet, setUnitSheet] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors<GrinderErrorKey>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  const change = (patch: Partial<GrinderDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  // A range the user has rewritten is no longer the maker's or a tester's.
  const changeRange = (patch: Pick<Partial<GrinderDraft>, 'referenceMin' | 'referenceMax'>) =>
    change({ ...patch, referenceSource: null });

  const save = async () => {
    const nextErrors = validateGrinder(draft, lang);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      haptics.error();
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      if (grinder) {
        await updateGrinder(db, grinder.id, draft);
        haptics.success();
        router.back();
      } else {
        await setLastGrinderId(await createGrinder(db, draft));
        haptics.success();
        // Closes the catalogue underneath as well.
        router.dismiss(2);
      }
    } catch (caught) {
      haptics.error();
      setSaveError(caught instanceof Error ? caught.message : t.grinder.saveError);
      setSaving(false);
    }
  };

  const message = saveError ?? Object.values(errors).find(Boolean);
  const unitExample: Record<GrinderSettingUnit, string> = {
    clicks: t.grinder.clicksExample,
    dial: t.grinder.dialExample,
    rotations: t.grinder.rotationsExample,
  };

  return (
    <StackScreen
      title={grinder ? t.grinder.editTitle : t.grinder.customTitle}
      subtitle={grinder ? undefined : t.grinder.customSubtitle}
      footer={
        <View style={[styles.footer, { backgroundColor: theme.bg, borderTopColor: theme.border }]}>
          <Button
            label={t.grinder.saveGrinder}
            variant="accent"
            onPress={save}
            loading={saving}
            size="lg"
            fullWidth
            // Result feedback comes from the save handler.
            haptic="none"
          />
        </View>
      }>
      {message ? (
        <View
          style={[styles.banner, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}>
          <AppText variant="small" tone="danger">
            {message}
          </AppText>
        </View>
      ) : null}

      <View style={styles.fields}>
        <TextField
          label={t.grinder.grinderName}
          value={draft.name}
          onChangeText={(name) => change({ name })}
          placeholder={t.grinder.grinderNamePlaceholder}
          error={errors.name}
          required
          maxLength={60}
        />
        <TextField
          label={t.grinder.brand}
          value={draft.brand}
          onChangeText={(brand) => change({ brand })}
          placeholder={t.grinder.brandPlaceholder}
          maxLength={40}
        />
        <SelectField
          label={t.grinder.howYouEnter}
          value={unitExample[draft.settingUnit]}
          icon="sliders"
          // Recipes, brews and saved settings all store values in this unit.
          disabled={Boolean(grinder)}
          hint={grinder ? t.grinder.unitLocked : undefined}
          onPress={() => setUnitSheet(true)}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader title={t.grinder.manufacturerRef} subtitle={t.grinder.manufacturerRefSub} />
        <View style={styles.row}>
          <NumberField
            label={t.grinder.from}
            value={draft.referenceMin}
            onChange={(referenceMin) => changeRange({ referenceMin })}
            step={0.5}
            decimals={2}
            stepper
            allowEmpty
            placeholder="–"
            error={errors.referenceRange}
            style={styles.flex}
          />
          <NumberField
            label={t.grinder.to}
            value={draft.referenceMax}
            onChange={(referenceMax) => changeRange({ referenceMax })}
            step={0.5}
            decimals={2}
            stepper
            allowEmpty
            placeholder="–"
            style={styles.flex}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title={t.grinder.adjustmentSection} subtitle={t.grinder.adjustmentSub} />
        <View style={styles.fields}>
          <View style={styles.row}>
            <NumberField
              label={t.grinder.clicksPerRotation}
              value={draft.clicksPerRotation || null}
              onChange={(value) => change({ clicksPerRotation: value ?? 0 })}
              decimals={0}
              allowEmpty
              placeholder="–"
              error={errors.clicksPerRotation}
              style={styles.flex}
            />
            <NumberField
              label={t.grinder.micronsPerClick}
              value={draft.micronsPerClick || null}
              onChange={(value) => change({ micronsPerClick: value ?? 0 })}
              suffix="µm"
              decimals={1}
              allowEmpty
              placeholder="–"
              error={errors.micronsPerClick}
              style={styles.flex}
            />
          </View>
          {draft.settingUnit === 'dial' ? (
            <NumberField
              label={t.grinder.clicksPerNumber}
              value={draft.clicksPerNumber}
              onChange={(clicksPerNumber) => change({ clicksPerNumber })}
              decimals={1}
              allowEmpty
              placeholder="–"
              hint={t.grinder.clicksPerNumberHint}
              error={errors.clicksPerNumber}
            />
          ) : null}
          {draft.settingUnit === 'clicks' ? (
            <NumberField
              label={t.grinder.macroStepsLabel}
              value={draft.macroStepsPerRotation}
              onChange={(macroStepsPerRotation) => change({ macroStepsPerRotation })}
              decimals={0}
              allowEmpty
              placeholder="–"
              hint={t.grinder.macroStepsHint}
            />
          ) : null}
        </View>
      </View>

      {grinder ? null : (
        <View style={styles.section}>
          <SectionHeader title={t.grinder.notesSection} />
          <TextField
            label={t.grinder.notesLabel}
            value={draft.notes ?? ''}
            onChangeText={(notes) => change({ notes })}
            placeholder={t.grinder.notesPlaceholder}
            multiline
            maxLength={400}
          />
        </View>
      )}

      <OptionSheet<GrinderSettingUnit>
        visible={unitSheet}
        onClose={() => setUnitSheet(false)}
        title={t.grinder.settingUnitSheetTitle}
        subtitle={t.grinder.settingUnitSheetSub}
        options={[
          { label: t.grinder.clicksFromZero, value: 'clicks', detail: t.grinder.clicksDetail },
          { label: t.grinder.dialNumber, value: 'dial', detail: t.grinder.dialDetail },
          { label: t.grinder.dialRotations, value: 'rotations', detail: t.grinder.rotationsDetail },
        ]}
        selected={draft.settingUnit}
        onSelect={(settingUnit) => change({ settingUnit })}
      />
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: Spacing.md },
  section: { marginTop: Spacing.xxxl },
  row: { flexDirection: 'row', gap: Spacing.md },
  banner: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1 },
});
