import { EmptyState } from '@/components/common/empty-state';
import { TextField } from '@/components/common/field';
import { AppIcon } from '@/components/common/icon';
import { PressableScale } from '@/components/common/pressable-scale';
import { StackScreen } from '@/components/common/screen';
import { AppText } from '@/components/common/text';
import { draftFromCatalog, searchCatalog, type CatalogGrinder } from '@/constants/grinder-catalog';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useDialog } from '@/contexts/dialog-context';
import { useSettings } from '@/contexts/settings-context';
import { useDatabase } from '@/hooks/use-database';
import { useHaptics } from '@/hooks/use-haptics';
import { useTranslation } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { createGrinder } from '@/services/grinders';
import { formatRange } from '@/utils/grinder';
import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

/** Catalogue entries under their brand, brands from A to Z. */
function groupByBrand(entries: CatalogGrinder[]): [brand: string, entries: CatalogGrinder[]][] {
  const groups = new Map<string, CatalogGrinder[]>();
  for (const entry of entries) {
    groups.set(entry.brand, [...(groups.get(entry.brand) ?? []), entry]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

export default function NewGrinderScreen() {
  const theme = useTheme();
  const haptics = useHaptics();
  const dialog = useDialog();
  const db = useDatabase();
  const { lang, t } = useTranslation();
  const { setLastGrinderId } = useSettings();
  const [query, setQuery] = useState('');
  // A second tap before the screen closes would add the grinder twice.
  const adding = useRef(false);

  const groups = useMemo(() => groupByBrand(searchCatalog(query)), [query]);

  const add = async (entry: CatalogGrinder) => {
    if (adding.current) return;
    adding.current = true;
    try {
      const id = await createGrinder(db, draftFromCatalog(entry));
      await setLastGrinderId(id);
      haptics.success();
      router.back();
    } catch (caught) {
      adding.current = false;
      haptics.error();
      dialog.notify({
        title: t.grinder.saveError,
        message: caught instanceof Error ? caught.message : t.timer.tryAgain,
        tone: 'error',
      });
    }
  };

  return (
    <StackScreen title={t.grinder.newTitle} subtitle={t.grinder.newSubtitle}>
      <TextField
        label={t.grinder.searchLabel}
        value={query}
        onChangeText={setQuery}
        placeholder={t.grinder.searchPlaceholder}
        prefixIcon="search"
        autoCapitalize="none"
        maxLength={40}
      />

      <PressableScale
        accessibilityLabel={t.grinder.otherTitle}
        onPress={() => router.push('/grinders/custom')}
        style={[styles.other, { backgroundColor: theme.surface }]}>
        <AppIcon name="edit" size={18} color={theme.textMuted} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{t.grinder.otherTitle}</AppText>
          <AppText variant="caption" tone="muted">
            {t.grinder.otherDesc}
          </AppText>
        </View>
        <AppIcon name="chevron-right" size={18} color={theme.textMuted} />
      </PressableScale>

      {groups.length === 0 ? (
        <View style={styles.group}>
          <EmptyState
            compact
            icon="disc"
            title={t.grinder.noMatchTitle}
            description={t.grinder.noMatchDesc}
          />
        </View>
      ) : null}

      {groups.map(([brand, entries]) => (
        <View key={brand} style={styles.group}>
          <AppText variant="h3" style={styles.brand}>
            {brand}
          </AppText>
          <View style={[styles.card, { backgroundColor: theme.surface }]}>
            {entries.map((entry, index) => {
              const range = entry.range
                ? formatRange(entry.unit, entry.range[0], entry.range[1], lang)
                : null;
              const detail = range
                ? `${range} · ${entry.source === 'maker' ? t.grinder.makerShort : t.grinder.testedShort}`
                : t.grinder.noPublishedRange;
              return (
                <PressableScale
                  key={entry.slug}
                  accessibilityLabel={`${brand} ${entry.name}, ${detail}`}
                  onPress={() => add(entry)}
                  haptic="none"
                  style={[
                    styles.row,
                    index > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.border,
                    },
                  ]}>
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong">{entry.name}</AppText>
                    <AppText variant="caption" tone="muted" tabular>
                      {detail}
                    </AppText>
                  </View>
                  <AppIcon name="plus" size={18} color={theme.accent} />
                </PressableScale>
              );
            })}
          </View>
        </View>
      ))}
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  other: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    marginTop: Spacing.lg,
  },
  group: { marginTop: Spacing.xxl },
  brand: { marginBottom: Spacing.sm },
  card: { borderRadius: Radius.md, paddingHorizontal: Spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: TouchTarget,
    paddingVertical: Spacing.md,
  },
  flex: { flex: 1 },
});
