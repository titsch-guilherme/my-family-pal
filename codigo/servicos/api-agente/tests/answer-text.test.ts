import { describe, expect, it } from 'vitest';
import { AnswerText } from '../src/domain/answer-text.ts';

describe('AnswerText', () => {
  it.each([1_999, 3_999])('never cuts an emoji at %i characters', (length) => {
    const text = new AnswerText();
    const deltas = text.add(`${'a'.repeat(length)}😀fim`);
    expect(deltas.every(({ delta }) => delta.isWellFormed() && delta.length <= 2_000)).toBe(true);
    expect(deltas.map(({ delta }) => delta).join('')).toBe(`${'a'.repeat(length)}😀fim`);
    expect(text.parts().every((part) => String(part.text).isWellFormed() && String(part.text).length <= 4_000)).toBe(true);
  });
});
