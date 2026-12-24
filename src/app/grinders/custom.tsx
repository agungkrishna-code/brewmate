import { EmptyState, ErrorState, LoadingState } from '@/components/common/empty-state';
import { StackScreen } from '@/components/common/screen';
import { GrinderForm } from '@/components/grinder/grinder-form';
import { useQuery } from '@/hooks/use-database';
import { useTranslation } from '@/hooks/use-language';
import { getGrinder } from '@/services/grinders';
import { router, useLocalSearchParams } from 'expo-router';

/** Adds a grinder by hand, or edits an existing one when opened with an `id`. */
export default function CustomGrinderScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, loading, error, reload } = useQuery(
    async (db) => (id ? getGrinder(db, id) : null),
    id
  );

  if (!id) return <GrinderForm />;
  if (data) return <GrinderForm grinder={data} />;

  return (
    <StackScreen title={t.grinder.editTitle}>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <LoadingState label={t.grinder.loadingSingle} />
      ) : (
        <EmptyState
          icon="alert-circle"
          title={t.grinder.notFoundTitle}
          description={t.grinder.notFoundDesc}
          actionLabel={t.grinder.backToGrinders}
          onAction={() => router.replace('/grinder')}
        />
      )}
    </StackScreen>
  );
}
