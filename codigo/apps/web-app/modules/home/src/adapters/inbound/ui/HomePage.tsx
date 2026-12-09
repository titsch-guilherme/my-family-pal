import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { useDayHighlights } from './use-day-highlights.ts';

/** Página placeholder do módulo home. */
export function HomePage() {
  const { data, isPending, isError } = useDayHighlights();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="home-title" className="mfp-stack">
      <h1 id="home-title" className="mfp-text-h1">
        {tr('Início', 'Home')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Painel do dia da família. (esqueleto)', "The family's daily dashboard. (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Nada planejado para hoje', "Nothing planned for today")} />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
