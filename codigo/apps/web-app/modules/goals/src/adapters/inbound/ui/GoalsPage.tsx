import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { useGoals } from './use-goals.ts';

/** Página placeholder do módulo goals. */
export function GoalsPage() {
  const { data, isPending, isError } = useGoals();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="goals-title" className="mfp-stack">
      <h1 id="goals-title" className="mfp-text-h1">
        {tr('Objetivos', 'Goals')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Objetivos e progresso. (esqueleto)', "Goals and progress. (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Nenhum objetivo definido', "No goals set")} tone="saude" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
