import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Motion } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import type { HapticLevel } from '@/utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Fired on press-in. `none` when the handler gives its own feedback. */
  haptic?: HapticLevel | 'none';
  /** Size while held. Large surfaces need less to read as pressed. */
  scaleTo?: number;
}

/** Pressable that settles slightly under the finger and buzzes on touch-down. */
export function PressableScale({
  children,
  style,
  haptic = 'selection',
  scaleTo = 0.98,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const haptics = useHaptics();
  const held = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - held.value * (1 - scaleTo) }],
    opacity: (disabled ? 0.45 : 1) - held.value * 0.1,
  }));
  const settle = (to: number) => {
    held.value = withTiming(to, { duration: Motion.press, easing: Easing.out(Easing.quad) });
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        settle(1);
        // On touch-down, not on release: the buzz belongs to the touch itself,
        // ahead of whatever feedback the action gives afterwards.
        if (haptic !== 'none') haptics.fire(haptic);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        settle(0);
        onPressOut?.(event);
      }}
      style={[style, animated]}>
      {children}
    </AnimatedPressable>
  );
}
