import type { Message, MessagePart } from './conversation.ts';
import { claimsAChange } from './claimed-change.ts';
import { isOffPhone, isUndone, madeIn, type Made } from './made-before.ts';

/** Messages of the conversation sent to the model (RNF-AGENTE-CUSTOS-002). */
export const HISTORY_FOR_MODEL = 20;
/** Messages before those, of which only a digest goes: a longer conversation is not worth its cost. */
export const EARLIER_FOR_MODEL = 60;
const DIGEST_CHARACTERS = 2_500;
const DIGEST_LINE_CHARACTERS = 160;
const WORKOUT_CHANGED = 'the workout changed before the answer';
const OFF_PHONE: Readonly<Record<string, object>> = { stale: { notDone: WORKOUT_CHANGED }, failed: { notDone: 'the phone could not do it' }, undone: { undone: true } };

export interface TranscriptEntry {
  readonly role: 'user' | 'assistant';
  readonly text: string;
  /** What this answer changed: right away, or when the person touched the button of its card (DIV-2835). */
  readonly made?: readonly Made[];
}

/** The arguments of the last proposal: it is adjusted from them, and the card has no ids. */
export interface Asked {
  readonly pendingActionId: string;
  readonly args: Readonly<Record<string, unknown>>;
}

/** A confirmed list that failed says so in a notice, and has a result card for each change that was made. */
const hasFailed = (parts: readonly MessagePart[]): boolean => parts.some(({ type, kind, messageKey }) => type === 'notice' && kind === 'error' && messageKey !== 'assistant.menu.notApplied');

/** What the touch added goes after its card. Before it is what the same answer changed right away, which says nothing of the card. */
const sinceTouch = ({ parts }: Message, card: MessagePart): readonly MessagePart[] => parts.slice(parts.indexOf(card) + 1);

/** Touched and made is "done": with "confirmed", the model said that it was still to be done (DIV-2833). */
const touchedState = (message: Message, card: MessagePart): string => {
  if (message.state === 'interrupted') return 'unknown';
  const parts = sinceTouch(message, card);
  // Of a list, the other cards tell what was made and what was not.
  if (hasFailed(parts)) return parts.some(({ type }) => type === 'result_card') ? 'partly done' : 'failed';
  return parts.some(isOffPhone) ? 'not done' : 'done';
};

/** What became of the proposed actions, so that "yes, do it" is not taken for a touch. The names in it are data. */
const cardText = (part: MessagePart, message: Message, asked: Asked | undefined): string | undefined => {
  const interrupted = message.state === 'interrupted';
  switch (part.type) {
    case 'confirmation': {
      const { titleKey, titleParams, details, state } = part;
      const changes = (details as ReadonlyArray<{ labelKey: string; value: string }>).filter(({ labelKey }) => labelKey === 'assistant.confirm.label.change').map(({ value }) => value);
      return JSON.stringify({ action: titleKey, ...(titleParams as object | undefined), ...(changes.length > 0 ? { changes } : {}), state: state === 'confirmed' ? touchedState(message, part) : state });
    }
    // Whole: an adjustment is another proposal, made from this one.
    case 'proposal': {
      const { kind, title, subtitle, target, items, state } = part;
      return JSON.stringify({ proposal: kind, title, ...(subtitle ? { subtitle } : {}), ...(target ? { for: (target as { displayName: string }).displayName } : {}), items, ...(asked?.pendingActionId === part.pendingActionId ? { args: asked?.args } : {}), state: interrupted && state === 'saved' ? 'unknown' : state });
    }
    case 'result_card':
      return JSON.stringify({ done: part.title, ...(part.meta ? { what: part.meta } : {}), ...((part.undo as { state: string } | undefined)?.state === 'done' ? { undone: true } : {}) });
    // With the ids: the answer to it is one of them.
    case 'choice': {
      const { options, selectedOptionId } = part;
      return JSON.stringify({ askedWhich: options, ...(selectedOptionId ? { chosenId: selectedOptionId } : {}) });
    }
    case 'view_card': {
      const { kind, title, target } = part;
      return JSON.stringify({ shown: kind, title, ...(target ? { of: (target as { displayName: string }).displayName } : {}) });
    }
    // The app applies it, and tells when it did not. Not told yet, or by an app that never tells: as "proposed", it would read as one still to do.
    case 'session_action':
      return JSON.stringify({ workout: part.action, ...(part.meta ? { what: part.meta } : {}), ...(OFF_PHONE[String(part.state)] ?? { closed: true }) });
    case 'device_action':
      return JSON.stringify({ button: part.action });
    case 'attachment':
      return JSON.stringify({ photo: 'sent' });
    case 'notice':
      if (part.kind === 'stale') return JSON.stringify({ notDone: WORKOUT_CHANGED });
      return part.messageKey === 'assistant.error.partial' ? JSON.stringify({ notDone: (part.params as { item: string }).item }) : undefined;
    default:
      return undefined;
  }
};

/** "Registrei a série 1" of what the phone refused, or the person undid, says the opposite of its card: with both, the model said that it was saved (DIV-2834). */
const takenBack = ({ parts }: Message, text: string): boolean => parts.some((part) => isOffPhone(part) || isUndone(part)) && claimsAChange(text, false);

