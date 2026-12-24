import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  BREWERS,
  brewerName,
  GRIND_SIZES,
  grindSizeHint,
  grindSizeName,
} from '@/constants/brewers';
import { Spacing } from '@/constants/theme';
import type { BrewPlan } from '@/hooks/use-brew-plan';
import { useTranslation } from '@/hooks/use-language';
import type { BrewerId, GrindSize } from '@/types';
import { NumberField, SelectField, SwitchRow } from '../common/field';
import { OptionSheet } from '../common/sheet';

/** Ice as a share of the hot water when a plan is switched to iced. */
const DEFAULT_ICE_SHARE = 0.5;

/** What the plan is brewed with: dripper, grind size and ice. */
export function SetupInputs({ plan }: { plan: BrewPlan }) {
  const { lang, t } = useTranslation();
  const [sheet, setSheet] = useState<'brewer' | 'grind' | null>(null);
  const notSpecified = { label: t.planInputs.notSpecified, value: 'none' as const };

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <SelectField
          label={t.planInputs.dripper}
          value={brewerName(plan.brewer, lang) ?? t.planInputs.notSpecified}
          onPress={() => setSheet('brewer')}
          style={styles.flex}
        />
        <SelectField
          label={t.planInputs.grindSize}
          value={grindSizeName(plan.grindSize, lang) ?? t.planInputs.notSpecified}
          onPress={() => setSheet('grind')}
          style={styles.flex}
        />
      </View>

      <SwitchRow
        label={t.planInputs.overIce}
        description={t.planInputs.overIceDesc}
        value={plan.iceG != null}
        onValueChange={(on) =>
          plan.setIce(on ? Math.round(plan.totalWaterG * DEFAULT_ICE_SHARE) : null)
        }
      />
      {plan.iceG != null ? (
        <NumberField
          label={t.planInputs.ice}
          value={plan.iceG}
          onChange={(value) => {
            if (value != null) plan.setIce(value);
          }}
          suffix="g"
          step={10}
          decimals={0}
          min={10}
          max={1000}
          stepper
        />
      ) : null}

      <OptionSheet<BrewerId | 'none'>
        visible={sheet === 'brewer'}
        onClose={() => setSheet(null)}
        title={t.planInputs.dripper}
        options={[
          notSpecified,
          ...BREWERS.map((brewer) => ({
            label: brewerName(brewer.id, lang) ?? brewer.name,
            value: brewer.id,
          })),
        ]}
        selected={plan.brewer ?? 'none'}
        onSelect={(value) => plan.setBrewer(value === 'none' ? null : value)}
      />
      <OptionSheet<GrindSize | 'none'>
        visible={sheet === 'grind'}
        onClose={() => setSheet(null)}
        title={t.planInputs.grindSize}
        options={[
          notSpecified,
          ...GRIND_SIZES.map((size) => ({
            label: grindSizeName(size, lang) ?? size,
            value: size,
            detail: grindSizeHint(size, lang),
          })),
        ]}
        selected={plan.grindSize ?? 'none'}
        onSelect={(value) => plan.setGrindSize(value === 'none' ? null : value)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.md },
  row: { flexDirection: 'row', gap: Spacing.md },
  flex: { flex: 1 },
});
