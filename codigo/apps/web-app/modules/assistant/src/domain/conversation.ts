// The conversation as the person sees it: messages in typed parts (ADR-0056), and what each event of an answer changes in it.
// Pure rules; no React, HTTP or browser (R2).

import type { WorkoutSummary } from './workout.ts';

export interface TextPart {
  readonly type: 'text';
  readonly text: string;
}
export interface ToolStatusPart {
  readonly type: 'tool_status';
  readonly statusKey: string;
  readonly state: 'running' | 'done' | 'failed';
}
export interface CardLink {
  readonly destination: string;
  readonly entityId?: string;
}
export interface ResultCardPart {
  readonly type: 'result_card';
  readonly actionId: string;
  readonly domain: 'family' | 'nutrition' | 'health';
  readonly title: string;
  readonly meta?: string;
  /** Whose data it is, when not the person's. */
  readonly target?: { readonly memberId: string; readonly displayName: string };
  readonly link?: CardLink;
  /** Only a simple record has it, and only until `until` (RN-IA-CONVERSA-006). */
  readonly undo?: { readonly state: 'available' | 'done' | 'expired'; readonly until?: string };
}
export interface NoticePart {
  readonly type: 'notice';
  readonly kind: 'error' | 'limit' | 'unavailable' | 'interrupted' | 'permission' | 'safety' | 'expired' | 'attempts' | 'stale';
  readonly messageKey: string;
  readonly params?: Readonly<Record<string, string>>;
  readonly retry?: boolean;
}
/** A change waiting for the person's touch (RF-IA-LIMITES-005). Everything it says comes from the service. */
export interface ConfirmationPart {
  readonly type: 'confirmation';
  readonly pendingActionId: string;
  readonly level: 'simple' | 'reinforced';
  readonly titleKey: string;
  readonly titleParams?: Readonly<Record<string, string>>;
  readonly details: ReadonlyArray<{ readonly labelKey: string; readonly value: string }>;
  readonly consequenceKey?: string;
  readonly confirmLabelKey: string;
  readonly actor: string;
  readonly state: 'pending' | 'confirmed' | 'cancelled' | 'expired' | 'superseded';
  readonly expiresAt?: string;
}
export interface ProposalItem {
  readonly title: string;
  readonly detail?: string;
  readonly flag?: 'default_measure' | 'not_found' | 'no_quantity' | 'restriction';
  readonly lines?: readonly string[];
}
/** Something the assistant put together, to be reviewed before it is saved (ADR-0054). It shows all that will be saved. */
export interface ProposalPart {
  readonly type: 'proposal';
  readonly pendingActionId: string;
  readonly kind: 'workout_plan' | 'meal_log' | 'recipe';
  readonly title: string;
  readonly subtitle?: string;
  readonly target?: { readonly memberId: string; readonly displayName: string };
  readonly items: readonly ProposalItem[];
  readonly total?: string;
  readonly noticeKey?: string;
  readonly noticeEmphasis?: boolean;
  /** False while an item has to be solved first (RN-IA-RECEITA-003). */
  readonly saveEnabled: boolean;
  readonly state: 'pending' | 'saved' | 'discarded' | 'expired' | 'superseded';
  readonly expiresAt?: string;
  readonly link?: CardLink;
}
export interface ViewStat {
  readonly labelKey: string;
  readonly value: string;
  readonly goal?: string;
  /** How much of the goal, up to 2. */
  readonly ratio?: number;
  readonly tone?: 'energy' | 'protein' | 'carbs' | 'fat' | 'neutral' | 'record';
}
/** The data of a query, as it was when it was asked (RF-IA-CONVERSA-016). The model writes nothing on it. */
export interface ViewCardPart {
  readonly type: 'view_card';
  readonly kind: 'day_summary' | 'week_menu' | 'todays_workout' | 'exercise_guide' | 'workout_summary' | 'measure_trend';
  readonly title: string;
  readonly subtitle?: string;
  /** Whose data it is, when not the person's. */
  readonly target?: { readonly memberId: string; readonly displayName: string };
  readonly stats?: readonly ViewStat[];
  readonly rows?: ReadonlyArray<{ readonly title: string; readonly detail?: string; readonly trailing?: string; readonly state?: 'done' | 'pending' | 'skipped' | 'record' }>;
  readonly steps?: readonly string[];
  readonly tags?: readonly string[];
  readonly series?: ReadonlyArray<{ readonly date: string; readonly value: number }>;
  readonly syncState?: 'synced' | 'not_synced';
  /** What to say when there is no data. */
  readonly emptyKey?: string;
  readonly link?: CardLink;
  readonly action?: { readonly kind: 'start_workout' | 'open_workout_mode'; readonly labelKey: string; readonly entityId?: string; readonly state: 'available' | 'used' };
}
/** Buttons of a question about which member or item (RF-IA-CONVERSA-004). */
export interface ChoicePart {
  readonly type: 'choice';
  readonly choiceId: string;
  readonly options: ReadonlyArray<{ readonly optionId: string; readonly label: string }>;
  readonly selectedOptionId?: string;
}
/** The touch on one of them. */
export interface Choice {
  readonly choiceId: string;
  readonly optionId: string;
}
/** A photo went with the request. The service reads it once and deletes it: only this mark stays (RF-IA-CONVERSA-014). */
export interface AttachmentPart {
  readonly type: 'attachment';
  readonly kind: 'image';
  readonly state: 'sent' | 'discarded';
}
/** Asks for a photo, by the same way of the button of the field (RF-IA-RECEITA-001). */
export interface PickPhotoPart {
  readonly type: 'device_action';
  readonly action: 'pick_photo';
}
/**
 * A button for what only the person does, by touch (RF-IA-CONVERSA-010): the screen of something the assistant never does
 * itself (RF-IA-LIMITES-004), or the link of an invite, whose id is `payloadRef`.
 */
