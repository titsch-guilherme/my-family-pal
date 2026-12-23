import type { Message, MessagePart } from './conversation.ts';

/** Messages of the conversation sent to the model (RNF-AGENTE-CUSTOS-002). */
export const HISTORY_FOR_MODEL = 20;

export interface TranscriptEntry {
  readonly role: 'user' | 'assistant';
  readonly text: string;
}

/** What became of a proposed action, so that "yes, do it" is not taken for a touch. The names in it are data. */
const cardText = ({ titleKey, titleParams, state }: MessagePart): string => `[card ${JSON.stringify({ action: titleKey, ...(titleParams as object), state })}]`;

const textOf = (message: Message): string =>
  message.parts
    .flatMap((part) => (part.type === 'text' ? [String(part.text)] : part.type === 'confirmation' ? [cardText(part)] : []))
    .join('\n')
    .trim();

/** Only text and what became of the cards, starting with the person and with the roles taking turns: an answer that failed leaves two in a row. */
export const transcriptOf = (messages: readonly Message[]): TranscriptEntry[] => {
  const entries: TranscriptEntry[] = [];
  for (const message of messages.slice(-HISTORY_FOR_MODEL)) {
    const text = textOf(message);
    const last = entries.at(-1);
    if (!text || (!last && message.role === 'assistant')) continue;
    if (last?.role === message.role) entries[entries.length - 1] = { role: last.role, text: `${last.text}\n\n${text}` };
    else entries.push({ role: message.role, text });
  }
  return entries;
};
