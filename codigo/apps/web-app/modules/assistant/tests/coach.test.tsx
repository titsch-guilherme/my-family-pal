// @vitest-environment jsdom
// The panel of the workout when something else writes on the same session, and when a change is not taken (RF-IA-TREINO).
import { act, fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { createCoach } from '../src/application/coach.ts';
import { workoutOfToday } from '../src/adapters/outbound/prototype-views.ts';
import { logged, type Workout } from '../src/domain/workout.ts';
import { button, DONE, FakeDevice, open, PULL, says, ScriptedGateway, ScriptedWorkouts, send, STARTED } from './harness.tsx';

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
const AT = '2026-12-08T12:30:00.000Z';
/** As in the service: a set goes on top of what is there, and a whole session with an old revision is refused. */
class SharedWorkouts extends ScriptedWorkouts {
  override logSet = (workout: Workout, exercise: number, index: number) => {
    const { session } = this;
    if (!session || this.failing) return Promise.reject(new TypeError('offline'));
    const done = workout.exercises[exercise]?.sets[index] ?? {};
    this.session = withSet({ ...session, revision: session.revision + 1 }, exercise, index, done);
    return Promise.resolve({ ...workout, revision: this.session.revision });
  };
  override save = (workout: Workout) => {
    if (workout.revision + 1 <= (this.session?.revision ?? 0)) return Promise.reject(new Error('stale-draft'));
    this.session = { ...workout, revision: workout.revision + 1 };
    return Promise.resolve(this.session);
  };
}
const withSet = (workout: Workout, exercise: number, index: number, done: object): Workout => ({
  ...workout,
  exercises: workout.exercises.map((other, i) => (i === exercise ? { ...other, sets: other.sets.map((set, n) => (n === index ? { ...set, ...done } : set)) } : other)),
});
async function coachOf(session: Workout) {
  const workouts = new SharedWorkouts(session);
  const coach = createCoach(workouts, new FakeDevice(), { open: true });
  await coach.refresh();
  return { workouts, coach };
}

it('records no load when the panel shows none, whatever was planned', () => {
  const set = logged(PULL, { reps: 10, loadKg: 0 }, Date.parse(AT)).exercises[1]?.sets[1];
  expect(set).toMatchObject({ reps: 10 });
  expect(set).not.toHaveProperty('loadKg');
});

it('keeps a set done elsewhere that the panel had not read', async () => {
  const { workouts, coach } = await coachOf(PULL);
  // Done by talking, on the third exercise.
  workouts.session = withSet({ ...PULL, revision: 8 }, 2, 0, { completedAt: AT });
  await Promise.all([coach.logSet(), coach.skip()]);
  await settled();
  expect(workouts.session?.exercises[2]?.sets[0]?.completedAt).toBe(AT);
  expect(workouts.session?.exercises[1]?.sets[1]?.completedAt).toBeDefined();
  expect(coach.current().workout?.exercises[2]?.sets[0]?.completedAt).toBe(AT);
  expect(coach.current().workout?.revision).toBe(9);
});

it('does not save the workout without its last set when the service did not take it', async () => {
  const almost = withSet(withSet(PULL, 1, 1, { completedAt: AT }), 1, 2, { completedAt: AT });
  const { workouts, coach } = await coachOf({ ...almost, current: 2 });
  workouts.failing = true;
  // "Concluir treino" shows as soon as the last set is touched.
  expect(await Promise.all([coach.logSet(), coach.finish()])).toEqual([false, undefined]);
  expect(workouts.calls).toEqual([]);
});

it('opens the workout screen on the session of the dependent', async () => {
  const gateway = await open(new ScriptedGateway(), undefined, '/assistant', new ScriptedWorkouts({ ...PULL, target: { memberId: 'lia', displayName: 'Lia' } }));
  await send('troca esse exercício');
  await gateway.say(
    STARTED,
    says('A troca de exercício é feita na tela do treino.'),
    { type: 'part.added', messageId: 'a1', partIndex: 1, part: { type: 'device_action', action: 'open_screen', labelKey: 'assistant.workout.openFull' } },
    DONE,
    'end',
  );
  expect(screen.getByRole('link', { name: 'Abrir treino completo' }).getAttribute('href')).toBe('/workouts/session?member=lia');
});

it('starts the workout of a dependent while the person has one in progress', async () => {
  const lia = { memberId: 'lia', displayName: 'Lia' };
  const workouts = new ScriptedWorkouts(PULL);
  await open(new ScriptedGateway(), { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [{ ...workoutOfToday(), target: lia }] }] }, '/assistant', workouts);
  await act(async () => void fireEvent.click(button('Começar treino')));
  expect(workouts.calls).toEqual(['start puxar-1 for lia']);
});

it('shows the load of a record as it was logged', async () => {
  const workouts = new ScriptedWorkouts({ ...PULL, exercises: PULL.exercises.map((exercise) => ({ ...exercise, sets: exercise.sets.map((set) => ({ ...set, completedAt: AT })) })) });
  workouts.finish = ({ sessionId, name }) =>
    Promise.resolve({ sessionId, name, exerciseCount: 3, durationMinutes: 58, setCount: 5, volumeKg: 6240.5, records: [{ exerciseName: 'Puxada na polia', kind: 'max_load', value: 32.25 }] });
  await open(new ScriptedGateway(), undefined, '/assistant', workouts);
  await act(async () => void fireEvent.click(button('Continuar com o assistente')));
  await act(async () => void fireEvent.click(button('Concluir treino')));
  expect(screen.getByText('Maior carga: 32,25 kg')).toBeTruthy();
});
