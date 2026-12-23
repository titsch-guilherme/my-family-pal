import type { Conversation, Message, MessagePart } from './conversation.ts';

/** How long a confirmation waits for the touch (RN-IA-LIMITES-007). */
export const CONFIRMATION_MS = 5 * 60_000;

/** One command of a service, exactly as it goes out after the touch. */
export interface PendingCommand {
  readonly service: string;
  readonly name: string;
  readonly body: Readonly<Record<string, unknown>>;
}

/** What the card shows. Built by the system from the action and the services, never by the model (ADR-0056 §3). */
export interface ConfirmationSummary {
  readonly level: 'simple' | 'reinforced';
  readonly titleKey: string;
  readonly titleParams?: Readonly<Record<string, string>>;
  readonly details: ReadonlyArray<{ readonly labelKey: string; readonly value: string }>;
  readonly consequenceKey?: string;
  readonly confirmLabelKey: string;
  readonly target?: { readonly memberId: string; readonly displayName: string };
}

/** An action the model proposed and only a touch of the person sends out. */
export interface ActionDraft {
  readonly tool: string;
  readonly command: PendingCommand;
  readonly summary: ConfirmationSummary;
}

export interface PendingAction {
  readonly pendingActionId: string;
  readonly conversationId: string;
  readonly messageId: string;
  readonly familyId: string;
  readonly tool: string;
  readonly command: PendingCommand;
  readonly expiresAt: string;
  /** `confirmed`: the person touched the button and the command is going out; `done` and `failed`: it has an outcome. */
  readonly state: 'pending' | 'cancelled' | 'confirmed' | 'done' | 'failed';
  readonly confirmedAt?: string;
}

export const confirmationCard = (pendingActionId: string, summary: ConfirmationSummary, actor: string, expiresAt: string): MessagePart => ({
  type: 'confirmation',
  pendingActionId,
  ...summary,
  actor,
  state: 'pending',
  expiresAt,
});

export const isExpired = (expiresAt: unknown, now: Date): boolean => typeof expiresAt !== 'string' || Date.parse(expiresAt) <= now.getTime();

/**
 * The cards as they are now. A pending one is stored once and never rewritten when time passes or another request
 * arrives: only the one the conversation still waits for, and in time, can be touched (RN-IA-LIMITES-007).
 */
export const currentCards = ({ messages, pendingActionId }: Pick<Conversation, 'messages' | 'pendingActionId'>, now: Date): Message[] => {
  const current = (part: MessagePart): MessagePart => {
    if ((part.type !== 'confirmation' && part.type !== 'proposal') || part.state !== 'pending') return part;
    if (isExpired(part.expiresAt, now)) return { ...part, state: 'expired' };
    return part.pendingActionId === pendingActionId ? part : { ...part, state: 'superseded' };
  };
  return messages.map((message) => ({ ...message, parts: message.parts.map(current) }));
};

/** The message with the card of this action in another state, and whatever is added after it. */
export const withCard = (message: Message, pendingActionId: string, state: 'confirmed' | 'cancelled'): Message => ({
  ...message,
  parts: message.parts.map((part) => (part.type === 'confirmation' && part.pendingActionId === pendingActionId ? { ...part, state } : part)),
});
