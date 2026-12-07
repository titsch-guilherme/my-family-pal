import { EmptyState } from '@mfp/ui';
import { useQuery } from '@tanstack/react-query';
import { useAssistantMonitoringUseCases } from '../../../di/assistant-monitoring-dependencies.tsx';

export function AssistantMonitoringPage() {
  const { getAssistantActivity } = useAssistantMonitoringUseCases();
  const { data, error, isPending } = useQuery({
    queryKey: ['assistant-monitoring', 'activity'],
    queryFn: ({ signal }) => getAssistantActivity({ signal }),
  });

  return (
    <section aria-labelledby="assistant-monitoring-title">
      <h1 id="assistant-monitoring-title" className="mfp-text-title">
        Monitoramento do assistente
      </h1>
      {isPending ? (
        <p role="status">Carregando…</p>
      ) : error ? (
        <EmptyState role="alert" tone="danger" title="Não foi possível carregar a atividade" />
      ) : (
        <p>
          Últimas 24 h: {data.actionsCount} ações, {data.rejectedCount} recusadas, {data.confirmationsPendingCount} confirmações pendentes.
        </p>
      )}
      <EmptyState title="Auditoria em construção" body="O monitoramento detalhado (RF-BKO-ASSIST) será implementado nas próximas iterações." />
    </section>
  );
}
