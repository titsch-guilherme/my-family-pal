import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { retryRead } from '@mfp/web-networking';
import { refreshMemberPreferences } from '@mfp/web-navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import type { Talk } from '../../../application/talk.ts';
import { NotInFamilyError, type AssistantStart, type ConversationSummary, type McpAccess } from '../../../domain/assistant-gateway.ts';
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

const MCP = ['assistant', 'mcp'] as const;

/** Whether the person may connect another AI app, and what is connected. Read again on every visit: the team may have changed it. */
export function useMcpAccess() {
  const { gateway } = useAssistantDependencies();
  return useQuery({ queryKey: MCP, queryFn: ({ signal }) => gateway.mcpAccess({ signal }), staleTime: 0 });
}

export type McpChange = { readonly accept: number } | { readonly disconnect: string } | { readonly allow: string } | { readonly refuse: string } | 'withdraw';

/** Shows the change once the service accepted it, and reads again: also after a refusal, which may be the access that ended. */
export function useChangeMcp() {
  const { gateway } = useAssistantDependencies();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (change: McpChange) => {
      if (change === 'withdraw') return gateway.withdrawMcpNotice();
      if ('accept' in change) return gateway.acceptMcpNotice(change.accept);
      if ('allow' in change) return gateway.allowMcpClient(change.allow);
      return 'refuse' in change ? gateway.refuseMcpClient(change.refuse) : gateway.disconnectMcpClient(change.disconnect);
    },
    networkMode: 'always',
    onSuccess: async (_, change) => {
      await cache.cancelQueries({ queryKey: MCP });
      cache.setQueryData<McpAccess>(MCP, (before) => before && changed(before, change));
    },
    onSettled: () => void cache.invalidateQueries({ queryKey: MCP }),
  });
}

function changed(before: McpAccess, change: McpChange): McpAccess {
  if (before.access !== 'granted') return before;
  const { currentVersion } = before.notice;
  if (change === 'withdraw') return { ...before, notice: { currentVersion }, clients: [], requests: [] };
  if ('accept' in change) return { ...before, notice: { currentVersion, acceptedVersion: change.accept, acceptedAt: new Date().toISOString() } };
  if ('disconnect' in change) return { ...before, clients: before.clients.filter(({ connectionId }) => connectionId !== change.disconnect) };
  const answered = 'allow' in change ? change.allow : change.refuse;
  const request = before.requests?.find(({ connectionId }) => connectionId === answered);
  const requests = before.requests?.filter((other) => other !== request) ?? [];
  if (!request || !('allow' in change)) return { ...before, requests };
  return { ...before, requests, clients: [{ connectionId: request.connectionId, name: request.name, connectedAt: request.requestedAt }, ...before.clients] };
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
