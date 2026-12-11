import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { Card, EmptyState } from '@mfp/ui';
import { useGoals } from './use-goals.ts';
import { t } from './texts.ts';

/** Página placeholder do módulo goals. */
export function GoalsPage() {
  const { data, isPending, isError } = useGoals();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="goals-title" className="mfp-screen__body">
      <h1 id="goals-title" className="mfp-text-h1">
        {t.nav.goals}
      </h1>
      <DestinationSectionNav />
      <p className="mfp-text-body-sm mfp-text-secondary">{t.goals.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.goals.empty} tone="saude" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
