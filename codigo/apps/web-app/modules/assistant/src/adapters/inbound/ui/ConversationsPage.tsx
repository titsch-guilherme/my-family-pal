// Conversas (approved prototype assistente-ia/HistoricoConversas): the person's own conversations, to go on with or to
// delete (RF-IA-CONVERSA-009).

import { Button, Dialog, EmptyState, IconButton, iconButtonClass, Screen, TopBar, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { BACK, Glyph, HISTORY, PLUS, TRASH } from './Glyph.tsx';
import { moment } from './labels.ts';
import { t } from './texts.ts';
import { useConversations, useDeleteConversations } from './use-talk.ts';
import './assistant.css';

export function ConversationsPage() {
  const { talk } = useAssistantDependencies();
  const { data: list, isPending, isLoadingError, refetch } = useConversations();
  const { mutate, isPending: deleting } = useDeleteConversations();
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  /** What the open dialog is about to delete. */
  const [asking, setAsking] = useState<{ readonly conversationId?: string }>();

  const startNew = () => {
    talk.restart();
    void navigate(routes.assistant.root());
  };
  const resume = async (conversationId: string) => {
    try {
      // The one on the screen is already there, maybe with an answer still arriving.
      if (talk.current().conversationId !== conversationId) await talk.resume(conversationId);
      await navigate(routes.assistant.root());
    } catch {
      snackbar({ text: navigator.onLine ? t.common.loadError : t.assistant.offline });
    }
  };
  const confirmDelete = () => {
    mutate(asking?.conversationId, {
      onSuccess: () => asking?.conversationId && snackbar({ text: t.assistant.history.deleted }),
      onError: () => snackbar({ text: navigator.onLine ? t.assistant.error.failed : t.assistant.offline }),
      onSettled: () => setAsking(undefined),
    });
  };

  const retention = <p className="ast-note">{t.assistant.history.retention}</p>;
  const one = asking?.conversationId !== undefined;
  return (
    <Screen
      centered
      gap={4}
      topBar={
        <TopBar
          large
          title={t.assistant.history.title}
          navigation={
            <Link className={iconButtonClass('outline')} to={routes.assistant.root()} aria-label={t.common.back}>
              <Glyph d={BACK} />
            </Link>
          }
          actions={
            <IconButton label={t.assistant.newConversation} onClick={startNew}>
              <Glyph d={PLUS} />
            </IconButton>
          }
        />
      }
      overlays={
        <Dialog
          open={asking !== undefined}
          title={one ? t.assistant.history.deleteTitle : t.assistant.history.deleteAllTitle}
          body={t.assistant.history.deleteBody}
          onClose={() => setAsking(undefined)}
          actions={
            <>
              <Button variant="text" onClick={() => setAsking(undefined)}>
                {t.assistant.confirm.cancel}
              </Button>
              <Button variant="danger" busy={deleting} onClick={confirmDelete}>
                {one ? t.assistant.history.deleteConfirm : t.assistant.history.deleteAllConfirm}
              </Button>
            </>
          }
        />
      }
    >
      {list === undefined ? (
        isLoadingError || !online ? (
          <EmptyState
            role="alert"
            title={online ? t.common.loadError : t.assistant.offline}
            actions={
              <Button variant="outline" onClick={() => void refetch()}>
                {t.assistant.retry}
              </Button>
            }
          />
        ) : isPending ? (
          <p role="status">{t.common.loading}</p>
        ) : null
      ) : list.length === 0 ? (
        <>
          <EmptyState
            className="ast-greeting"
            tone="assistente"
            illustration={<Glyph d={HISTORY} />}
            title={t.assistant.history.empty}
            body={t.assistant.history.emptyBody}
            actions={
              <Button onClick={startNew}>{t.assistant.newConversation}</Button>
            }
          />
          {retention}
        </>
      ) : (
        <>
          <ul className="mfp-list mfp-list--divided ast-list">
            {list.map(({ conversationId, title, updatedAt }) => (
              <li key={conversationId} className="ast-row">
                <button type="button" className="mfp-list-item" onClick={() => void resume(conversationId)}>
                  <span className="mfp-list-item__content">
                    <span className="mfp-list-item__title">{title}</span>
                    <span className="mfp-list-item__meta">{moment(updatedAt)}</span>
                  </span>
                </button>
                <IconButton label={t.assistant.history.delete} aria-description={title} onClick={() => setAsking({ conversationId })}>
                  <Glyph d={TRASH} />
                </IconButton>
              </li>
            ))}
          </ul>
          <div className="ast-foot">
            {retention}
            <Button variant="text" className="ast-delete-all" onClick={() => setAsking({})}>
              {t.assistant.history.deleteAll}
            </Button>
          </div>
        </>
      )}
    </Screen>
  );
}
