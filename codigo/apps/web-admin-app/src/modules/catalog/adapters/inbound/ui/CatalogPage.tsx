import { EmptyState } from '@mfp/ui';
import { useQuery } from '@tanstack/react-query';
import { useCatalogUseCases } from '../../../di/catalog-dependencies.tsx';

export function CatalogPage() {
  const { getCatalogOverview } = useCatalogUseCases();
  const { data, error, isPending } = useQuery({ queryKey: ['catalog', 'overview'], queryFn: ({ signal }) => getCatalogOverview({ signal }) });

  return (
    <section aria-labelledby="catalog-title">
      <h1 id="catalog-title" className="mfp-text-title">
        Catálogo base
      </h1>
      {isPending ? (
        <p role="status">Carregando…</p>
      ) : error ? (
        <EmptyState role="alert" tone="danger" title="Não foi possível carregar o catálogo" />
      ) : (
        <p>
          {data.foodCount} alimentos, {data.recipeCount} receitas, {data.pendingReviewCount} aguardando revisão.
        </p>
      )}
      <EmptyState title="Curadoria em construção" body="A gestão do catálogo base (RF-BKO-CATBASE) será implementada nas próximas iterações." />
    </section>
  );
}
