// Ações do assistente (approved prototype assistente-ia/AcoesDoAssistente): what the assistant did, tried or was refused on
// behalf of the person (RF-IA-LIMITES-013).

import { Badge, EmptyState, ListItemContent, listItemClass, Screen, TopBar, type BadgeTone } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { AssistantAction } from '../../../domain/assistant-gateway.ts';
import { Glyph, LIST } from './Glyph.tsx';
import { BackTo, NotLoaded } from './inner-screen.tsx';
import { moment } from './labels.ts';
import { t } from './texts.ts';
import { useAssistantActions } from './use-talk.ts';
import './assistant.css';

const TONES: Readonly<Record<AssistantAction['outcome'], BadgeTone>> = { done: 'success', declined: 'warning', failed: 'danger', cancelled: 'neutral' };

function lineOf({ occurredAt, target, requestedBy, confirmation, client }: AssistantAction): string {
  const parts = [target && t.assistant.for(target.displayName), moment(occurredAt), requestedBy && t.assistant.actions.requestedBy(requestedBy)];
  // Someone else's request was confirmed by who asked, not by who reads the list.
  if (confirmation === 'confirmed' && !requestedBy) parts.push(t.assistant.actions.confirmedByYou);
  if (client) parts.push(t.assistant.actions.viaClient(client.name));
  return parts.filter(Boolean).join(' · ');
}

export function ActionsPage() {
  const { data: list, isLoadingError, refetch } = useAssistantActions();
  return (
    <Screen centered gap={4} topBar={<TopBar large title={t.assistant.actions.title} navigation={<BackTo to={routes.assistant.conversations()} />} />}>
      {list === undefined ? (
        <NotLoaded failed={isLoadingError} onRetry={() => void refetch()} />
      ) : list.length === 0 ? (
        <EmptyState className="ast-greeting" tone="assistente" illustration={<Glyph d={LIST} />} title={t.assistant.actions.empty} body={t.assistant.actions.emptyBody} />
      ) : (
        <>
          <p className="ast-note">{t.assistant.actions.period}</p>
          <ul className="mfp-list mfp-list--divided ast-list">
            {list.map((action) => (
              <li key={action.actionId}>
                <div className={listItemClass()}>
                  <ListItemContent
                    title={action.summary}
                    meta={lineOf(action)}
                    trailing={action.undone ? <Badge>{t.assistant.actions.undone}</Badge> : <Badge tone={TONES[action.outcome]}>{t.assistant.actions[action.outcome]}</Badge>}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Screen>
  );
}
