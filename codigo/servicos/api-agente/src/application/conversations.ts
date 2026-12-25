import { NotFoundError } from '@mfp/service-kit/errors';
import { closeAbandoned, isRetained, MAX_MESSAGES, retentionCutoff, type Message } from '../domain/conversation.ts';
import { currentCards } from '../domain/pending-action.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationPage, ConversationRepository } from '../ports/conversation-repository.ts';

const DEFAULT_PAGE_SIZE = 20;

export interface ConversationDeps {
  readonly conversations: ConversationRepository;
  readonly clock: Clock;
}

export interface ConversationView {
  readonly conversationId: string;
  readonly title: string;
  readonly messages: readonly Message[];
}

/**
 * History of the person of the chat (RF-IA-CONVERSA-009). It needs a session but not a family: who left the family, or
 * has the assistant paused, still sees and deletes their own conversations.
 */
export const createConversationHandlers = ({ conversations, clock }: ConversationDeps) => ({
  /** QRY-ListConversations. */
  list: (caller: Caller, params: { readonly cursor?: string; readonly limit?: number }): Promise<ConversationPage> =>
    conversations.list(caller.userId, {
      updatedAfter: retentionCutoff(clock.now()),
      limit: params.limit ?? DEFAULT_PAGE_SIZE,
      ...(params.cursor ? { cursor: params.cursor } : {}),
    }),

  /** QRY-GetConversation: same answer for a missing, expired or someone else's conversation. */
  get: async (caller: Caller, params: { readonly conversationId: string }): Promise<ConversationView> => {
    const found = await conversations.find(caller.userId, params.conversationId, MAX_MESSAGES);
    const now = clock.now();
    if (!found || !isRetained(found.updatedAt, now)) throw new NotFoundError('Conversation not found.', 'conversation-not-found');
    return { conversationId: found.conversationId, title: found.title, messages: closeAbandoned(currentCards(found, now), now).map(({ filtered: _filtered, choice: _choice, changed: _changed, ...message }) => message) };
  },

  /** CMD-StopResponse (RN-IA-CONVERSA-014): stopping an answer that already ended is fine. */
  stop: async (caller: Caller, params: { readonly conversationId: string; readonly messageId: string }): Promise<{ readonly ok: true }> => {
    await conversations.requestStop(caller.userId, params.conversationId, params.messageId);
    return { ok: true };
  },

  /** CMD-DeleteConversation: idempotent by nature. The record of actions is separate and stays (RN-IA-LIMITES-010). */
  delete: async (caller: Caller, params: { readonly conversationId: string }): Promise<{ readonly ok: true }> => {
    await conversations.delete(caller.userId, params.conversationId);
    return { ok: true };
  },

  /** CMD-DeleteAllConversations. */
  deleteAll: async (caller: Caller): Promise<{ readonly ok: true }> => {
    await conversations.deleteAll(caller.userId);
    return { ok: true };
  },
});

export type ConversationHandlers = ReturnType<typeof createConversationHandlers>;
