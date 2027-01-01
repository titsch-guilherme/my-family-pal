import type { Conversation, ConversationSummary, Message } from '../domain/conversation.ts';
import type { PendingAction } from '../domain/pending-action.ts';
import type { Rating, SharedConversation } from '../domain/rating.ts';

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
  /** With the ids of a failed attempt, they take its place. */
  readonly messages: readonly [request: Message, answer: Message];
  readonly now: string;
  /** A conversation last updated before this is out of the history and takes no more requests. */
  readonly retainedAfter: string;
  /** Until when no other request of the conversation is accepted, in case this one never finishes. */
  readonly busyUntil: string;
}

export interface SentRequest {
  readonly conversationId: string;
  readonly messageId: string;
}

export type TurnStart =
  | { readonly state: 'started' | 'busy' | 'missing' }
  /** This `clientMessageId` was already received: where its answer is. */
  | ({ readonly state: 'duplicate' } & SentRequest);

export interface MessageRating {
  readonly conversationId: string;
  readonly messageId: string;
  /** Absent: without a rating from now on. */
  readonly rating?: Rating;
  /** Absent: no copy of this conversation is kept for the message, not even one sent before. */
  readonly shared?: SharedConversation;
}

/** What became of a `session_action` on the phone, which is who applies it (ADR-0065). */
export interface SessionActionReport {
  readonly conversationId: string;
  readonly messageId: string;
  readonly action: 'start' | 'log_set' | 'finish' | 'discard';
  readonly state: 'stale' | 'undone' | 'failed';
}

export interface TurnHead {
  readonly updatedAt: string;
  readonly preview?: string;
  /** What the conversation waits for from now on; its card is in the answer. */
  readonly pendingAction?: PendingAction;
}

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
  /** The account was deleted: everything kept under the person goes, not only the history (RN-IA-CONVERSA-010). Safe to repeat. */
  erase(userId: string): Promise<void>;
  /** Where the answer to this `clientMessageId` is, when it was already received. */
  findSent(userId: string, clientMessageId: string): Promise<SentRequest | undefined>;
  /** All or nothing: takes the conversation (one request at a time, RN-IA-CONVERSA-013) and writes both messages. */
  startTurn(userId: string, turn: NewTurn): Promise<TurnStart>;
  /** Writes the answer and frees the conversation; does nothing when it was deleted meanwhile. */
  finishTurn(userId: string, conversationId: string, answer: Message, head: TurnHead): Promise<void>;
  findAction(userId: string, pendingActionId: string): Promise<PendingAction | undefined>;
  /**
   * The touch of the person, all or nothing: writes `action` and `answer` as decided and clears the wait. `false` when the
   * conversation no longer waits for this action: decided before, replaced by another request, or deleted.
   */
  decideAction(userId: string, action: PendingAction, answer: Message): Promise<boolean>;
  /**
   * Outcome of a confirmed action. Does nothing when it already has one. An action that is `pending` again waits for another
   * touch, unless the conversation went on after `updatedAt`, which is what the person had on the screen.
   */
  finishAction(userId: string, action: PendingAction, answer: Message, updatedAt?: string): Promise<void>;
  /** The result card of this action shows that it was undone. Does nothing when the conversation is gone. */
  markUndone(userId: string, conversationId: string, actionId: string): Promise<void>;
  /** Does nothing when there is no such action in the answer. */
  reportAction(userId: string, report: SessionActionReport): Promise<void>;
  /** Does nothing when the message is gone. The copy goes with the conversation and with the account. */
  rate(userId: string, rating: MessageRating): Promise<void>;
  /** Does nothing when that answer is not being written. */
  requestStop(userId: string, conversationId: string, messageId: string): Promise<void>;
  /** Also `true` when the conversation was deleted. */
  stopRequested(userId: string, conversationId: string, messageId: string): Promise<boolean>;
}

export interface Clock {
  now(): Date;
}
