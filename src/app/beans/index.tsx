import { BeanRow } from '@/components/beans/bean-row';
import { IconButton } from '@/components/common/button';
import { Chip, ChipRow } from '@/components/common/chip';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { GuideLink } from '@/components/common/guide-link';
import { StackScreen } from '@/components/common/screen';
import { Spacing } from '@/constants/theme';
import { useFocusedQuery } from '@/hooks/use-database';
import { useTranslation } from '@/hooks/use-language';
import { listBeans } from '@/services/beans';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

export default function BeansScreen() {
  const { t } = useTranslation();
  const [showArchived, setShowArchived] = useState(false);
  const { data, loading, error, reload } = useFocusedQuery(async (db) =>
    listBeans(db, { includeArchived: true })
  );

  const beans = data ?? [];
  const active = beans.filter((bean) => !bean.isArchived);
  const archived = beans.filter((bean) => bean.isArchived);

  return (
    <StackScreen
      title={t.beans.title}
      subtitle={t.beans.activeSubtitle(active.length)}
      right={
        <IconButton
          icon="plus"
          label={t.beans.addCoffee}
          variant="accent"
          onPress={() => router.push('/beans/new')}
        />
      }>
      {error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <LoadingState label={t.beans.loading} />
      ) : (
        <>
          <ChipRow>
            <Chip
              label={t.beans.activeChip(active.length)}
              selected={!showArchived}
              onPress={() => setShowArchived(false)}
            />
            <Chip
              label={t.beans.archivedChip(archived.length)}
              selected={showArchived}
              onPress={() => setShowArchived(true)}
            />
          </ChipRow>

          <View style={styles.list}>
            {showArchived ? (
              archived.length > 0 ? (
                archived.map((bean) => (
                  <BeanRow
                    key={bean.id}
                    bean={bean}
                    onPress={() => router.push(`/beans/${bean.id}`)}
                  />
                ))
              ) : (
                <EmptyState
                  compact
                  icon="archive"
                  title={t.beans.nothingArchivedTitle}
                  description={t.beans.nothingArchivedDesc}
                />
              )
            ) : active.length > 0 ? (
              active.map((bean) => (
                <BeanRow
                  key={bean.id}
                  bean={bean}
                  onPress={() => router.push(`/beans/${bean.id}`)}
                />
              ))
            ) : (
              <EmptyState
                icon="coffee"
                title={t.beans.emptyTitle}
                description={t.beans.emptyDesc}
                actionLabel={t.beans.addCoffee}
                onAction={() => router.push('/beans/new')}
              />
            )}
          </View>
        </>
      )}

      <GuideLink
        title={t.beans.guideTitle}
        description={t.beans.guideSub}
        accessibilityLabel={t.beans.guideA11y}
        href="/guide/beans-and-freshness"
      />
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.sm, marginTop: Spacing.lg },
  flex: { flex: 1 },
});
