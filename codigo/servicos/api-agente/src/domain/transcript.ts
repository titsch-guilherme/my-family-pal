import type { Message } from './conversation.ts';

/** Messages of the conversation sent to the model (RNF-AGENTE-CUSTOS-002). */
export const HISTORY_FOR_MODEL = 20;

export interface TranscriptEntry {
  readonly role: 'user' | 'assistant';
  readonly text: string;
}

const textOf = (message: Message): string =>
  message.parts
    .filter((part) => part.type === 'text')
    .map((part) => String(part.text))
    .join('\n')
    .trim();

/** Only text, starting with the person and with the roles taking turns: an answer that failed leaves two in a row. */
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
