import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { Card, EmptyState } from '@mfp/ui';
import { useRecipes } from './use-recipes.ts';
import { t } from './texts.ts';

/** Placeholder page of the recipes module. */
export function RecipesPage() {
  const { data, isPending, isError } = useRecipes();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="recipes-title" className="mfp-screen__body">
      <h1 id="recipes-title" className="mfp-text-h1">
        {t.nav.recipes}
      </h1>
      <DestinationSectionNav />
      <p className="mfp-text-body-sm mfp-text-secondary">{t.recipes.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.recipes.empty} tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
