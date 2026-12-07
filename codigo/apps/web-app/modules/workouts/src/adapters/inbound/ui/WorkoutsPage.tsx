import { Card, EmptyState } from '@mfp/ui';
import { useWorkouts } from './use-workouts.ts';

/** Página placeholder do módulo workouts. */
export function WorkoutsPage() {
  const { data, isPending, isError } = useWorkouts();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="workouts-title" className="mfp-stack">
      <h1 id="workouts-title" className="mfp-text-h1">
        Treinos
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Exercícios e treinos. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Nenhum treino planejado" tone="saude" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
