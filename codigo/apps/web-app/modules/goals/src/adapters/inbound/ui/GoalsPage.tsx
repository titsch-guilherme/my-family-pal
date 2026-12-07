import { Card, EmptyState } from '@mfp/ui';
import { useGoals } from './use-goals.ts';

/** Página placeholder do módulo goals. */
export function GoalsPage() {
  const { data, isPending, isError } = useGoals();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="goals-title" className="mfp-stack">
      <h1 id="goals-title" className="mfp-text-h1">
        Objetivos
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Objetivos e progresso. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Nenhum objetivo definido" tone="saude" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
