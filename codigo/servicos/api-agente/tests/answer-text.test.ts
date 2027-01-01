import { describe, expect, it } from 'vitest';
import { AnswerText } from '../src/domain/answer-text.ts';
import { makeChat, textOf } from './chat.ts';
import { ScriptedModel, say } from './scripted-model.ts';

describe('AnswerText', () => {
  it('never starts a part with a blank', () => {
    const text = new AnswerText();
    expect(text.add(' ')).toEqual([]);
    expect(text.parts()).toEqual([]);
    expect(text.add('\nOi')).toEqual([{ partIndex: 0, delta: 'Oi' }]);
    expect(text.add(' ')).toEqual([{ partIndex: 0, delta: ' ' }]);
  });

  it.each([1_999, 3_999])('never cuts an emoji at %i characters', (length) => {
    const text = new AnswerText();
    const deltas = text.add(`${'a'.repeat(length)}😀fim`);
    expect(deltas.every(({ delta }) => delta.isWellFormed() && delta.length <= 2_000)).toBe(true);
    expect(deltas.map(({ delta }) => delta).join('')).toBe(`${'a'.repeat(length)}😀fim`);
    expect(text.parts().every((part) => String(part.text).isWellFormed() && String(part.text).length <= 4_000)).toBe(true);
  });

  describe('the model copied how the conversation tells of a card (DIV-2775)', () => {
    const CARD = '[card {"shown":"exercise_guide","title":"Rosca } ] \\"direta\\"}]","args":{"sets":[{"reps":10}]}}]';
    /** What the person sees, with the answer coming in pieces of `size`. */
    const shown = (answer: string, size: number) => {
      const text = new AnswerText();
      const deltas = (answer.match(new RegExp(`.{1,${size}}`, 'gsu')) ?? []).flatMap((piece) => text.add(piece));
      deltas.push(...text.close());
      const seen = deltas.map(({ delta }) => delta).join('');
      expect(text.parts().map((part) => part.text).join('')).toBe(seen);
      return seen;
    };

    it.each([1, 3, 7, 1_000])('stays out, whatever the pieces it comes in (%i)', (size) => {
      expect(shown(`Desça devagar.\n${CARD}\nBom treino!`, size)).toBe('Desça devagar.\n\nBom treino!');
      expect(shown(`${CARD}${CARD}Pronto.`, size)).toBe('Pronto.');
      expect(shown(CARD, size)).toBe('');
    });

    it.each([1, 1_000])('leaves every other text as it came (%i)', (size) => {
      for (const answer of ['Leve [card', 'Use [carga] e [card x]', 'a [ b [c', '[card] e [Card {"a":1}]', '[{"a":1}]', 'fim [']) expect(shown(answer, size)).toBe(answer);
    });

    it('in a conversation, the person reads the answer without it, now and when it comes back', async () => {
      const chat = await makeChat(new ScriptedModel(say(`Veja o passo a passo.\\n${CARD}`)));
      const { events } = await chat.send({ clientMessageId: 'client-card', text: 'como faz?' });
      expect(textOf(events)).toBe('Veja o passo a passo.\\n');
      expect(textOf((await chat.send({ clientMessageId: 'client-card', text: 'como faz?' })).events)).toBe('Veja o passo a passo.\\n');
    });

    it('without an end, only its line stays out', () => {
      expect(shown('Oi.\n[card {"shown":\nTudo certo.', 4)).toBe('Oi.\n\nTudo certo.');
    });

    it.each(['[card {"shown":', '[card {"shown":"menu",}]'])('one that never closes does not hold the lines after it (%s)', (broken) => {
      const text = new AnswerText();
      const seen = (piece: string) => text.add(piece).map(({ delta }) => delta).join('');
      expect(seen(`Oi.\n${broken}`)).toBe('Oi.\n');
      expect(seen('\nTudo')).toBe('\nTudo');
      expect(seen(' certo.')).toBe(' certo.');
      // What a stopped answer keeps is what the person saw.
      expect(text.parts().map((part) => part.text).join('')).toBe('Oi.\n\nTudo certo.');
    });
  });
});