export interface DeviceActionPart {
  readonly type: 'device_action';
  readonly action: 'open_screen' | 'share_invite';
  readonly labelKey: string;
  readonly payloadRef?: string;
  readonly link?: CardLink;
}
/** What the assistant asked a phone to do with the workout kept there. Here it is only told, never applied (ADR-0065). */
export interface SessionActionPart {
  readonly type: 'session_action';
  readonly titleKey: string;
  readonly titleParams?: Readonly<Record<string, string>>;
  readonly meta?: string;
  readonly state: 'proposed' | 'applied' | 'stale' | 'undone' | 'failed';
}
/** The workout saved on the panel: this screen says so, and the service keeps no message of it. */
export interface WorkoutDonePart {
  readonly type: 'workout_done';
  readonly summary: WorkoutSummary;
}
/** A part this version of the app does not draw yet: kept in its place, never shown. */
export interface UnknownPart {
  readonly type: 'unknown';
}
export type MessagePart = TextPart | ToolStatusPart | ResultCardPart | NoticePart | ConfirmationPart | ProposalPart | ChoicePart | AttachmentPart | PickPhotoPart | DeviceActionPart | ViewCardPart | SessionActionPart | WorkoutDonePart | UnknownPart;

export type Rating = 'helped' | 'not_helped';
export type RatingReason = 'not_understood' | 'wrong_information' | 'unrequested_action' | 'other';
/** What the person says of an answer (RF-IA-CONVERSA-017). Without `rating`, takes back what was said. */
export interface Feedback {
  readonly rating?: Rating;
  readonly reason?: RatingReason;
  /** Only when the person marks it: the team then reads the conversation. */
  readonly shareConversation?: boolean;
}

export type MessageState = 'complete' | 'streaming' | 'interrupted' | 'failed' | 'not_sent';

export interface Message {
  readonly messageId: string;
  readonly role: 'user' | 'assistant';
  readonly state: MessageState;
  readonly parts: readonly MessagePart[];
  readonly rating?: Rating;
  /** The photo of this request, while this screen is open: what is shown, and what is sent again. */
  readonly photo?: Blob;
  /** Said, and written by the device: sent again, it still was. */
  readonly dictated?: boolean;
  /** This request was a touch on a button: sent again, it still is. */
  readonly choice?: Choice;
  /** The request this notice refused. The service keeps neither of them, so sending again replaces both. */
  readonly refuses?: string;
  /** Only on this screen: the service has no such message. */
  readonly local?: boolean;
}

