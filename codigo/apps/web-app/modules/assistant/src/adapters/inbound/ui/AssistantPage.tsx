import { tr } from '@mfp/web-navigation';
import { Card, EmptyState } from '@mfp/ui';
import { useAssistantSuggestions } from './use-assistant-suggestions.ts';

/** Página placeholder do módulo assistant. */
export function AssistantPage() {
  const { data, isPending, isError } = useAssistantSuggestions();
  if (isPending) return <p role="status">{tr('Carregando…', 'Loading…')}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={tr('Não foi possível carregar', "Couldn't load")} />;
  return (
    <section aria-labelledby="assistant-title" className="mfp-stack">
      <h1 id="assistant-title" className="mfp-text-h1">
        {tr('Assistente', 'Assistant')}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{tr('Assistente da família (chat e confirmações). (esqueleto)', "The family's assistant (chat and confirmations). (skeleton)")}</p>
      {data.length === 0 ? (
        <EmptyState title={tr('Sem sugestões agora', "No suggestions right now")} tone="assistente" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
