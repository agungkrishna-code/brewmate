import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Motion } from '@/constants/theme';
import type { LabelTone } from '@/hooks/use-label';
import { pourProfile, type ProfileBlock } from '@/services/brewing/timeline';
import type { TimelineStage } from '@/types';

interface PourProfileProps {
  stages: TimelineStage[];
  label: LabelTone;
  height: number;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}

/** A recipe's shape: how high the scale should read, stage by stage, over time. */
export function PourProfile({ stages, label, height, gap = 2, style }: PourProfileProps) {
  return (
    <View style={[styles.row, { height, gap }, style]} {...HIDDEN}>
      {pourProfile(stages).map((block, index) => (
        <View
          key={index}
          style={[
            styles.block,
            {
              flexGrow: block.width,
              height: `${block.height * 100}%`,
              backgroundColor: label.profile,
              opacity: block.kind === 'drawdown' ? 0.45 : 1,
            },
          ]}
        />
      ))}
    </View>
  );
}

interface LiveProfileProps extends PourProfileProps {
  /** Elapsed brew time; leaves the profile solid when omitted. */
  elapsedS?: number;
}

/** Profile that eases to a new shape and fills from the left as the brew runs. */
export function LiveProfile({ stages, label, height, gap = 3, elapsedS, style }: LiveProfileProps) {
  return (
    <View style={[styles.row, { height, gap }, style]} {...HIDDEN}>
      {pourProfile(stages).map((block, index) => {
        const stage = stages[index];
        const duration = Math.max(0.001, stage.endS - stage.startS);
        const filled =
          elapsedS == null ? 1 : Math.min(1, Math.max(0, (elapsedS - stage.startS) / duration));
        return (
          <LiveBlock key={index} block={block} filled={filled} timed={elapsedS != null} label={label} />
        );
      })}
    </View>
  );
}

function LiveBlock({
  block,
  filled,
  timed,
  label,
}: {
  block: ProfileBlock;
  filled: number;
  timed: boolean;
  label: LabelTone;
}) {
  const tall = useSharedValue(block.height);
  const fill = useSharedValue(filled);

  useEffect(() => {
    tall.value = withTiming(block.height, {
      duration: Motion.change,
      easing: Easing.out(Easing.cubic),
    });
  }, [block.height, tall]);

  // The clock hands over a new value every 200 ms; easing linearly between
  // two readings hides the steps without ever running ahead of the clock.
  useEffect(() => {
    fill.value = withTiming(filled, { duration: 200, easing: Easing.linear });
  }, [fill, filled]);

  const shape = useAnimatedStyle(() => ({ height: `${tall.value * 100}%` }));
  const progress = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <Animated.View style={[styles.block, { flexGrow: block.width }, shape]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: label.profile, opacity: 0.38 }]} />
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: timed ? label.text : label.profile,
            opacity: !timed && block.kind === 'drawdown' ? 0.12 : 1,
          },
          progress,
        ]}
      />
    </Animated.View>
  );
}

// The numbers are always written out next to the drawing.
const HIDDEN = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  block: { flexBasis: 0, minHeight: 3, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%' },
});
