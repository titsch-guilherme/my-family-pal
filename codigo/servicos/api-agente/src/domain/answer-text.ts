import type { MessagePart } from './conversation.ts';

/** Limits of the published contract for a `text` part and for one `text.delta`. */
const MAX_PART = 4_000;
const MAX_DELTA = 2_000;

export interface TextDelta {
  readonly partIndex: number;
  readonly delta: string;
}

/** Up to `length` UTF-16 units, without leaving half of an emoji: some clients refuse the event that carries it. */
const start = (text: string, length: number): string => {
  const isHalf = text.length > length && /[\uD800-\uDBFF]/.test(text.charAt(length - 1));
  return text.slice(0, isHalf ? length - 1 : length);
};

/** How the conversation tells the model what became of a card. Only the system writes it, and the model sometimes copies it. */
const CARD = '[card {';

/**
 * Where the card at the start of `text` ends, or -1 while that may still come. It is written in one line: when the line
 * ends first, only the line goes, and the rest of the answer does not wait for an end that never comes.
 */
const endOfCard = (text: string): number => {
  const line = text.indexOf('\n');
  const card = line === -1 ? text : text.slice(0, line);
  for (let end = card.indexOf('}]'); end !== -1; end = card.indexOf('}]', end + 1)) {
    try {
      JSON.parse(card.slice(CARD.length - 1, end + 1));
      return end + 2;
    } catch {
      // That one was inside a value of the card.
    }
  }
  return line;
};

/** Where a card starts, or may start with the text still to come. */
const startOfCard = (text: string): number => {
  const whole = text.indexOf(CARD);
  if (whole !== -1) return whole;
  for (let length = Math.min(CARD.length - 1, text.length); length > 0; length -= 1) if (CARD.startsWith(text.slice(-length))) return text.length - length;
  return text.length;
};

/** Text of the answer as it arrives, already split into the parts the person sees. What the model copied of a card stays out (DIV-2775). */
export class AnswerText {
  readonly #parts: string[] = [];
  #open = false;
  /** What may be a card, until there is enough of it to tell. */
  #held = '';

  add(text: string): TextDelta[] {
    const deltas: TextDelta[] = [];
    let rest = this.#held + text;
    while (rest) {
      const start = startOfCard(rest);
      deltas.push(...this.#write(rest.slice(0, start)));
      rest = rest.slice(start);
      const end = rest.startsWith(CARD) ? endOfCard(rest) : -1;
      if (end === -1) break;
      rest = rest.slice(end);
    }
    this.#held = rest;
    return deltas;
  }

  #write(text: string): TextDelta[] {
    const deltas: TextDelta[] = [];
    // A part never starts with a blank, which is also all that comes from an answer the content filter refused.
    let rest = this.#open ? text : text.trimStart();
    while (rest) {
      if (!this.#open || (this.#parts.at(-1) ?? '').length >= MAX_PART) {
        this.#parts.push('');
        this.#open = true;
      }
      const partIndex = this.#parts.length - 1;
      const current = this.#parts[partIndex] ?? '';
      const delta = start(rest, Math.min(MAX_DELTA, MAX_PART - current.length));
      if (!delta) {
        this.#open = false;
        continue;
      }
      this.#parts[partIndex] = current + delta;
      deltas.push({ partIndex, delta });
      rest = rest.slice(delta.length);
    }
    return deltas;
  }

  /** The next text starts another part: the assistant looked something up in between. Of a card without an end, only its line stays out. */
  close(): TextDelta[] {
    const held = this.#held.startsWith(CARD) ? '' : this.#held;
    this.#held = '';
    const deltas = this.#write(held);
    this.#open = false;
    return deltas;
  }

  get isEmpty(): boolean {
    return this.#parts.every((part) => !part.trim());
  }

  parts(): MessagePart[] {
    return this.#parts.map((text) => ({ type: 'text', text }));
  }
}
