import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { useWorkouts } from './use-workouts.ts';

/** Página placeholder do módulo workouts. */
export function WorkoutsPage() {
  const { data, isPending, isError } = useWorkouts();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="workouts-title" className="mfp-stack">
      <h1 id="workouts-title" className="mfp-text-h1">
        {tr('Treinos', 'Workouts')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Exercícios e treinos. (esqueleto)', "Exercises and workouts. (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Nenhum treino planejado', "No workouts planned")} tone="saude" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
