import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { Card, EmptyState } from '@mfp/ui';
import { useFoods } from './use-foods.ts';
import { t } from './texts.ts';

/** Placeholder page of the foods module. */
export function FoodsPage() {
  const { data, isPending, isError } = useFoods();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="foods-title" className="mfp-screen__body">
      <h1 id="foods-title" className="mfp-text-h1">
        {t.nav.foods}
      </h1>
      <DestinationSectionNav />
      <p className="mfp-text-body-sm mfp-text-secondary">{t.foods.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.foods.empty} tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