/** What the assistant asked stays, for the "sim" of the person to have a question. The rest goes: "faltam 7 séries" counts the one that was not saved. */
const questionsOf = (text: string): readonly string[] => text.split(/(?<=[.!?\n])\s+/).filter((sentence) => sentence.endsWith('?') && !claimsAChange(sentence, false));

const saidIn = (message: Message, text: string): readonly string[] => {
  if (message.filtered) return [];
  return takenBack(message, text) ? [questionsOf(text).join(' ')].filter(Boolean) : [text];
};

const textOf = (message: Message, asked: Asked | undefined): string =>
  message.parts
    .flatMap((part) => {
      if (part.type === 'text') return saidIn(message, String(part.text));
      // What was written before the failure may say the opposite (DIV-2813), and without it the request would read as one still to answer.
      const denies = part.messageKey === 'assistant.error.failed' && !message.filtered && !message.changed;
      const card = denies ? JSON.stringify({ notDone: 'nothing was changed' }) : cardText(part, message, asked);
      return card ? [`[card ${card}]`] : [];
    })
    .join('\n')
    .trim();

const cutTo = (text: string, length: number): string => {
  const characters = [...text.replace(/\s+/g, ' ').trim()];
  return characters.length > length ? `${characters.slice(0, length - 1).join('')}…` : characters.join('');
};

/** What was made, in a few words. Nothing about what is unknown, undone, refused or still waiting. */
const doneIn = (part: MessagePart, message: Message): ReadonlyArray<unknown> | undefined => {
  if (part.type === 'result_card') return (part.undo as { state: string } | undefined)?.state === 'done' ? undefined : [part.title, part.meta];
  if (message.state === 'interrupted') return undefined;
  if (part.type === 'proposal' && part.state === 'saved') return [part.kind, part.title, (part.target as { displayName: string } | undefined)?.displayName, ...(part.items as ReadonlyArray<{ title: string }>).map(({ title }) => title)];
  if (part.type === 'confirmation' && part.state === 'confirmed' && !hasFailed(sinceTouch(message, part)) && !sinceTouch(message, part).some(isOffPhone)) return [part.titleKey, ...Object.values((part.titleParams as object | undefined) ?? {}), ...(part.details as ReadonlyArray<{ value: string }>).map(({ value }) => value)];
  return undefined;
};

const digestLines = (message: Message): readonly object[] => {
  if (message.role === 'user') {
    const text = cutTo(textOf(message, undefined), DIGEST_LINE_CHARACTERS);
    return text ? [{ asked: text }] : [];
  }
  return message.parts.flatMap((part) => {
    const done = doneIn(part, message);
    return done ? [{ done: cutTo(done.filter(Boolean).join(': '), DIGEST_LINE_CHARACTERS) }] : [];
  });
};

/**
 * What came before the messages that go whole: what was asked and what was done, without another call to the model (RNF-AGENTE-CUSTOS-002).
 * When it does not fit, the oldest go first.
 */
const digestOf = (messages: readonly Message[]): string | undefined => {
  const lines = messages.flatMap(digestLines);
  let size = 0;
  const from = lines.findLastIndex((line) => (size += JSON.stringify(line).length + 1) > DIGEST_CHARACTERS) + 1;
  return from < lines.length ? `[earlier ${JSON.stringify(lines.slice(from))}]` : undefined;
};

/** It failed before anything was written or done. */
const isEmpty = (message: Message): boolean => !textOf(message, undefined) || (message.state === 'failed' && !message.changed && message.parts.every(({ type }) => type === 'notice'));

/** The content filter marks the answer. Requests in a row went through it as one, so all of them stay out. */
const withoutRefused = (messages: readonly Message[]): Message[] => {
  const kept: Message[] = [];
  for (const message of messages) {
    if (message.filtered) while (kept.at(-1) && (kept.at(-1)?.role === 'user' || isEmpty(kept.at(-1) as Message))) kept.pop();
    kept.push(message);
  }
  return kept;
};

/**
 * Only text, what became of the cards and where a photo was sent, after a digest of what is older, starting with the person and with the roles taking turns: an answer that failed leaves two in a row.
 * What the content filter refused stays out: only the request of now goes through it, so it would get in with the next one.
 */
export const transcriptOf = (messages: readonly Message[], asked?: Asked): TranscriptEntry[] => {
  const recent = new Set(messages.slice(-HISTORY_FOR_MODEL));
  const accepted = withoutRefused(messages);
  // An answer whose request is older than these goes to the digest with it: the model starts with the person.
  const start = accepted.findIndex((each) => recent.has(each) && each.role === 'user' && textOf(each, asked));
  if (start === -1) return [];
  const entries: TranscriptEntry[] = [];
  for (const message of accepted.slice(start)) {
    const text = textOf(message, asked);
    if (!text) continue;
    const last = entries.at(-1);
    const isSame = last?.role === message.role;
    const made = [...(isSame ? (last.made ?? []) : []), ...(message.filtered ? [] : madeIn(message).filter(({ offPhone }) => !offPhone))];
    const entry = { role: message.role, text: isSame ? `${last.text}\n\n${text}` : text, ...(made.length > 0 ? { made } : {}) };
    if (isSame) entries[entries.length - 1] = entry;
    else entries.push(entry);
  }
  const [first, ...rest] = entries;
  const digest = digestOf(accepted.slice(0, start));
  return first && digest ? [{ ...first, text: `${digest}\n\n${first.text}` }, ...rest] : entries;
};
