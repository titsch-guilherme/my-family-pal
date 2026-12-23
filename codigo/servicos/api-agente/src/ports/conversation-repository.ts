import type { Conversation, ConversationSummary } from '../domain/conversation.ts';

export interface ConversationPage {
  readonly items: readonly ConversationSummary[];
  readonly nextCursor?: string;
}

/**
 * Conversations of one person. Every operation takes the owner, so nobody reaches someone else's history
 * (RN-IA-CONVERSA-010).
 */
export interface ConversationRepository {
  /** Newest first; only conversations updated after `updatedAfter`. Throws `ValidationError` on a malformed cursor. */
  list(userId: string, options: { readonly updatedAfter: string; readonly limit: number; readonly cursor?: string }): Promise<ConversationPage>;
  find(userId: string, conversationId: string): Promise<Conversation | undefined>;
  /** Removes the conversation and its messages; does nothing when it does not exist. */
  delete(userId: string, conversationId: string): Promise<void>;
  deleteAll(userId: string): Promise<void>;
}

export interface Clock {
  now(): Date;
}
