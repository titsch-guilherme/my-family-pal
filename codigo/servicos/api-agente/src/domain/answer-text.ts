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

/** Text of the answer as it arrives, already split into the parts the person sees. */
export class AnswerText {
  readonly #parts: string[] = [];
  #open = false;

  add(text: string): TextDelta[] {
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

  /** The next text starts another part: the assistant looked something up in between. */
  close(): void {
    this.#open = false;
  }

  get isEmpty(): boolean {
    return this.#parts.every((part) => !part.trim());
  }

  parts(): MessagePart[] {
    return this.#parts.map((text) => ({ type: 'text', text }));
  }
}
