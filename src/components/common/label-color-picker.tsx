import { StyleSheet, View } from 'react-native';
import { LABEL_COLORS } from '@/constants/label-colors';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { Field } from './field';
import { AppIcon } from './icon';
import { PressableScale } from './pressable-scale';

interface LabelColorPickerProps {
  value: number | null;
  onChange: (index: number) => void;
}

export function LabelColorPicker({ value, onChange }: LabelColorPickerProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const selected = value != null ? LABEL_COLORS[value] : undefined;

  return (
    <Field
      label={t.labelColor.label}
      hint={selected ? t.labelColor.names[selected.key] : t.labelColor.automatic}>
      <View style={styles.row} accessibilityRole="radiogroup">
        {LABEL_COLORS.map((color, index) => {
          const isSelected = index === value;
          return (
            <PressableScale
              key={color.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={t.labelColor.names[color.key]}
              onPress={() => onChange(index)}
              scaleTo={0.92}
              style={[styles.target, { borderColor: isSelected ? theme.text : 'transparent' }]}>
              <View style={[styles.swatch, { backgroundColor: color.bg }]}>
                {isSelected ? (
                  <AppIcon name="check" size={18} color={color.text} strokeWidth={2.6} />
                ) : null}
              </View>
            </PressableScale>
          );
        })}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  target: {
    // Four per row on a phone, so every swatch stays a full touch target.
    flexBasis: '22%',
    flexGrow: 1,
    height: TouchTarget,
    borderRadius: Radius.md,
    borderWidth: 2,
    padding: 3,
  },
  swatch: {
    flex: 1,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
