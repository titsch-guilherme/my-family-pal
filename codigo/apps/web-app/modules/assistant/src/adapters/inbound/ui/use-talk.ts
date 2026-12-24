import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { retryRead } from '@mfp/web-networking';
import { refreshMemberPreferences } from '@mfp/web-navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import type { Talk } from '../../../application/talk.ts';
import { NotInFamilyError, type AssistantStart, type ConversationSummary } from '../../../domain/assistant-gateway.ts';
import { doneIn, type Conversation } from '../../../domain/conversation.ts';

/** Time between readings while the service still has something to finish. */
const READ_AGAIN_MS = 3_000;
/** While a limit or a pause holds the field, how often to see whether it is over (RF-IA-CONVERSA-018). */
const CHECK_AGAIN_MS = 60_000;
/** The reads of the services follow a change a moment later (CQRS). */
const CAUGHT_UP_MS = 3_000;

export const isBlocked = (start: AssistantStart | undefined): boolean => start?.availability === 'paused' || start?.availability === 'limit_reached';

export function useAssistantStart() {
  const { gateway } = useAssistantDependencies();
  // Read again on every visit: the limit, a pause or the person's role may have changed.
  return useQuery({
    queryKey: ['assistant', 'start'],
    queryFn: ({ signal }) => gateway.start({ signal }),
    staleTime: 0,
    // Right after joining a family, the service may not have heard of the person yet (see `retryLateMember`).
    retry: (failures, error) => (error instanceof NotInFamilyError ? failures < 3 : retryRead(failures, error)),
    refetchInterval: ({ state }) => (isBlocked(state.data) ? CHECK_AGAIN_MS : false),
  });
}

const CONVERSATIONS = ['assistant', 'conversations'] as const;

export function useConversations() {
  const { gateway } = useAssistantDependencies();
  return useQuery({ queryKey: CONVERSATIONS, queryFn: ({ signal }) => gateway.conversations({ signal }), staleTime: 0 });
}

export function useAssistantActions() {
  const { gateway } = useAssistantDependencies();
  return useQuery({ queryKey: ['assistant', 'actions'], queryFn: ({ signal }) => gateway.actions({ signal }), staleTime: 0 });
}

/** Deletes one conversation, or all of them without an id. The one on the screen goes away with them. */
export function useDeleteConversations() {
  const { gateway, talk } = useAssistantDependencies();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string | undefined) => (conversationId ? gateway.deleteConversation(conversationId) : gateway.deleteAllConversations()),
    networkMode: 'always',
    onSuccess: async (_, conversationId) => {
      if (!conversationId || talk.current().conversationId === conversationId) talk.restart();
      await cache.cancelQueries({ queryKey: CONVERSATIONS });
      cache.setQueryData<readonly ConversationSummary[]>(CONVERSATIONS, (list = []) => (conversationId ? list.filter((item) => item.conversationId !== conversationId) : []));
    },
  });
}

/**
 * What the assistant did reaches the other screens: they read again when opened, and the language and the units, which are
 * of the whole app, right away and once more when the reads have caught up.
 */
export function useEffectsOf(conversation: Conversation): void {
  const cache = useQueryClient();
  const done = doneIn(conversation);
  useEffect(() => {
    if (!done) return;
    const refresh = () => {
      void cache.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'assistant' });
      void refreshMemberPreferences().catch(() => undefined);
    };
    refresh();
    // Goes on when the person leaves the screen: it is about the others.
    setTimeout(refresh, CAUGHT_UP_MS);
  }, [done, cache]);
}

/** The conversation on the screen. After a cut or a stop, it is read again from the service as soon as there is a connection. */
export function useTalk(online: boolean): { readonly talk: Talk; readonly conversation: Conversation } {
  const { talk } = useAssistantDependencies();
  const conversation = useSyncExternalStore(talk.subscribe, talk.current);
  const pending = online && conversation.outdated === true && conversation.conversationId !== undefined;
  useEffect(() => {
    if (!pending) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let left = false;
    const read = async () => {
      await talk.reload().catch(() => undefined);
      if (!left) timer = setTimeout(() => void read(), READ_AGAIN_MS);
    };
    void read();
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [pending, talk]);
  return { talk, conversation };
}
