import type { Message, MessagePart } from './conversation.ts';

/** Messages of the conversation sent to the model (RNF-AGENTE-CUSTOS-002). */
export const HISTORY_FOR_MODEL = 20;

export interface TranscriptEntry {
  readonly role: 'user' | 'assistant';
  readonly text: string;
}

/** The arguments of the last proposal: it is adjusted from them, and the card has no ids. */
export interface Asked {
  readonly pendingActionId: string;
  readonly args: Readonly<Record<string, unknown>>;
}

/** What became of the proposed actions, so that "yes, do it" is not taken for a touch. The names in it are data. */
const cardText = (part: MessagePart, interrupted: boolean, asked: Asked | undefined): string | undefined => {
  switch (part.type) {
    case 'confirmation': {
      const { titleKey, titleParams, details, state } = part;
      const changes = (details as ReadonlyArray<{ labelKey: string; value: string }>).filter(({ labelKey }) => labelKey === 'assistant.confirm.label.change').map(({ value }) => value);
      return JSON.stringify({ action: titleKey, ...(titleParams as object | undefined), ...(changes.length > 0 ? { changes } : {}), state: interrupted && state === 'confirmed' ? 'unknown' : state });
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
    case 'session_action':
      return JSON.stringify({ workout: part.action, ...(part.meta ? { what: part.meta } : {}), state: part.state });
    case 'device_action':
      return JSON.stringify({ button: part.action });
    case 'attachment':
      return JSON.stringify({ photo: 'sent' });
    case 'notice':
      if (part.kind === 'stale') return JSON.stringify({ notDone: 'the workout changed before the answer' });
      return part.messageKey === 'assistant.error.partial' ? JSON.stringify({ notDone: (part.params as { item: string }).item }) : undefined;
    default:
      return undefined;
  }
};

const textOf = (message: Message, asked: Asked | undefined): string =>
  message.parts
    .flatMap((part) => {
      if (part.type === 'text') return message.filtered ? [] : [String(part.text)];
      const card = cardText(part, message.state === 'interrupted', asked);
      return card ? [`[card ${card}]`] : [];
    })
    .join('\n')
    .trim();

/**
 * Only text, what became of the cards and where a photo was sent, starting with the person and with the roles taking turns: an answer that failed leaves two in a row.
 * What the content filter refused stays out: only the request of now goes through it, so it would get in with the next one.
 */
export const transcriptOf = (messages: readonly Message[], asked?: Asked): TranscriptEntry[] => {
  const entries: TranscriptEntry[] = [];
  for (const message of messages.slice(-HISTORY_FOR_MODEL)) {
    // Requests in a row went through the filter as one.
    if (message.filtered && entries.at(-1)?.role === 'user') entries.pop();
    const text = textOf(message, asked);
    const last = entries.at(-1);
    if (!text || (!last && message.role === 'assistant')) continue;
    if (last?.role === message.role) entries[entries.length - 1] = { role: last.role, text: `${last.text}\n\n${text}` };
    else entries.push({ role: message.role, text });
  }
  return entries;
};
