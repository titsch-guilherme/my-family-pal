import { Card, EmptyState } from '@mfp/ui';
import { useRecipes } from './use-recipes.ts';

/** Página placeholder do módulo recipes. */
export function RecipesPage() {
  const { data, isPending, isError } = useRecipes();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="recipes-title" className="mfp-stack">
      <h1 id="recipes-title" className="mfp-text-h1">
        Receitas
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Receitas da família. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Nenhuma receita ainda" tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