export type AnswerEvent =
  | { readonly type: 'message.started'; readonly conversationId: string; readonly messageId: string }
  | { readonly type: 'text.delta'; readonly messageId: string; readonly partIndex: number; readonly delta: string }
  | { readonly type: 'tool.started'; readonly messageId: string; readonly statusKey: string }
  | { readonly type: 'tool.finished'; readonly messageId: string; readonly state: 'done' | 'failed' }
  | { readonly type: 'part.added'; readonly messageId: string; readonly partIndex: number; readonly part: MessagePart }
  | { readonly type: 'message.completed'; readonly messageId: string; readonly state: 'complete' | 'interrupted' }
  | { readonly type: 'message.failed'; readonly messageId: string; readonly notice: NoticePart };

export interface Conversation {
  readonly conversationId?: string;
  readonly messages: readonly Message[];
  /** What the assistant is doing until the next text or card: the key of a text of the catalog. */
  readonly activity?: string;
  /** Card whose touch is on its way to the service. */
  readonly deciding?: string;
  /** Card being undone: the id of its action. */
  readonly undoing?: string;
  /** Card the service did not undo, until another try. */
  readonly notUndone?: string;
  /** Answer whose rating did not reach the service. */
  readonly notRated?: string;
  /** What is on the screen may not be what was done (a cut, or "Parar"): the service has to be read again. */
  readonly outdated?: boolean;
}

export const EMPTY_CONVERSATION: Conversation = { messages: [] };
export const THINKING = 'assistant.status.thinking';
/** Most characters of one request (RN-IA-CONVERSA-016). */
export const MAX_MESSAGE_LENGTH = 2000;

const withoutActivity = ({ activity: _, ...rest }: Conversation): Conversation => rest;
const change = (conversation: Conversation, messageId: string, update: (message: Message) => Message): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message) => (message.messageId === messageId ? update(message) : message)),
});

type Card = ConfirmationPart | ProposalPart;
const isPending = (part: MessagePart): part is Card => (part.type === 'confirmation' || part.type === 'proposal') && part.state === 'pending';
const pendingCards = ({ messages }: Pick<Conversation, 'messages'>): readonly Card[] => messages.flatMap((message) => message.parts.filter(isPending));

/** The proposal that was not saved, there for another touch: the notice of the same message says so (ADR-0054). */
export const unsavedProposal = (message: Message): ProposalPart | undefined =>
  message.parts.find((part): part is ProposalPart => part.type === 'proposal' && part.state === 'pending');

/** What a card becomes, in the words of a proposal. */
const AS_PROPOSAL = { confirmed: 'saved', cancelled: 'discarded', expired: 'expired', superseded: 'superseded' } as const;

/** Closes the pending cards: the one with the id, or all of them. */
const withCards = (conversation: Conversation, state: keyof typeof AS_PROPOSAL, pendingActionId?: string): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message) => ({
    ...message,
    parts: message.parts.map((part) => {
      if (!isPending(part) || (pendingActionId ?? part.pendingActionId) !== part.pendingActionId) return part;
      return part.type === 'proposal' ? { ...part, state: AS_PROPOSAL[state] } : { ...part, state };
    }),
  })),
});

export type Decision = 'confirm' | 'reject';
/** What the service made of a touch. `undefined`: no answer came back, and only reading again tells. */
export type Resolution = 'confirmed' | 'cancelled' | 'saved' | 'discarded' | 'expired' | 'failed' | undefined;

export function decided({ deciding, ...conversation }: Conversation, resolution: Resolution): Conversation {
  const next = { ...conversation, outdated: true };
  switch (resolution) {
    case undefined:
      return next;
    case 'saved':
      return withCards(next, 'confirmed', deciding);
    case 'discarded':
      return withCards(next, 'cancelled', deciding);
    case 'failed':
      // A proposal waits for another touch (ADR-0054). A change was confirmed: what went wrong comes in the messages.
      return pendingCards(conversation).some((card) => card.type === 'proposal' && card.pendingActionId === deciding) ? next : withCards(next, 'confirmed', deciding);
    default:
      return withCards(next, resolution, deciding);
  }
}

/** What the service made of "Desfazer". `undefined`: no answer came back, and only reading again tells. */
export type UndoResult = 'done' | 'expired' | 'refused' | undefined;

export const undoing = ({ notUndone: _, ...conversation }: Conversation, actionId: string): Conversation => ({ ...conversation, undoing: actionId });

