import type { Chosen } from './choice.ts';
import type { Made } from './made-before.ts';
import type { Rating } from './rating.ts';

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

/** Data of the services on a card (RF-IA-CONVERSA-016). The system writes it, never the model (RN-IA-CONVERSA-021). */
export interface ViewCard extends MessagePart {
  readonly type: 'view_card';
  readonly kind: 'day_summary' | 'week_menu' | 'todays_workout' | 'exercise_guide' | 'workout_summary' | 'measure_trend';
  readonly title: string;
  readonly subtitle?: string;
  readonly stats?: ReadonlyArray<{ readonly labelKey: string; readonly value: string; readonly goal?: string; readonly ratio?: number; readonly tone?: string }>;
}

export interface Message {
  readonly messageId: string;
  readonly role: 'user' | 'assistant';
  /** UTC, ISO 8601. */
  readonly createdAt: string;
  readonly state: 'complete' | 'streaming' | 'interrupted' | 'failed' | 'not_sent';
  readonly inputMode?: 'text' | 'voice';
  readonly rating?: Rating;
  readonly parts: readonly MessagePart[];
  /** This request was a touch on a button. Never sent to the apps: the button shows it. */
  readonly choice?: Chosen;
  /** Stored while a confirmed action goes out: past this time, whoever was executing it is gone. Never sent to the apps. */
  readonly executingUntil?: string;
  /** The content filter refused this answer or its request: the model must not read either again. Never sent to the apps. */
  readonly filtered?: true;
  /** This answer failed after changing something: asking again does not take its place. Never sent to the apps. */
  readonly changed?: true;
  /** What the assistant changed, or proposed, in this answer: the model reads it, and the same is not made again on its own (DIV-2814). Never sent to the apps. */
  readonly made?: readonly Made[];
}

export interface ConversationSummary {
  readonly conversationId: string;
  readonly title: string;
  /** Time of the last message (UTC, ISO 8601): orders the list and starts the retention. */
  readonly updatedAt: string;
  readonly preview?: string;
}

export interface Conversation extends ConversationSummary {
  /** The action waiting for a touch, when there is one: another request, a touch or a deletion clears it. */
  readonly pendingActionId?: string;
  /** Oldest first. */
  readonly messages: readonly Message[];
}

/** Conversations last updated at or before this instant are out of the history, even if still stored. */
export const retentionCutoff = (now: Date): string => new Date(now.getTime() - RETENTION_DAYS * DAY_MS).toISOString();

export const isRetained = (updatedAt: string, now: Date): boolean => updatedAt > retentionCutoff(now);

/** Most messages `QRY-GetConversation` returns: the newest ones. */
export const MAX_MESSAGES = 200;
/** Most parts of a message in the same contract. */
export const MAX_PARTS = 40;

const TITLE_LENGTH = 60;
const PREVIEW_LENGTH = 120;

/** By character, not by UTF-16 unit, so an emoji is never cut in half. */
const start = (text: string, length: number): string => {
  const line = [...text.replace(/\s+/g, ' ').trim()];
  let out = '';
  for (const character of line) {
    if (out.length + character.length > length) break;
    out += character;
  }
  return out.trimEnd();
};

/** Start of the first request (RN-IA-CONVERSA-012). */
export const titleOf = (firstRequest: string): string => start(firstRequest, TITLE_LENGTH);

export const previewOf = (message: Message): string | undefined => {
  const text = message.parts.find((part) => part.type === 'text')?.text;
  return typeof text === 'string' ? start(text, PREVIEW_LENGTH) || undefined : undefined;
};

/**
 * The last request and its answer, when it failed with nothing to show for it and the same is asked again: the new attempt
 * takes their place. An attempt that did part of it stays, with its cards.
 */
export const attemptToReplace = (messages: readonly Message[], text: string): { readonly request: Message; readonly answer: Message } | undefined => {
  const [request, answer] = messages.slice(-2);
  if (request?.role !== 'user' || answer?.state !== 'failed' || answer.changed || !answer.parts.every(({ type }) => type === 'text' || type === 'notice')) return undefined;
  const [asked, ...others] = request.parts;
  return asked?.type === 'text' && asked.text === text && others.length === 0 ? { request, answer } : undefined;
};

/** Longer than any request can take: whoever was answering is gone and nothing else will arrive. */
const ABANDONED_AFTER_MS = 3 * 60_000;

export const closeAbandoned = (messages: readonly Message[], now: Date): Message[] =>
  messages.map((message) =>
    message.state === 'streaming' && now.getTime() - Date.parse(message.createdAt) > ABANDONED_AFTER_MS ? { ...message, state: 'interrupted' } : message,
  );
