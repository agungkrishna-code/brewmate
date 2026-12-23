import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Radius, Spacing } from '@/constants/theme';
import type { LabelTone } from '@/hooks/use-label';

interface LabelCardProps {
  label: LabelTone;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Solid block in a recipe's or coffee's label colour. */
export function LabelCard({ label, children, style }: LabelCardProps) {
  return <View style={[styles.card, { backgroundColor: label.bg }, style]}>{children}</View>;
}

interface LabelTileProps {
  label: LabelTone;
  children: ReactNode;
  size?: number;
}

/** Small colour tile that identifies a coffee, brew, grinder or article in a list. */
export function LabelTile({ label, children, size = 48 }: LabelTileProps) {
  return (
    <View style={[styles.tile, { minWidth: size, minHeight: size, backgroundColor: label.bg }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, padding: Spacing.xl },
  tile: {
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
