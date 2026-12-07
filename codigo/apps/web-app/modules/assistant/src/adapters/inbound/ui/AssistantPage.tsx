import { Card, EmptyState } from '@mfp/ui';
import { useAssistantSuggestions } from './use-assistant-suggestions.ts';

/** Página placeholder do módulo assistant. */
export function AssistantPage() {
  const { data, isPending, isError } = useAssistantSuggestions();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="assistant-title" className="mfp-stack">
      <h1 id="assistant-title" className="mfp-text-h1">
        Assistente
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Assistente da família (chat e confirmações). (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Sem sugestões agora" tone="assistente" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