export function undone({ undoing: actionId, ...conversation }: Conversation, result: UndoResult): Conversation {
  if (!actionId || !result) return { ...conversation, outdated: true };
  if (result === 'refused') return { ...conversation, notUndone: actionId };
  const messages = conversation.messages.map((message) => ({
    ...message,
    parts: message.parts.map((part) => (part.type === 'result_card' && part.actionId === actionId ? { ...part, undo: { state: result } } : part)),
  }));
  return { ...conversation, messages };
}

/** The workout was saved on the panel (RF-IA-TREINO-007). */
export const workoutDone = (conversation: Conversation, summary: WorkoutSummary): Conversation => ({
  ...conversation,
  messages: [...conversation.messages, { messageId: `workout:${summary.sessionId}`, role: 'assistant', state: 'complete', parts: [{ type: 'workout_done', summary }], local: true }],
});

const chosen = (conversation: Conversation, { choiceId, optionId }: Choice): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message) => ({ ...message, parts: message.parts.map((part) => (part.type === 'choice' && part.choiceId === choiceId ? { ...part, selectedOptionId: optionId } : part)) })),
});

export function rated({ notRated: _, ...conversation }: Conversation, messageId: string, rating: Rating | undefined): Conversation {
  return change(conversation, messageId, ({ rating: _before, ...message }) => ({ ...message, ...(rating ? { rating } : {}) }));
}

/**
 * Where is the text that says what was done to the workout, when the phone told that it did not do it; -1 when it stays.
 * The assistant writes it before the phone answers: it is the last text. What was said before a confirmation stays, since
 * what is asked of the phone after the touch comes after the card (RN-IA-TREINO-007; the same rule as on Android).
 */
export function claimNotDone({ parts }: Message): number {
  const card = parts.findIndex(({ type }) => type === 'confirmation');
  const asked = card === -1 ? parts : parts.slice(0, card);
  const refused = asked.some((part) => part.type === 'session_action' && (part.state === 'stale' || part.state === 'failed'));
  return refused ? parts.findLastIndex(({ type }) => type === 'text') : -1;
}

/** A finished answer that leaves nothing for the person to decide and gives no bad news (RN-IA-CONVERSA-022). */
export const canBeRated = ({ role, state, parts, local }: Message): boolean =>
  !local && role === 'assistant' && state === 'complete' && parts.length > 0 && !parts.some((part) => part.type === 'notice' || part.type === 'choice' || isPending(part));

const PHOTO: AttachmentPart = { type: 'attachment', kind: 'image', state: 'sent' };
export const hasPhoto = (message: Message): boolean => message.parts.some((part) => part.type === 'attachment');

/** Failures after which something may have been done with no card, such as a workout that started. */
const MAY_HAVE_CHANGED: ReadonlySet<string> = new Set(['attempts', 'unavailable']);

/**
 * The same asked again after an attempt that did nothing: the service puts the new one in its place, and so does the screen.
 * When something may have been done, the service says whether it takes the place, with the id of its answer.
 */
const withoutFailedAttempt = (messages: readonly Message[], text: string): readonly Message[] => {
  const [request, answer] = messages.slice(-2);
  const failed = request?.role === 'user' && answer?.state === 'failed' && !answer.refuses && answer.parts.every((part) => part.type === 'text' || (part.type === 'notice' && !MAY_HAVE_CHANGED.has(part.kind)));
  return failed && request.parts.every((part) => part.type === 'text') && textOf(request) === text ? messages.slice(0, -2) : messages;
};

/** The request shows right away, before the service answers. Sending again puts it at the end instead of repeating it. */
export function asked(conversation: Conversation, { clientMessageId, text, choice, photo, dictated }: { readonly clientMessageId: string; readonly text: string } & Pick<Message, 'choice' | 'photo' | 'dictated'>): Conversation {
  const parts: MessagePart[] = [...(photo ? [PHOTO] : []), ...(text ? [{ type: 'text' as const, text }] : [])];
  const message: Message = { messageId: clientMessageId, role: 'user', state: 'complete', parts, ...(choice ? { choice } : {}), ...(photo ? { photo } : {}), ...(dictated ? { dictated } : {}) };
  // Another request takes the place of a change still to be confirmed.
  const others = withCards(choice ? chosen(conversation, choice) : conversation, 'superseded').messages.filter((other) => other.messageId !== clientMessageId && other.refuses !== clientMessageId);
  return { ...conversation, messages: [...(photo ? others : withoutFailedAttempt(others, text)), message], activity: THINKING };
}

