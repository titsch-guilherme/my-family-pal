import { describe, expect, it } from 'vitest';
import type { Message, MessagePart } from '../src/domain/conversation.ts';
import { isOfSetDone, setToolFor as sureTool } from '../src/domain/logged-set.ts';
import { asksForMore } from '../src/domain/made-before.ts';
import type { WorkoutContext } from '../src/domain/workout.ts';

const PANEL: WorkoutContext = { sessionId: 's', revision: 3, workoutName: 'Treino A', exerciseIndex: 0, exerciseCount: 2, exerciseName: 'Afundo', setIndex: 2, setCount: 4, suggestedWeightKg: 30, suggestedReps: 10 };
const setToolFor = (text: string, history: readonly Message[], over: Partial<Record<keyof WorkoutContext, unknown>> = {}) => sureTool(text, history, { ...PANEL, ...over } as WorkoutContext)?.tool;

const answer = (parts: readonly MessagePart[], made = [{ tool: 'log_workout_set', args: { reps: 10 }, actionId: 'a1' }]): Message => ({ messageId: 'm1', role: 'assistant', createdAt: '', state: 'complete', parts, made });
const LOGGED = [answer([{ type: 'text', text: 'Registrei a série 2.' }])];

const SETS = [
  'fiz 10 com 30', 'Fiz 10 com 30.', 'fiz 10', 'fiz 10 reps', 'fiz 3 repetições com 80', 'eu fiz 10 com 32,5', 'fiz 10 com 32.5 kg', 'fiz dez com trinta', 'já fiz 12 com 30 quilos', 'fiz 10 com 30 de novo', 'fiz mais 10 com 30', 'repeti 10 com 30',
  'registra 10 com 30', 'did 10 with 30', 'I did 10 reps at 65 lb', 'just did 10 with 30', 'log 10 with 30', 'did 10 with 30 again',
];
const ONE_MORE = ['outra', 'mais uma', 'mais uma igual', 'fiz mais uma', 'fiz mais 1', 'foi mais uma', 'registra outra', 'outra série', 'repeti a mesma série', 'fiz a mesma', 'de novo', 'one more', 'another one', 'one more set', 'did the same', 'did the same set again', 'same again', 'fiz mais uma agora', 'did another one now', 'mais uma!'];

