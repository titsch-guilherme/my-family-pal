import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { useRecipes } from './use-recipes.ts';

/** Página placeholder do módulo recipes. */
export function RecipesPage() {
  const { data, isPending, isError } = useRecipes();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="recipes-title" className="mfp-stack">
      <h1 id="recipes-title" className="mfp-text-h1">
        {tr('Receitas', 'Recipes')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Receitas da família. (esqueleto)', "The family's recipes. (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Nenhuma receita ainda', "No recipes yet")} tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
