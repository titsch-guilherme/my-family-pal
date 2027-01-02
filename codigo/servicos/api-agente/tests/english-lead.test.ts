import { describe, expect, it } from 'vitest';
import { EnglishLead, isEnglish, mayAnswerInEnglish } from '../src/domain/english-lead.ts';

const through = (text: string, isAnswer: boolean, size = 3): string => {
  const lead = new EnglishLead(true);
  let told = '';
  for (let at = 0; at < text.length; at += size) told += lead.add(text.slice(at, at + size));
  return told + lead.close(isAnswer);
};

describe('EnglishLead (DIV-2838)', () => {
  // All of them were written by the model in dev.
  it.each(["I need the composite food's id to update it, so I'll look it up first.", "I need to find the exact milk item, so I'll search for it first.", 'The person says they did a set.'])('"%s" before a tool stays out', (text) => {
    expect(through(text, false)).toBe('');
  });

  it.each([1, 3, 50])('of an answer, only what is in Portuguese is told, whatever the size of each piece (%i)', (size) => {
    expect(through("I'll read this as a correction to the set just logged, or a new load? Ambiguous, so I should ask. Registrei a série 2. I am sure.", true, size).trim()).toBe('Registrei a série 2. I am sure.');
  });

  it.each(['Registrei seu peso, 71.4 kg.', 'Oi', 'Supino com halteres: The Hundred, 3 séries.', 'I', 'OK, registrei.', 'Hmm, não achei.', 'It é um filme. Registrei.'])('"%s" is told whole', (text) => {
    expect(through(text, true)).toBe(text);
  });

  it('an answer that is all in English is told: it is what there is', () => {
    const text = 'You have 3 sets left. I logged the last one for you.';
    expect(through(text, true)).toBe(text);
  });

  it('does not wait when the first word tells that it is the answer', () => {
    const lead = new EnglishLead(true);
    expect(lead.add('Registrei')).toBe('');
    expect(lead.add(' a')).toBe('Registrei a');
  });

  it.each(['delete my lunch', 'how do I log a set?', 'como se diz supino em inglês?', 'traduz: vou treinar hoje'])('"%s" may be answered in English', (text) => {
    expect(mayAnswerInEnglish(text)).toBe(true);
  });

  it.each(['apaga a receita', 'registra 10 com 30', 'muda a Vitamina da casa', 'oi'])('"%s" is answered in Portuguese', (text) => {
    expect(mayAnswerInEnglish(text)).toBe(false);
  });

  it('knows the language of a request', () => {
    expect(isEnglish('what is left for me to do in this workout?')).toBe(true);
    expect(isEnglish('registra 10 com 30')).toBe(false);
  });
});
