/** Days without new messages after which a conversation leaves the history (RN-IA-CONVERSA-010, RNF-PRIV-007). */
export const RETENTION_DAYS = 90;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Typed parts of a message (ADR-0056); the fields of each type are in the `GetConversation` contract. */
export type MessagePartType =
  | 'text'
  | 'attachment'
  | 'tool_status'
  | 'result_card'
  | 'confirmation'
  | 'proposal'
  | 'choice'
  | 'device_action'
  | 'view_card'
  | 'session_action'
  | 'notice';

export interface MessagePart {
  readonly type: MessagePartType;
  readonly [field: string]: unknown;
}

export interface Message {
  readonly messageId: string;
  readonly role: 'user' | 'assistant';
  /** UTC, ISO 8601. */
  readonly createdAt: string;
  readonly state: 'complete' | 'streaming' | 'interrupted' | 'failed' | 'not_sent';
  readonly inputMode?: 'text' | 'voice';
  readonly rating?: 'helped' | 'not_helped';
  readonly parts: readonly MessagePart[];
}

export interface ConversationSummary {
  readonly conversationId: string;
  readonly title: string;
  /** Time of the last message (UTC, ISO 8601): orders the list and starts the retention. */
  readonly updatedAt: string;
  readonly preview?: string;
}

export interface Conversation extends ConversationSummary {
  /** Oldest first. */
  readonly messages: readonly Message[];
}

/** Conversations last updated at or before this instant are out of the history, even if still stored. */
export const retentionCutoff = (now: Date): string => new Date(now.getTime() - RETENTION_DAYS * DAY_MS).toISOString();

export const isRetained = (updatedAt: string, now: Date): boolean => updatedAt > retentionCutoff(now);

const closePart = (part: MessagePart): MessagePart =>
  (part.type === 'confirmation' || part.type === 'proposal') && part.state === 'pending' ? { ...part, state: 'expired' } : part;

/** A reopened conversation shows its pending confirmations and proposals as closed (RN-IA-CONVERSA-012). */
export const closePendingCards = (messages: readonly Message[]): Message[] =>
  messages.map((message) => ({ ...message, parts: message.parts.map(closePart) }));