/** The service never got the request: nothing was done (RN-IA-CONVERSA-017). */
export const notSent = (conversation: Conversation, clientMessageId: string): Conversation =>
  withoutActivity(change(conversation, clientMessageId, (message) => ({ ...message, state: 'not_sent' })));

/** The service no longer keeps the conversation: only what was never sent stays, to be sent again in a new one. */
export const gone = (conversation: Conversation): Conversation => ({ messages: conversation.messages.filter((message) => message.state === 'not_sent') });

/** A request the service had already taken, in a conversation the person deleted since: it goes away with it. */
export const forgotten = (conversation: Conversation, clientMessageId: string): Conversation =>
  withoutActivity({ ...conversation, messages: conversation.messages.filter((message) => message.messageId !== clientMessageId) });

/** Id of the mark left by an answer cut before it began. */
export const cutId = (clientMessageId: string): string => `${clientMessageId}:cut`;

/** The answer stopped before its end: what arrived stays, marked as interrupted, even when nothing had arrived. */
export function cut(conversation: Conversation): Conversation {
  const last = conversation.messages.at(-1);
  const messages = conversation.messages.map((message): Message => (message.state === 'streaming' ? { ...message, state: 'interrupted' } : message));
  if (last?.role === 'user') messages.push({ messageId: cutId(last.messageId), role: 'assistant', state: 'interrupted', parts: [] });
  return withoutActivity({ ...conversation, messages, outdated: true });
}

/**
 * The service has no photo to give, and its own ids for the requests: the photos still here go back by the answer that
 * follows them. An answer cut before it had an id can only be the last one, and one this screen did not know.
 */
function withPhotos(stored: readonly Message[], shown: readonly Message[]): readonly Message[] {
  const known = new Set(shown.map((message) => message.messageId));
  const photos = new Map(shown.flatMap(({ photo }, index) => (photo && shown[index + 1] ? [[shown[index + 1]!.messageId, photo] as const] : [])));
  const asking = shown.findLast((message) => message.role === 'user');
  const cutPhoto = asking && photos.get(cutId(asking.messageId));
  return stored.map((message, index) => {
    const answer = stored[index + 1];
    if (!hasPhoto(message) || !answer) return message;
    const photo = photos.get(answer.messageId) ?? (index + 2 === stored.length && !known.has(answer.messageId) ? cutPhoto : undefined);
    return photo ? { ...message, photo } : message;
  });
}

/**
 * What the service keeps, plus what only this screen knows: requests that were not sent or were refused. While the service
 * is still writing the answer that was cut here, nothing changes on the screen.
 */
export function readAgain(conversation: Conversation, stored: Conversation): Conversation {
  if (stored.messages.some((message) => message.state === 'streaming')) return conversation;
  const refused = new Set(conversation.messages.map((message) => message.refuses));
  const onlyHere = conversation.messages.filter((message) => message.state === 'not_sent' || message.local === true || message.refuses !== undefined || refused.has(message.messageId));
  return { ...stored, messages: [...withPhotos(stored.messages, conversation.messages.filter((message) => !onlyHere.includes(message))), ...onlyHere] };
}

/** Parts may be skipped by index (a card between two texts): the gap is held by an unknown part until its own arrives. */
function put(parts: readonly MessagePart[], index: number, part: MessagePart): MessagePart[] {
  const next = [...parts];
  while (next.length < index) next.push({ type: 'unknown' });
  next[index] = part;
  return next;
}

/**
 * Once the request is answered, a proposal it replaced without an adjustment has expired instead (RN-IA-PLANOS-006): the
 * service says the same when it is read again.
 */
const withoutAdjustment = (conversation: Conversation): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message, index) => ({
    ...message,
    parts: message.parts.map((part) => {
      if (part.type !== 'proposal' || part.state !== 'superseded') return part;
      const isAdjusted = conversation.messages.slice(index + 1).some(({ parts }) => parts.some((later) => later.type === 'proposal' && later.kind === part.kind));
      return isAdjusted ? part : { ...part, state: 'expired' as const };
    }),
  })),
});

