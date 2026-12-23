import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Radius, Spacing } from '@/constants/theme';
import { useTranslation } from '@/hooks/use-language';
import type { LabelTone } from '@/hooks/use-label';
import { useTheme } from '@/hooks/use-theme';
import { IconButton } from './button';
import { AppText } from './text';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  /** Applies the standard horizontal page padding. */
  padded?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  /** Fixed footer rendered outside the scroll view (e.g. a primary action). */
  footer?: ReactNode;
  /** Colours the status bar area to match a `LabelHeader` at the top. */
  label?: LabelTone;
}

export function Screen({
  children,
  scroll = true,
  padded = true,
  contentStyle,
  style,
  footer,
  label,
}: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);

  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        padded && styles.padded,
        {
          paddingBottom:
            insets.bottom + Spacing.xxl + (footer ? footerHeight : 0),
        },
        contentStyle,
      ]}>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padded && styles.padded, contentStyle]}>{children}</View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[{ flex: 1, backgroundColor: theme.bg }, style]}>
      {/* Every screen sets its own bar style: the one mounted last wins. */}
      <StatusBar style={(label ? label.isDark : theme.mode === 'dark') ? 'light' : 'dark'} />
      <View style={{ height: insets.top, backgroundColor: label?.bg }} />
      {content}
      {footer ? (
        <View
          onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
          style={{ paddingBottom: Math.max(insets.bottom, Spacing.sm) }}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

interface LabelHeaderProps {
  label: LabelTone;
  children: ReactNode;
  /** Actions on the right of the back button. */
  actions?: ReactNode;
}

/** Full-width header in a recipe's or coffee's colour. Pair with `Screen label`. */
export function LabelHeader({ label, children, actions }: LabelHeaderProps) {
  const { t } = useTranslation();
  return (
    <View style={[styles.labelHeader, { backgroundColor: label.bg }]}>
      <View style={styles.navRow}>
        <IconButton
          icon="chevron-left"
          label={t.common.back}
          labelTone={label}
          onPress={() => router.back()}
          haptic="selection"
        />
        <View style={styles.flex} />
        {actions}
      </View>
      {children}
    </View>
  );
}

interface StackScreenProps extends Omit<ScreenProps, 'children' | 'label'> {
  title: string;
  subtitle?: string;
  children: ReactNode;
  right?: ReactNode;
  onBack?: () => void;
}

export function StackScreen({
  title,
  subtitle,
  children,
  right,
  onBack,
  ...screen
}: StackScreenProps) {
  const { t } = useTranslation();

  return (
    <Screen {...screen}>
      <View style={styles.navRow}>
        <IconButton
          icon="chevron-left"
          label={t.common.back}
          onPress={onBack ?? (() => router.back())}
          haptic="selection"
        />
        <View style={styles.flex} />
        {right ? <View>{right}</View> : null}
      </View>
      <View style={styles.titleBlock}>
        <AppText variant="display">{title}</AppText>
        {subtitle ? (
          <AppText variant="small" tone="muted" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { paddingHorizontal: Spacing.lg },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.md },
  labelHeader: {
    marginHorizontal: -Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  titleBlock: { paddingTop: Spacing.lg, paddingBottom: Spacing.xl },
  subtitle: { marginTop: Spacing.xs },
});
