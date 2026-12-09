import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { usePlannedMeals } from './use-planned-meals.ts';

/** Página placeholder do módulo menu. */
export function MenuPage() {
  const { data, isPending, isError } = usePlannedMeals();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="menu-title" className="mfp-stack">
      <h1 id="menu-title" className="mfp-text-h1">
        {tr('Cardápio', 'Menu')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Cardápio semanal da família. (esqueleto)', "The family's weekly menu. (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Cardápio da semana vazio', "This week's menu is empty")} tone="alimentacao" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
