import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useLabel, type LabelTone } from '@/hooks/use-label';
import { useTheme } from '@/hooks/use-theme';
import { Button } from './button';
import { AppIcon, type IconName } from './icon';
import { LabelTile } from './label-card';
import { AppText } from './text';

export type DialogTone = 'danger' | 'error' | 'success' | 'info';

export interface DialogContent {
  title: string;
  message: string;
  tone: DialogTone;
  icon?: IconName;
  /** Label colour of the recipe, coffee or brew the dialog is about. */
  labelColor?: number | null;
  /** Left out when there is nothing to decide, only something to read. */
  confirmLabel?: string;
  cancelLabel: string;
}

interface DialogProps extends DialogContent {
  onConfirm: () => void;
  onCancel: () => void;
}

const TONE_ICONS: Record<DialogTone, IconName> = {
  danger: 'trash',
  error: 'alert-circle',
  success: 'check-circle',
  info: 'info',
};

/** The app's own dialog. Screens open it through `useDialog()`. */
export function Dialog({
  title,
  message,
  tone,
  icon = TONE_ICONS[tone],
  labelColor,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: DialogProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const label = useLabel(labelColor);

  const toneColors: Record<DialogTone, Pick<LabelTone, 'bg' | 'text'>> = {
    danger: { bg: theme.dangerSoft, text: theme.danger },
    error: { bg: theme.dangerSoft, text: theme.danger },
    success: { bg: theme.accentSoft, text: theme.success },
    info: { bg: theme.accentSoft, text: theme.text },
  };
  const tile = labelColor == null ? { ...label, ...toneColors[tone] } : label;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <View style={styles.root}>
        {/* Hidden from screen readers: the cancel button does the same. */}
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          style={[styles.backdrop, { backgroundColor: theme.overlay }]}
          onPress={onCancel}
        />
        <Animated.View
          accessibilityViewIsModal
          entering={SlideInDown.duration(Motion.change).easing(Easing.out(Easing.cubic))}
          style={[
            styles.panel,
            {
              backgroundColor: theme.surface,
              paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.sm,
            },
          ]}>
          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.tile}>
              <LabelTile label={tile}>
                <AppIcon name={icon} size={22} color={tile.text} />
              </LabelTile>
            </View>
            <AppText variant="h2" accessibilityRole="header">
              {title}
            </AppText>
            <AppText variant="body" tone="muted">
              {message}
            </AppText>
          </ScrollView>
          <View style={styles.actions}>
            {confirmLabel ? (
              <Button
                label={confirmLabel}
                variant="danger"
                size="lg"
                fullWidth
                onPress={onConfirm}
                // The provider pulses once the choice is made, not on touch-down.
                haptic="none"
              />
            ) : null}
            <Button
              label={cancelLabel}
              variant={confirmLabel ? 'secondary' : 'primary'}
              size="lg"
              fullWidth
              onPress={onCancel}
              haptic="light"
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  panel: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '86%',
    paddingTop: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xxl,
  },
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { gap: Spacing.xs },
  tile: { alignSelf: 'flex-start', marginBottom: Spacing.md },
  actions: { gap: Spacing.sm },
});