/** What a refusal answers: the last request. */
const refusing = ({ messages }: Conversation): Pick<Message, 'refuses'> => {
  const request = messages.findLast((message) => message.role === 'user');
  return request ? { refuses: request.messageId } : {};
};

export function received(conversation: Conversation, event: AnswerEvent): Conversation {
  switch (event.type) {
    case 'message.started': {
      // The same request sent twice gets the same answer from the start: it takes the place of what was there.
      const replaced = conversation.messages.find((message) => message.messageId === event.messageId);
      const before = replaced && requestOf(conversation, replaced);
      const isAskedAgain = before !== undefined && before !== conversation.messages.findLast((message) => message.role === 'user');
      const messages = conversation.messages.filter((message) => message !== replaced && !(isAskedAgain && message === before));
      const answer: Message = { messageId: event.messageId, role: 'assistant', state: 'streaming', parts: [] };
      return { ...conversation, conversationId: event.conversationId, messages: [...messages, answer] };
    }
    case 'text.delta':
      return withoutActivity(
        change(conversation, event.messageId, (message) => {
          const current = message.parts[event.partIndex];
          const text = (current?.type === 'text' ? current.text : '') + event.delta;
          return { ...message, parts: put(message.parts, event.partIndex, { type: 'text', text }) };
        }),
      );
    case 'tool.started':
      return { ...conversation, activity: event.statusKey };
    case 'tool.finished':
      return { ...conversation, activity: THINKING };
    case 'part.added': {
      const { messageId, partIndex, part } = event;
      if (conversation.messages.some((message) => message.messageId === messageId)) {
        return change(conversation, messageId, (message) => ({ ...message, parts: put(message.parts, partIndex, part) }));
      }
      // Before a refusal, which has no start: the emergency notice comes even when nothing is answered (RN-IA-LIMITES-017).
      return { ...conversation, messages: [...conversation.messages, { messageId, role: 'assistant', state: 'streaming', parts: put([], partIndex, part), ...refusing(conversation) }] };
    }
    case 'message.completed':
      return withoutAdjustment(withoutActivity(change(conversation, event.messageId, (message) => ({ ...message, state: event.state }))));
    case 'message.failed': {
      const { messageId, notice } = event;
      if (conversation.messages.some((message) => message.messageId === messageId)) {
        return withoutAdjustment(withoutActivity(change(conversation, messageId, (message) => ({ ...message, state: 'failed', parts: [...message.parts, notice] }))));
      }
      // Refused before it began (limit, pause, too many requests): the notice is the whole answer.
      const refusal: Message = { messageId, role: 'assistant', state: 'failed', parts: [notice], ...refusing(conversation) };
      return withoutActivity({ ...conversation, messages: [...conversation.messages, refusal] });
    }
    default:
      // An event of a newer service.
      return conversation;
  }
}

/** Something is on its way to the service: nothing else can be asked. */
export const isBusy = (conversation: Conversation): boolean => isAnswering(conversation) || conversation.deciding !== undefined || conversation.undoing !== undefined;

export const isAnswering = (conversation: Conversation): boolean =>
  conversation.activity !== undefined || conversation.messages.some((message) => message.state === 'streaming');

/** The answer that "Parar" stops, once the service has said which one it is. */
export const answerInProgress = (conversation: Conversation): Message | undefined =>
  conversation.messages.find((message) => message.role === 'assistant' && message.state === 'streaming');

/** The request answered by this message, to ask again. */
export function requestOf(conversation: Conversation, answer: Message): Message | undefined {
  const index = conversation.messages.findIndex((message) => message.messageId === answer.messageId);
  return conversation.messages.slice(0, Math.max(index, 0)).findLast((message) => message.role === 'user');
}

export const textOf = (message: Message): string =>
  message.parts.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join('\n');

/** Changes each time something is done, or undone, in the conversation on the screen. Empty while nothing was. */
export const doneIn = ({ messages }: Conversation): string =>
  messages.flatMap(({ parts }) => parts.flatMap((part) => (part.type === 'result_card' ? [`${part.actionId}:${part.undo?.state === 'done'}`] : []))).join();
