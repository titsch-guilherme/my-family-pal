import { expect, it } from 'vitest';
import { makeChat } from './chat.ts';
import { ScriptedModel, call, say } from './scripted-model.ts';

it('nothing of the workout on the screen goes to a log (ADR-0065 §6)', async () => {
  const lines: string[] = [];
  const model = new ScriptedModel(call('log_workout_set', { reps: 11 }), say('Registrei.'));
  const chat = await makeChat(model, { service: () => Response.json({ session: null }) }, { write: (line) => void lines.push(line) });
  const sessionContext = { sessionId: 'session-1', revision: 7, workoutName: 'Treino secreto', exerciseIndex: 0, exerciseCount: 1, exerciseName: 'Exercício secreto', setIndex: 0, setCount: 3, suggestedWeightKg: 87.5 };
  await chat.send({ text: 'fiz 11', sessionContext });
  expect(lines.join('')).toContain('log_workout_set');
  expect(lines.join('')).not.toMatch(/secreto|87\.5/);
});
