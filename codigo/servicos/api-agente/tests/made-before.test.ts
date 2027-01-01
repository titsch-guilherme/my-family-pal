import { describe, expect, it } from 'vitest';
import type { Message, MessagePart } from '../src/domain/conversation.ts';
import { asksForMore, madeIn, wasMade, type Made } from '../src/domain/made-before.ts';

describe('asksForMore (DIV-2814)', () => {
  it.each([
    'você registrou?', 'voce registrou', 'registrou?', 'registrou mesmo?', 'você registrou as 10 com 30?', 'Foi registrado mesmo?', 'tem certeza?', 'tem certeza que salvou os 82 quilos?',
    'obrigado', 'valeu!', 'ok', 'beleza', 'show de bola', 'qual é o nome da minha família?', 'deu certo?', 'cancelou mesmo?', 'concluiu também?', 'removeu mesmo?', 'não precisa registrar de novo', 'não registra mais nada', '10 com 30?', 'sério?',
    'did you log it?', 'are you sure?', 'thanks', 'was it saved?', 'have you logged the 10 with 30?', "don't log it again", '',
  ])('not in "%s"', (text) => {
    expect(asksForMore(text, false)).toBe(false);
  });

  it.each([
    'fiz 10 com 30', 'fiz 10', '10 com 30', 'dez com trinta', 'mais 10 feitas', 'mais uma', 'mais uma igual', 'outra igual', 'outra', 'de novo', 'tenta de novo', 'repete', 'repete a última', 'a mesma coisa', 'feito', 'pronto',
    'registra meu peso de hoje: 82 quilos', 'Registre outra série.', 'pode registrar outra?', 'registrou? então faz de novo', 'não apareceu, registra de novo', 'comi arroz', 'eu também quero', 'terminei', 'estou fazendo outra', 'vou fazer mais uma', 'apaga', 'põe na lista', 'marque como comprado',
    'did 10 with 30', 'log it again', 'can you log it again?', 'same again', 'one more', 'another one', 'add milk', 'I ate rice',
  ])('in "%s"', (text) => {
    expect(asksForMore(text, false)).toBe(true);
  });

  it('"sim" asks for it only when it answers a question', () => {
    expect(asksForMore('sim', true)).toBe(true);
    expect(asksForMore('pode, por favor', true)).toBe(true);
    expect(asksForMore('yes, please', true)).toBe(true);
    expect(asksForMore('sim', false)).toBe(false);
    expect(asksForMore('obrigado', true)).toBe(false);
    expect(asksForMore('você registrou?', true)).toBe(false);
  });
});

describe('wasMade (DIV-2814)', () => {
  const before: readonly Made[] = [{ tool: 'log_workout_set', args: { reps: 10, loadKg: 30 } }, { tool: 'log_food', args: { items: [{ foodId: 'rice', quantity: 150 }], note: 'Almoço' } }];

  it.each([
    ['the same', 'log_workout_set', { loadKg: 30, reps: 10 }],
    ['with less, which the app fills in', 'log_workout_set', {}],
    ['with more than it had', 'log_workout_set', { reps: 10, loadKg: 30, setIndex: 2 }],
    ['written another way', 'log_food', { items: [{ foodId: 'rice', quantity: 150 }], note: 'almoco' }],
  ])('%s', (_what, tool, args) => {
    expect(wasMade(before, tool, args)).toBe(true);
  });

  it.each([
    ['another value', 'log_workout_set', { reps: 12, loadKg: 30 }],
    ['another tool', 'finish_workout_session', {}],
    ['another food', 'log_food', { items: [{ foodId: 'beans', quantity: 150 }] }],
    ['one more food', 'log_food', { items: [{ foodId: 'rice', quantity: 150 }, { foodId: 'beans', quantity: 80 }] }],
  ])('not with %s', (_what, tool, args) => {
    expect(wasMade(before, tool, args)).toBe(false);
  });
});

describe('madeIn (DIV-2814)', () => {
  const message = (made: readonly Made[], ...parts: MessagePart[]): Message => ({ messageId: 'm', role: 'assistant', createdAt: '2027-01-01T12:00:00.000Z', state: 'complete', parts, made });
  const direct: Made = { tool: 'record_progress', args: {}, actionId: 'a' };
  const onCard: Made = { tool: 'delete_workout', args: {}, onCard: true };
  const result = (actionId: string, state: string): MessagePart => ({ type: 'result_card', actionId, undo: { state } });

  it('leaves out what was undone', () => {
    const other: Made = { ...direct, actionId: 'b' };
    expect(madeIn(message([direct, other], result('a', 'done'), result('b', 'available')))).toEqual([other]);
  });

  it.each([
    ['confirmation', 'confirmed', true],
    ['confirmation', 'pending', false],
    ['confirmation', 'rejected', false],
    ['confirmation', 'expired', false],
    ['proposal', 'saved', true],
    ['proposal', 'pending', false],
  ] as const)('of a %s that is %s: %s', (type, state, isMade) => {
    expect(madeIn(message([onCard], { type, state }))).toHaveLength(isMade ? 1 : 0);
  });

  it('a list confirmed that failed, or was undone, is open to be asked for', () => {
    expect(madeIn(message([onCard], { type: 'confirmation', state: 'confirmed' }, { type: 'notice', kind: 'error' }))).toEqual([]);
    expect(madeIn(message([onCard], { type: 'confirmation', state: 'confirmed' }, result('x', 'done')))).toEqual([]);
  });

  it('nothing of an answer from before this was kept', () => {
    expect(madeIn({ messageId: 'm', role: 'assistant', createdAt: '', state: 'complete', parts: [] })).toEqual([]);
  });
});
