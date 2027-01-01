import { withChosen } from './choice.ts';
import type { ChatRole } from './suggestions.ts';
import type { Conversation, Message, MessagePart } from './conversation.ts';

/** How long a confirmation waits for the touch (RN-IA-LIMITES-007). */
export const CONFIRMATION_MS = 5 * 60_000;

/** How long a proposal waits (RN-IA-PLANOS-006). */
export const PROPOSAL_MS = 30 * 60_000;

/** One command of a service, exactly as it goes out after the touch. */
export interface PendingCommand {
  readonly service: string;
  readonly name: string;
  readonly body: Readonly<Record<string, unknown>>;
  /** What the person asked for in it, one by one, in words: the service says which ones it could not meet. */
  readonly requests?: readonly string[];
  /** Where the id of what another step of the action created goes in the body: it only exists after the touch. */
  readonly fills?: ReadonlyArray<{ readonly path: ReadonlyArray<string | number>; readonly step: number }>;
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

/** At most this many changes in one card (RN-IA-LIMITES-013). */
export const MAX_CHANGES = 20;

/** With more than this in one request, even what needs no confirmation is confirmed as a list (RN-IA-LIMITES-013). */
export const MAX_DIRECT_CHANGES = 5;

/** One change of the card. */
export interface ActionStep {
  readonly tool: string;
  readonly command: PendingCommand;
  /** The change in one line, in the language of the person. */
  readonly line: string;
  /** The same for the record of actions, when `line` has a value that must not be there (RN-IA-LIMITES-015). */
  readonly record?: string;
  readonly level: ConfirmationSummary['level'];
  /** Who it is about, when it is about someone. */
  readonly target?: ConfirmationSummary['target'];
  /** Only of a proposal: takes it back when a later step is not made (ADR-0054 §5). */
  readonly undo?: PendingCommand;
}

/** An action the model proposed and only a touch of the person sends out. */
export interface ActionDraft {
  readonly step: ActionStep;
  readonly summary: ConfirmationSummary;
  /** Whose restrictions the card tells, besides the target. */
  readonly mentions?: ReadonlyArray<NonNullable<ConfirmationSummary['target']>>;
}

/** Something the assistant put together, for the person to review before it is saved (ADR-0054). Written by the system. */
export interface ProposalContent {
  readonly kind: 'workout_plan' | 'meal_log' | 'recipe';
  readonly title: string;
  readonly subtitle?: string;
  readonly target?: ConfirmationSummary['target'];
  readonly items: ReadonlyArray<{ readonly title: string; readonly detail?: string; readonly flag?: 'default_measure' | 'not_found' | 'no_quantity' | 'restriction'; readonly lines?: readonly string[] }>;
  readonly total?: string;
  readonly noticeKey?: string;
  readonly noticeEmphasis?: boolean;
  /** `false`: something in it has to be solved first, and a touch saves nothing. */
  readonly saveEnabled: boolean;
}

export interface ProposalDraft {
  /** The exact commands of the card, in order: all of them are made, or none (ADR-0054 §5). */
  readonly steps: readonly ActionStep[];
  readonly content: ProposalContent;
  /** Where it is, once saved. */
  readonly link: ProposalLink;
  /** What the model asked for, to make an adjustment from it. */
  readonly asked: Readonly<Record<string, unknown>>;
}

/** `createdBy`: the step that creates what it opens. */
export type ProposalLink = SavedLink | (Pick<SavedLink, 'destination'> & { readonly createdBy: number });

export interface SavedLink {
  readonly destination: string;
  readonly entityId?: string;
}

/** One change has its own card. Several become a list, with the highest level among them (RF-IA-LIMITES-011). */
export const summaryOf = (drafts: readonly ActionDraft[]): ConfirmationSummary => {
  const [first] = drafts;
  if (first && drafts.length === 1) return first.summary;
  const consequenceKey = drafts.find(({ summary }) => summary.consequenceKey)?.summary.consequenceKey;
  return {
    level: drafts.some(({ summary }) => summary.level === 'reinforced') ? 'reinforced' : 'simple',
    titleKey: 'assistant.confirm.title.batch',
    titleParams: { count: String(drafts.length) },
    details: drafts.map(({ step }) => ({ labelKey: 'assistant.confirm.label.change', value: step.line })),
    ...(consequenceKey ? { consequenceKey } : {}),
    confirmLabelKey: 'assistant.confirm.confirm',
  };
};

export interface PendingAction {
  readonly pendingActionId: string;
  readonly conversationId: string;
  readonly messageId: string;
  readonly familyId: string;
  /** Whose name it is in, as they were when it was proposed. */
  readonly actor: { readonly memberId: string; readonly displayName: string; readonly role: ChatRole };
  /** Sent out in this order, until the first that fails. */
  readonly steps: readonly ActionStep[];
  readonly expiresAt: string;
  /** `confirmed`: the person touched the button and the command is going out; `done` and `failed`: it has an outcome. */
  readonly state: 'pending' | 'cancelled' | 'confirmed' | 'done' | 'failed';
  readonly confirmedAt?: string;
  /** Only of a proposal. */
  readonly proposal?: Pick<ProposalContent, 'kind' | 'saveEnabled'> & Pick<ProposalDraft, 'link' | 'asked'>;
  /** Times it was taken back after a failure: what is sent again is another command, with another key. */
  readonly undoneTimes?: number;
}

export const confirmationCard = (pendingActionId: string, summary: ConfirmationSummary, actor: string, expiresAt: string): MessagePart => ({
  type: 'confirmation',
  pendingActionId,
  ...summary,
  actor,
  state: 'pending',
  expiresAt,
});

export const proposalCard = (pendingActionId: string, content: ProposalContent, expiresAt: string): MessagePart => ({
  type: 'proposal',
  pendingActionId,
  ...content,
  state: 'pending',
  expiresAt,
});

/** The command with the ids of what was already created. */
export const filled = ({ fills = [], ...command }: PendingCommand, created: readonly string[]): PendingCommand => {
  const body = structuredClone(command.body) as Record<string | number, unknown>;
  for (const { path, step } of fills) {
    const holder = path.slice(0, -1).reduce((at, key) => at[key] as Record<string | number, unknown>, body);
    holder[path.at(-1) as string] = created[step];
  }
  return { ...command, body };
};

/** Longer than a command can take: whoever was executing it is gone, and the same key makes it safe to send again. */
const ABANDONED_AFTER_MS = 60_000;

export const executingUntil = ({ confirmedAt = '', steps }: PendingAction): string => {
  const commands = steps.length + steps.filter(({ undo }) => undo).length;
  return new Date(Date.parse(confirmedAt) + ABANDONED_AFTER_MS * commands).toISOString();
};

export const isExpired = (expiresAt: unknown, now: Date): boolean => typeof expiresAt !== 'string' || Date.parse(expiresAt) <= now.getTime();

/** How long a simple record can be undone (RN-IA-CONVERSA-006). */
export const UNDO_MS = 10 * 60_000;

const currentUndo = (part: MessagePart, now: Date): MessagePart => {
  const undo = part.undo as { readonly state: string; readonly until?: string } | undefined;
  return undo?.state === 'available' && isExpired(undo.until, now) ? { ...part, undo: { state: 'expired' } } : part;
};

/**
 * What a proposal nobody touched became after another request: replaced by its adjustment, or expired when the request was
 * about something else (RN-IA-PLANOS-006). Until that request is answered, nobody knows which one.
 */
const replacedAs = (later: readonly Message[], { kind }: MessagePart): 'superseded' | 'expired' => {
  const answer = later.find(({ role }) => role === 'assistant');
  const isAdjusted = later.some(({ parts }) => parts.some((part) => part.type === 'proposal' && part.kind === kind));
  return !answer || answer.state === 'streaming' || isAdjusted ? 'superseded' : 'expired';
};

/**
 * The cards as they are now. A pending one is stored once and never rewritten when time passes or another request
 * arrives: only the one the conversation still waits for, and in time, can be touched (RN-IA-LIMITES-007).
 */
export const currentCards = ({ messages, pendingActionId }: Pick<Conversation, 'messages' | 'pendingActionId'>, now: Date): Message[] => {
  const current = (part: MessagePart, index: number): MessagePart => {
    if (part.type === 'result_card') return currentUndo(part, now);
    if ((part.type !== 'confirmation' && part.type !== 'proposal') || part.state !== 'pending') return part;
    if (isExpired(part.expiresAt, now)) return { ...part, state: 'expired' };
    if (part.pendingActionId === pendingActionId) return part;
    return { ...part, state: part.type === 'proposal' ? replacedAs(messages.slice(index + 1), part) : 'superseded' };
  };
  return withChosen(messages).map(({ executingUntil, ...message }, index) => ({
    ...message,
    // Nobody knows whether it was made: neither "confirmed" alone nor a failure would be true.
    ...(executingUntil && isExpired(executingUntil, now) ? { state: 'interrupted' as const } : {}),
    parts: message.parts.map((part) => current(part, index)),
  }));
};

/** For the model, what a touch is still executing is not known to be made: the card already says "confirmed" (DIV-2833). */
export const cardsForModel = (conversation: Pick<Conversation, 'messages' | 'pendingActionId'>, now: Date): Message[] => {
  const executing = new Set(conversation.messages.filter(({ executingUntil }) => executingUntil).map(({ messageId }) => messageId));
  return currentCards(conversation, now).map((message) => (executing.has(message.messageId) ? { ...message, state: 'interrupted' } : message));
};

/** The message with the card of this action in another state, and whatever is added after it. */
export const withCard = (message: Message, pendingActionId: string, changes: { readonly state: string; readonly link?: SavedLink }): Message => ({
  ...message,
  parts: message.parts.map((part) => ((part.type === 'confirmation' || part.type === 'proposal') && part.pendingActionId === pendingActionId ? { ...part, ...changes } : part)),
});
