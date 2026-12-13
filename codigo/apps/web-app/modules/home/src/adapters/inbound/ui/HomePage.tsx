import { Card, EmptyState } from '@mfp/ui';
import { useDayHighlights } from './use-day-highlights.ts';
import { t } from './texts.ts';

/** Placeholder page of the home module. */
export function HomePage() {
  const { data, isPending, isError } = useDayHighlights();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="home-title" className="mfp-screen__body">
      <h1 id="home-title" className="mfp-text-h1">
        {t.nav.home}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{t.home.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.home.empty} />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
