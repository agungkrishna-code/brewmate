import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { FontFamily, Motion, Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import type { LabelTone } from '@/hooks/use-label';
import { useTheme } from '@/hooks/use-theme';
import { AppIcon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';
import { AppText } from './text';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'accent'
  /** Solid and outlined buttons on a label-coloured surface; both need `labelTone`. */
  | 'onLabel'
  | 'onLabelQuiet';
export type ButtonSize = 'sm' | 'md' | 'lg';
/**
 * Haptic weight of a press. Defaults to `medium` (a primary action) unless
 * the call site says otherwise; `none` opts out for actions whose handler
 * already fires its own result pulse (success/error).
 */
export type ButtonHaptic = 'selection' | 'light' | 'medium' | 'heavy' | 'none';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  haptic?: ButtonHaptic;
  /** Surface the `onLabel` variants sit on. */
  labelTone?: LabelTone;
}

const HEIGHTS: Record<ButtonSize, number> = { sm: TouchTarget, md: TouchTarget, lg: 56 };
const PADDING: Record<ButtonSize, number> = { sm: Spacing.lg, md: Spacing.xl, lg: Spacing.xl };

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  disabled,
  loading,
  fullWidth,
  style,
  accessibilityHint,
  haptic = 'medium',
  labelTone,
}: ButtonProps) {
  const theme = useTheme();

  const palettes: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: theme.primary, fg: theme.onPrimary },
    secondary: { bg: theme.surface, fg: theme.text, border: theme.borderStrong },
    ghost: { bg: 'transparent', fg: theme.textMuted },
    danger: { bg: theme.dangerSoft, fg: theme.danger },
    accent: { bg: theme.accent, fg: theme.onAccent },
    onLabel: { bg: labelTone?.text ?? theme.primary, fg: labelTone?.bg ?? theme.onPrimary },
    onLabelQuiet: {
      bg: 'transparent',
      fg: labelTone?.text ?? theme.text,
      border: labelTone?.muted ?? theme.borderStrong,
    },
  };
  const palette = palettes[variant];
  const isDisabled = disabled || loading;
  const iconSize = size === 'lg' ? 19 : 16;

  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(isDisabled) }}
      disabled={isDisabled}
      onPress={onPress}
      haptic={haptic}
      style={[
        styles.base,
        {
          minHeight: HEIGHTS[size],
          paddingHorizontal: PADDING[size],
          backgroundColor: palette.bg,
          borderColor: palette.border ?? 'transparent',
          borderWidth: palette.border ? 1 : 0,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {icon && iconPosition === 'left' ? (
            <AppIcon name={icon} size={iconSize} color={palette.fg} />
          ) : null}
          <AppText
            variant="bodyStrong"
            color={palette.fg}
            style={size === 'sm' ? styles.smallLabel : undefined}>
            {label}
          </AppText>
          {icon && iconPosition === 'right' ? (
            <AppIcon name={icon} size={iconSize} color={palette.fg} />
          ) : null}
        </View>
      )}
    </PressableScale>
  );
}

interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  label: string;
  size?: number;
  color?: string;
  variant?: 'plain' | 'surface' | 'accent';
  /** Colours for a button placed on a label surface. */
  labelTone?: LabelTone;
  /** Fills the icon, and pops it when it turns on (e.g. the favourite star). */
  filled?: boolean;
  disabled?: boolean;
  /** Haptic weight; defaults to `light` since most icon buttons are secondary. */
  haptic?: ButtonHaptic;
}

export function IconButton({
  icon,
  onPress,
  label,
  size = TouchTarget,
  color,
  variant = 'surface',
  labelTone,
  filled = false,
  disabled,
  haptic = 'light',
}: IconButtonProps) {
  const theme = useTheme();
  const background = labelTone
    ? labelTone.line
    : { plain: 'transparent', surface: theme.surface, accent: theme.accent }[variant];
  const resolved =
    color ?? labelTone?.text ?? (variant === 'accent' ? theme.onAccent : theme.text);

  const pop = useSharedValue(1);
  const wasFilled = useRef(filled);
  useEffect(() => {
    if (filled && !wasFilled.current) {
      pop.value = withSequence(
        withTiming(1.35, { duration: Motion.press }),
        withTiming(1, { duration: Motion.change })
      );
    }
    wasFilled.current = filled;
  }, [filled, pop]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      haptic={haptic}
      scaleTo={0.92}
      style={[
        styles.iconButton,
        { width: size, height: size, backgroundColor: background },
      ]}>
      <Animated.View style={popStyle}>
        <AppIcon name={icon} size={20} color={resolved} filled={filled} strokeWidth={2} />
      </Animated.View>
    </PressableScale>
  );
}

interface Option<T> {
  label: string;
  value: T;
}

interface SegmentedControlProps<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Stretch to fill the available width. */
  stretch?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  stretch,
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  const haptics = useHaptics();

  return (
    <View
      style={[
        styles.segmentTrack,
        { backgroundColor: theme.surfaceSunken },
        stretch && styles.fullWidth,
      ]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            onPressIn={() => haptics.fire('selection')}
            style={({ pressed }) => [
              styles.segment,
              stretch && styles.flex,
              selected && { backgroundColor: theme.accent },
              pressed && !selected ? { opacity: 0.7 } : null,
            ]}>
            <AppText
              variant="small"
              color={selected ? theme.onAccent : theme.textMuted}
              style={selected ? styles.segmentLabelActive : undefined}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  iconButton: { borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  smallLabel: { fontSize: 13.5 },
  fullWidth: { alignSelf: 'stretch' },
  flex: { flex: 1 },
  segmentTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
    gap: 3,
  },
  segment: {
    minHeight: TouchTarget - 4,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentLabelActive: { fontFamily: FontFamily.sansMedium },
});
