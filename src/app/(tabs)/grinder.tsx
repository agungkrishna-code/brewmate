import { IconButton } from '@/components/common/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { GuideLink } from '@/components/common/guide-link';
import { Screen } from '@/components/common/screen';
import { SectionHeader } from '@/components/common/section';
import { AppText } from '@/components/common/text';
import { GrinderCard } from '@/components/grinder/grinder-card';
import { GrindSettingRow } from '@/components/grinder/grind-setting-row';
import { GrindSettingSheet } from '@/components/grinder/grind-setting-sheet';
import { getDisclaimers } from '@/constants/defaults';
import { Spacing } from '@/constants/theme';
import { useDialog } from '@/contexts/dialog-context';
import { useDatabase, useFocusedQuery } from '@/hooks/use-database';
import { useTranslation } from '@/hooks/use-language';
import { listBeans } from '@/services/beans';
import { deleteGrindSetting, listGrindSettings, listGrinders } from '@/services/grinders';
import { listRecipeSummaries } from '@/services/recipes';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

export default function GrinderScreen() {
  const db = useDatabase();
  const dialog = useDialog();
  const { lang, t } = useTranslation();
  const disclaimers = getDisclaimers(lang);
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data, loading, error, reload } = useFocusedQuery(async (database) => {
    const [grinders, settings, beans, recipes] = await Promise.all([
      listGrinders(database),
      listGrindSettings(database),
      listBeans(database),
      listRecipeSummaries(database),
    ]);
    return { grinders, settings, beans, recipes };
  });

  const grinders = useMemo(() => data?.grinders ?? [], [data]);
  const settings = useMemo(() => data?.settings ?? [], [data]);

  const lastByGrinder = useMemo(() => {
    const map = new Map<string, (typeof settings)[number]>();
    for (const setting of settings) {
      if (!map.has(setting.grinderProfileId)) map.set(setting.grinderProfileId, setting);
    }
    return map;
  }, [settings]);

  const confirmDelete = async (id: string) => {
    const confirmed = await dialog.confirm({
      title: t.grinder.deleteSettingTitle,
      message: t.grinder.deleteSettingMsg,
      confirmLabel: t.common.delete,
    });
    if (!confirmed) return;
    await deleteGrindSetting(db, id);
    reload();
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <AppText variant="display">{t.grinder.title}</AppText>
          <AppText variant="small" tone="muted" style={styles.subtitle}>
            {t.grinder.subtitle}
          </AppText>
        </View>
        <IconButton
          icon="plus"
          label={t.grinder.addCustomA11y}
          variant="accent"
          onPress={() => router.push('/grinders/new')}
        />
      </View>

      {error && !data ? (
        <View style={styles.section}>
          <ErrorState message={error} onRetry={reload} />
        </View>
      ) : loading && !data ? (
        <LoadingState label={t.grinder.loading} />
      ) : grinders.length === 0 ? (
        <View style={styles.section}>
          <EmptyState
            icon="disc"
            title={t.grinder.emptyTitle}
            description={t.grinder.emptyDesc}
            actionLabel={t.grinder.chooseFromList}
            actionVariant="accent"
            onAction={() => router.push('/grinders/new')}
          />
        </View>
      ) : (
        <>
          <View style={styles.cards}>
            {grinders.map((grinder) => (
              <GrinderCard
                key={grinder.id}
                grinder={grinder}
                lastSetting={lastByGrinder.get(grinder.id) ?? null}
                onPress={() => router.push(`/grinders/${grinder.id}`)}
              />
            ))}
          </View>

          <View style={styles.section}>
            <SectionHeader
              title={t.grinder.savedSettings}
              subtitle={t.grinder.savedSettingsSub}
              actionLabel={t.common.add}
              onAction={() => setSheetOpen(true)}
            />
            {settings.length > 0 ? (
              <View style={styles.list}>
                {settings.map((setting) => (
                  <GrindSettingRow
                    key={setting.id}
                    setting={setting}
                    grinder={grinders.find((item) => item.id === setting.grinderProfileId)}
                    onDelete={() => confirmDelete(setting.id)}
                    showGrinder
                  />
                ))}
              </View>
            ) : (
              <EmptyState
                compact
                icon="bookmark"
                title={t.grinder.nothingSavedTitle}
                description={t.grinder.nothingSavedDesc}
                actionLabel={t.common.save}
                onAction={() => setSheetOpen(true)}
              />
            )}
          </View>
        </>
      )}

      <GuideLink
        title={t.grinder.guideTitle}
        description={t.grinder.guideSub}
        accessibilityLabel={t.grinder.guideA11y}
        href="/guide/grinder-calibration"
      />

      <AppText variant="caption" tone="faint" style={styles.disclaimer}>
        {disclaimers.grinder}
      </AppText>

      <GrindSettingSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSaved={reload}
        grinders={grinders}
        beans={data?.beans ?? []}
        recipes={data?.recipes ?? []}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingTop: Spacing.lg,
  },
  subtitle: { marginTop: Spacing.xs },
  cards: { gap: Spacing.md, marginTop: Spacing.xl },
  section: { marginTop: Spacing.xxxl },
  list: { gap: Spacing.sm },
  disclaimer: { marginTop: Spacing.lg },
  flex: { flex: 1 },
});
