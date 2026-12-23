import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AppIcon } from './icon';
import { PressableScale } from './pressable-scale';
import { AppText } from './text';

interface GuideLinkProps {
  title: string;
  description: string;
  accessibilityLabel: string;
  href: Href;
}

/** Row at the end of a screen that leads to the matching guide article. */
export function GuideLink({ title, description, accessibilityLabel, href }: GuideLinkProps) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      onPress={() => router.push(href)}
      style={[styles.row, { backgroundColor: theme.surfaceSunken }]}>
      <AppIcon name="book-open" size={20} color={theme.text} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" tone="muted">
          {description}
        </AppText>
      </View>
      <AppIcon name="chevron-right" size={18} color={theme.textMuted} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xxxl,
    padding: Spacing.lg,
    borderRadius: Radius.md,
  },
  text: { flex: 1, gap: 2 },
});
