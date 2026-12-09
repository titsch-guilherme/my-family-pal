import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { useFoods } from './use-foods.ts';

/** Página placeholder do módulo foods. */
export function FoodsPage() {
  const { data, isPending, isError } = useFoods();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="foods-title" className="mfp-stack">
      <h1 id="foods-title" className="mfp-text-h1">
        {tr('Alimentos', 'Foods')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Catálogo de alimentos e macros por membro. (esqueleto)', "Food catalog and macros per member. (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Nenhum alimento cadastrado', "No foods yet")} tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