describe('setToolFor (DIV-2818)', () => {
  it.each(SETS)('"%s" logs a set', (text) => {
    expect(setToolFor(text, [])).toBe('log_workout_set');
    expect(asksForMore(text, false)).toBe(true);
  });

  it.each(ONE_MORE)('"%s" logs one more right after a set, and never on its own', (text) => {
    expect(setToolFor(text, LOGGED)).toBe('log_workout_set');
    expect(asksForMore(text, false)).toBe(true);
    expect(setToolFor(text, [])).toBeUndefined();
  });

  it.each(['foi outra', 'foi outra série', 'de novo!', 'De novo...', 'mais uma...', 'mais uma agora', 'outra agora', 'one more now', 'another one now', 'same again!', 'outra?', 'só mais uma', 'vou fazer mais uma'])('"%s", right after a set, may correct, complain or plan: it is left to the model', (text) => {
    expect(setToolFor(text, LOGGED)).toBeUndefined();
  });

  it('one more is left to the model when the set is off the phone, was undone, or something was asked', () => {
    const text: MessagePart = { type: 'text', text: 'Registrei a série 2.' };
    const sent = (state: string) => [answer([text, { type: 'session_action', action: 'log_set', state }])];
    expect(setToolFor('outra', sent('proposed'))).toBe('log_workout_set');
    expect(setToolFor('outra', sent('stale'))).toBeUndefined();
    expect(setToolFor('outra', [answer([text, { type: 'result_card', actionId: 'a1', undo: { state: 'done' } }])])).toBeUndefined();
    expect(setToolFor('outra', [answer([{ type: 'text', text: 'Registrei. Quer ver outra receita?' }])])).toBeUndefined();
    expect(setToolFor('outra', [...LOGGED, answer([{ type: 'text', text: 'De nada.' }], [])])).toBeUndefined();
  });

  it.each([
    'tem certeza?', 'você registrou?', 'obrigado', 'confere de novo', 'isso mesmo', 'done', 'feito?', 'feito...', 'não feito', 'feito, terminei', 'tudo feito', 'pronto pra próxima', 'fiz 10 com 30?', 'registrou 10 com 30', 'não fiz 10 com 30', 'na verdade fiz 12 com 30', '10 com 30', 'fiz 3', 'fiz mais duas', 'fiz 3 séries', 'fiz 3x10', 'fiz 3 por 10', 'fiz 3 com 30',
    'fiz 10 com 30 e 8 com 30', 'fiz 10 com 30, 8 com 25', 'fiz 10 no supino', 'fiz 10 com 30 na série 2', 'fiz 10 minutos', 'fiz 10 com 30 e doeu o ombro', 'comi 10 com 30', 'did 10 with 30?', 'did you do 10 with 30', 'fiz 10 com 30, terminei', '',
  ])('"%s" is left to the model', (text) => {
    expect(setToolFor(text, LOGGED)).toBeUndefined();
  });

  describe('"feito" alone logs the next planned set, as the panel has it (DEC-2952)', () => {
    const OFF: readonly string[] = ['stale', 'failed', 'undone'];

    it.each(['feito', 'Feito!', 'pronto', 'Pronto.'])('"%s" right after a set, and never on its own', (text) => {
      expect(sureTool(text, LOGGED, PANEL)).toEqual({ tool: 'log_workout_set', keeps: [] });
      expect(asksForMore(text, false)).toBe(true);
      expect(setToolFor(text, [])).toBeUndefined();
      // What is missing, the tool knows, and the model asks.
      for (const over of [{ suggestedWeightKg: undefined }, { suggestedReps: undefined }]) expect(setToolFor(text, LOGGED, over)).toBe('log_workout_set');
    });

    it.each([
      ['the last set without repetitions, which may be done', { setIndex: 3, suggestedReps: undefined }],
      ['the last set, which the app says is done', { setIndex: 3, setDone: true }],
      ['the planned sets are over', { setIndex: 4 }],
      ['the panel is in another exercise, still without a set', { exerciseIndex: 1, setIndex: 0 }],
    ])('%s: the model decides', (_name, over) => {
      expect(setToolFor('feito', LOGGED, over)).toBeUndefined();
    });

    it('with a question in between, or a set that is not on the phone, the model decides', () => {
      const text: MessagePart = { type: 'text', text: 'Registrei a série 2.' };
      expect(setToolFor('feito', [answer([{ type: 'text', text: 'Registrei. Foi a última?' }])])).toBeUndefined();
      expect(setToolFor('feito', [...LOGGED, answer([{ type: 'text', text: 'De nada.' }], [])])).toBeUndefined();
      for (const state of OFF) expect(setToolFor('feito', [answer([text, { type: 'session_action', action: 'log_set', state }])])).toBeUndefined();
      expect(setToolFor('feito', [answer([text, { type: 'result_card', actionId: 'a1', undo: { state: 'done' } }])])).toBeUndefined();
    });
  });
});

describe('isOfSetDone: only a message about a set already done may replace it (DEC-2952)', () => {
  const asked = (text: string) => [answer([{ type: 'text', text }])];

  it.each(['a primeira foi 9', 'na verdade fiz 12 com 30', 'foram 12, não 10', 'corrige a última para 32', 'errei, era 30', 'fiz 10 com 30 na série 2', 'the first was 9', 'change set 2 to 12', 'actually 12'])('"%s" is', (text) => {
    expect(isOfSetDone(text, LOGGED)).toBe(true);
  });

  it.each(['fiz 10 com 30', 'fiz 10 com 30, bem pesado', 'mais uma', 'foi mais uma', 'foi outra', 'feito', 'fiz a última, 10 com 30', 'sim', 'did 10 with 30', 'one more'])('"%s" is not', (text) => {
    expect(isOfSetDone(text, LOGGED)).toBe(false);
  });

  it('a short answer is about what was asked', () => {
    expect(isOfSetDone('12', asked('Qual é o valor certo da série 2?'))).toBe(true);
    expect(isOfSetDone('sim', asked('Quer corrigir a série 2?'))).toBe(true);
    expect(isOfSetDone('mais uma', asked('Quer corrigir a série 2?'))).toBe(false);
    expect(isOfSetDone('sim', asked('Quer corrigir a série 4, ou foi mais uma?'))).toBe(false);
    expect(isOfSetDone('12', asked('Corrigi a série 2.'))).toBe(false);
  });
});
