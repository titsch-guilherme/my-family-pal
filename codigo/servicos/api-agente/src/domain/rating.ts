import type { Message, MessagePart } from './conversation.ts';

export type Rating = 'helped' | 'not_helped';
export type RatingReason = 'not_understood' | 'wrong_information' | 'unrequested_action' | 'other';

/** How long the team can read a conversation the person chose to send (IA-P-20). */
export const SHARED_MS = 30 * 24 * 60 * 60_000;

/** Messages of it that are kept, up to the one that was rated. */
export const SHARED_MESSAGES = 40;

/** Copy of a conversation, made only when the person asks for it. */
export interface SharedConversation {
  readonly conversationId: string;
  /** The answer that did not help. */
  readonly messageId: string;
  readonly reason?: RatingReason;
  readonly messages: ReadonlyArray<{ readonly role: Message['role']; readonly createdAt: string; readonly parts: readonly MessagePart[] }>;
  readonly expiresAt: string;
}

export const canBeRated = ({ role, state }: Message): boolean => role === 'assistant' && state === 'complete';

export const sharedFrom = (conversationId: string, messages: readonly Message[], messageId: string, reason: RatingReason | undefined, now: Date): SharedConversation => ({
  conversationId,
  messageId,
  ...(reason ? { reason } : {}),
  messages: messages
    .slice(0, messages.findIndex((each) => each.messageId === messageId) + 1)
    .slice(-SHARED_MESSAGES)
    .map(({ role, createdAt, parts }) => ({ role, createdAt, parts })),
  expiresAt: new Date(now.getTime() + SHARED_MS).toISOString(),
});
