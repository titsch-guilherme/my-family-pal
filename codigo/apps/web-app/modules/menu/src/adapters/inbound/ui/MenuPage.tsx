import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { Card, EmptyState } from '@mfp/ui';
import { usePlannedMeals } from './use-planned-meals.ts';
import { t } from './texts.ts';

/** Placeholder page of the menu module. */
export function MenuPage() {
  const { data, isPending, isError } = usePlannedMeals();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="menu-title" className="mfp-screen__body">
      <h1 id="menu-title" className="mfp-text-h1">
        {t.nav.menu}
      </h1>
      <DestinationSectionNav />
      <p className="mfp-text-body-sm mfp-text-secondary">{t.menu.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.menu.empty} tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
