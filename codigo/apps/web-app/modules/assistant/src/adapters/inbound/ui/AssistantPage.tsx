import { Card, EmptyState } from '@mfp/ui';
import { useAssistantSuggestions } from './use-assistant-suggestions.ts';
import { t } from './texts.ts';

/** Placeholder page of the assistant module. */
export function AssistantPage() {
  const { data, isPending, isError } = useAssistantSuggestions();
  if (isPending) return <p role="status">{t.common.loading}</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  return (
    <section aria-labelledby="assistant-title" className="mfp-screen__body">
      <h1 id="assistant-title" className="mfp-text-h1">
        {t.nav.assistant}
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">{t.assistant.skeletonBody}</p>
      {data.length === 0 ? (
        <EmptyState title={t.assistant.empty} tone="assistente" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
