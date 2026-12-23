import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import { useTheme } from '@/hooks/use-theme';
import { AppIcon, type IconName } from './icon';
import { AppText } from './text';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** Haptic weight; chips are pickers, so the default is the crisp selection tick. */
  haptic?: 'selection' | 'light' | 'medium' | 'none';
  style?: StyleProp<ViewStyle>;
}

export function Chip({ label, selected, onPress, icon, haptic = 'selection', style }: ChipProps) {
  const theme = useTheme();
  const haptics = useHaptics();

  const content = (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.accent : theme.surface,
          borderColor: selected ? theme.accent : theme.border,
        },
        style,
      ]}>
      {icon ? (
        <AppIcon
          name={icon}
          size={15}
          color={selected ? theme.onAccent : theme.textMuted}
        />
      ) : null}
      <AppText
        variant="small"
        tabular
        color={selected ? theme.onAccent : theme.text}
        style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </AppText>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      onPressIn={() => {
        if (haptic !== 'none') haptics.fire(haptic);
      }}
      style={({ pressed }) => [{ opacity: pressed ? 0.72 : 1 }]}>
      {content}
    </Pressable>
  );
}

interface ChipRowProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ChipRow({ children, scrollable, style }: ChipRowProps) {
  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.scrollRow, style]}>
        {children}
      </ScrollView>
    );
  }
  return <View style={[styles.wrapRow, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: Spacing.lg - 2,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  label: { fontSize: 14, lineHeight: 18 },
  labelSelected: { fontFamily: FontFamily.sansMedium },
  scrollRow: { flexDirection: 'row', gap: Spacing.sm, paddingRight: Spacing.md },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
