import type { MessagePart } from './conversation.ts';

/** Limits of the published contract for a `text` part and for one `text.delta`. */
const MAX_PART = 4_000;
const MAX_DELTA = 2_000;

export interface TextDelta {
  readonly partIndex: number;
  readonly delta: string;
}

/** Text of the answer as it arrives, already split into the parts the person sees. */
export class AnswerText {
  readonly #parts: string[] = [];
  #open = false;

  add(text: string): TextDelta[] {
    const deltas: TextDelta[] = [];
    let rest = text;
    while (rest) {
      if (!this.#open || (this.#parts.at(-1) ?? '').length >= MAX_PART) {
        this.#parts.push('');
        this.#open = true;
      }
      const partIndex = this.#parts.length - 1;
      const current = this.#parts[partIndex] ?? '';
      const delta = rest.slice(0, Math.min(MAX_DELTA, MAX_PART - current.length));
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
