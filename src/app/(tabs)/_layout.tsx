import { AppIcon, type IconName } from '@/components/common/icon';
import { FontFamily, Motion, Radius } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const theme = useTheme();
  const haptics = useHaptics();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenListeners={{
        // Selection tick on tab switches, matching the other navigation taps.
        tabPress: () => haptics.fire('selection'),
      }}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.bg },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 68 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontFamily: FontFamily.sansMedium,
          fontSize: 12,
        },
        tabBarIconStyle: styles.icon,
        animation: 'fade',
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.home,
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="brew"
        options={{
          title: t.tabs.brew,
          tabBarIcon: ({ focused }) => <TabIcon name="timer" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: t.tabs.recipes,
          tabBarIcon: ({ focused }) => <TabIcon name="book-open" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="grinder"
        options={{
          title: t.tabs.grinder,
          tabBarIcon: ({ focused }) => <TabIcon name="disc" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: t.tabs.journal,
          tabBarIcon: ({ focused }) => <TabIcon name="notebook-pen" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

/** Material-style active indicator: a pill that opens behind the selected icon. */
function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  const theme = useTheme();
  const active = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    active.value = withTiming(focused ? 1 : 0, { duration: Motion.change });
  }, [active, focused]);
  const pill = useAnimatedStyle(() => ({
    opacity: active.value,
    transform: [{ scaleX: 0.6 + active.value * 0.4 }],
  }));

  return (
    <View style={styles.icon}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.pill, { backgroundColor: theme.accent }, pill]} />
      <AppIcon
        name={name}
        size={21}
        strokeWidth={focused ? 2.1 : 1.8}
        color={focused ? theme.onAccent : theme.tabInactive}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { width: 56, height: 32, alignItems: 'center', justifyContent: 'center' },
  pill: { borderRadius: Radius.pill },
});
