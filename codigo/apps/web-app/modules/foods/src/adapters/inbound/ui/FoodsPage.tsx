import { Card, EmptyState } from '@mfp/ui';
import { useFoods } from './use-foods.ts';

/** Página placeholder do módulo foods. */
export function FoodsPage() {
  const { data, isPending, isError } = useFoods();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="foods-title" className="mfp-stack">
      <h1 id="foods-title" className="mfp-text-h1">
        Alimentos
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Catálogo de alimentos e macros por membro. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Nenhum alimento cadastrado" tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
