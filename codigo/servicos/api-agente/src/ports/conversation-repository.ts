import type { Conversation, ConversationSummary, Message } from '../domain/conversation.ts';

export interface ConversationPage {
  readonly items: readonly ConversationSummary[];
  readonly nextCursor?: string;
}

/** One request of the person, and the answer about to be written. */
export interface NewTurn {
  readonly conversationId: string;
  /** Present only when the request starts a conversation. */
  readonly title?: string;
  readonly clientMessageId: string;
  readonly messages: readonly [request: Message, answer: Message];
  readonly now: string;
  /** A conversation last updated before this is out of the history and takes no more requests. */
  readonly retainedAfter: string;
  /** Until when no other request of the conversation is accepted, in case this one never finishes. */
  readonly busyUntil: string;
}

export type TurnStart =
  | { readonly state: 'started' | 'busy' | 'missing' }
  /** This `clientMessageId` was already received: where its answer is. */
  | { readonly state: 'duplicate'; readonly conversationId: string; readonly messageId: string };

/**
 * Conversations of one person. Every operation takes the owner, so nobody reaches someone else's history
 * (RN-IA-CONVERSA-010).
 */
export interface ConversationRepository {
  /** Newest first; only conversations updated after `updatedAfter`. Throws `ValidationError` on a malformed cursor. */
  list(userId: string, options: { readonly updatedAfter: string; readonly limit: number; readonly cursor?: string }): Promise<ConversationPage>;
  /** With the newest `lastMessages` messages. */
  find(userId: string, conversationId: string, lastMessages?: number): Promise<Conversation | undefined>;
  /** Removes the conversation and its messages; does nothing when it does not exist. */
  delete(userId: string, conversationId: string): Promise<void>;
  deleteAll(userId: string): Promise<void>;
  /** All or nothing: takes the conversation (one request at a time, RN-IA-CONVERSA-013) and writes both messages. */
  startTurn(userId: string, turn: NewTurn): Promise<TurnStart>;
  /** Writes the answer and frees the conversation; does nothing when it was deleted meanwhile. */
  finishTurn(userId: string, conversationId: string, answer: Message, head: { readonly updatedAt: string; readonly preview?: string }): Promise<void>;
  /** Does nothing when that answer is not being written. */
  requestStop(userId: string, conversationId: string, messageId: string): Promise<void>;
  /** Also `true` when the conversation was deleted. */
  stopRequested(userId: string, conversationId: string, messageId: string): Promise<boolean>;
}

export interface Clock {
  now(): Date;
}
