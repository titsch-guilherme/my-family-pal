import { Card, EmptyState } from '@mfp/ui';
import { useDayHighlights } from './use-day-highlights.ts';

/** Página placeholder do módulo home. */
export function HomePage() {
  const { data, isPending, isError } = useDayHighlights();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="home-title" className="mfp-stack">
      <h1 id="home-title" className="mfp-text-h1">
        Início
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Painel do dia da família. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Nada planejado para hoje" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
