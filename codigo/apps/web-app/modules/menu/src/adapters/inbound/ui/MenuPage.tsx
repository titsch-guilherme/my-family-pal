import { Card, EmptyState } from '@mfp/ui';
import { usePlannedMeals } from './use-planned-meals.ts';

/** Página placeholder do módulo menu. */
export function MenuPage() {
  const { data, isPending, isError } = usePlannedMeals();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="menu-title" className="mfp-stack">
      <h1 id="menu-title" className="mfp-text-h1">
        Cardápio
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Cardápio semanal da família. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Cardápio da semana vazio" tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
