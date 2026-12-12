import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { Card, EmptyState } from '@mfp/ui';
import { useWorkouts } from './use-workouts.ts';
import { t } from './texts.ts';

/** Página placeholder do módulo workouts. */
export function WorkoutsPage() {
  const { data, isPending, isError } = useWorkouts();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="workouts-title" className="mfp-screen__body">
      <h1 id="workouts-title" className="mfp-text-h1">
        {t.nav.workouts}
      </h1>
      <DestinationSectionNav />
      <p className="mfp-text-body-sm mfp-text-secondary">{t.workouts.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.workouts.empty} tone="saude" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
