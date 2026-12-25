// The workout in progress of the local build: the sessions of `sessoes_de_treino`, in
// 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json, for each state of the prototype (`?state=treino-*`).

import type { Workout, WorkoutExercise, WorkoutSet } from '../../domain/workout.ts';
import type { WorkoutGateway } from '../../domain/workout-gateway.ts';

const at = (secondsAgo: number): string => new Date(Date.now() - secondsAgo * 1000).toISOString();
const PLAN: ReadonlyArray<readonly [name: string, sets: number, reps: number, loadKg?: number]> = [
  ['Barra fixa', 4, 8],
  ['Remada curvada com barra', 4, 10, 40],
  ['Remada unilateral com halter', 3, 12, 14],
  ['Pullover com halter', 3, 12, 12],
  ['Puxada na polia', 4, 10, 30],
  ['Rosca direta', 3, 12, 20],
  ['Tríceps corda', 3, 12, 18],
];

function exercise([name, count, reps, loadKg]: (typeof PLAN)[number], done: number, skipped = false): WorkoutExercise {
  const sets = Array.from({ length: count }, (_, index): WorkoutSet => ({ reps, ...(loadKg === undefined ? {} : { loadKg }), ...(index < done ? { completedAt: at(60) } : {}) }));
  return { exerciseId: name, name, logType: loadKg === undefined ? 'reps' : 'weight_reps', dumbbell: name.includes('halter'), sets, restSeconds: 90, supersetGroup: null, skipped };
}

const pull = (elapsedSeconds: number, revision: number, done: readonly number[], more: Partial<Workout> = {}): Workout => ({
  sessionId: 'ses-puxar-1',
  memberId: 'guilherme',
  recordedBy: 'guilherme',
  workoutId: 'puxar-1',
  name: 'Puxar 1',
  startedAt: at(elapsedSeconds),
  lastActivityAt: at(60),
  pausedSeconds: 0,
  pausedAt: null,
  stale: false,
  revision,
  exercises: PLAN.map((plan, index) => exercise(plan, done[index] ?? 0, done[index] === -1)),
  current: Math.max(0, done.length - 1),
  rest: null,
  ...more,
});
const minutes = (count: number, seconds = 0) => count * 60 + seconds;
/** On the fifth exercise, with the third one skipped. */
const middle = (done = 1, more: Partial<Workout> = {}) => pull(minutes(31, 20), 7, [4, 4, -1, 3, done], more);
const resting = () => ({ ...middle(2, { startedAt: at(minutes(32, 5)), revision: 8 }), rest: { endsAt: Date.now() + 72_000, totalSeconds: 90 } });
const lia = (): Workout => ({
  ...pull(15, 1, [0]),
  sessionId: 'ses-lia-a',
  memberId: 'lia',
  target: { memberId: 'lia', displayName: 'Lia' },
  workoutId: 'corpo-todo-a',
  name: 'Corpo todo A',
  exercises: ([['Agachamento sem carga', 3, 12], ['Flexão no joelho', 3, 10], ['Ponte de glúteos', 3, 12], ['Prancha', 3, 10]] as const).map((plan) => exercise(plan, 0)),
});

const SESSIONS: Readonly<Record<string, () => Workout>> = {
  'treino-em-andamento': () => middle(),
  'treino-inicio': () => pull(20, 1, [0]),
  'treino-serie': () => middle(),
  'treino-descanso': resting,
  'treino-serie-voz': resting,
  'treino-serie-desfeita': () => middle(),
  'treino-desatualizado': resting,
  'treino-fora-do-limite': () => middle(),
  'treino-duvida': () => middle(),
  'treino-dor': () => middle(),
  'treino-quanto-falta': () => middle(2),
  'treino-troca': () => middle(),
  'treino-recolhido': () => middle(),
  'treino-ultima': () => pull(minutes(57, 40), 32, [4, 4, 3, 3, 4, 3, 3]),
  'treino-confirmar-fim': () => middle(),
  'treino-descartar': () => middle(),
  'treino-sem-conexao': () => middle(),
  'treino-parado': () => middle(1, { stale: true }),
  'treino-recolhido-saida': () => middle(),
  'treino-dependente': lia,
};

/** Whether the panel is open in each state: `treino-em-andamento` is of who comes from the workout screen. */
export const PROTOTYPE_MODES: Readonly<Record<string, { readonly open?: boolean; readonly left?: boolean }>> = {
  ...Object.fromEntries(Object.keys(SESSIONS).map((state) => [state, { open: true }])),
  'treino-em-andamento': {},
  'treino-recolhido-saida': { left: true },
};

export function createFakeWorkoutGateway(state: string): WorkoutGateway {
  let workout = SESSIONS[state]?.() ?? null;
  const keep = (next: Workout): Promise<Workout> => {
    workout = { ...next, revision: next.revision + 1 };
    return Promise.resolve(workout);
  };
  return {
    active: () => Promise.resolve(workout),
    start() {
      workout = pull(0, 1, [0]);
      return Promise.resolve();
    },
    logSet: keep,
    save: keep,
    remember(next) {
      if (workout) workout = { ...workout, current: next.current, rest: next.rest };
    },
    finish({ sessionId, name, target, exercises }) {
      workout = null;
      const done = exercises.flatMap(({ sets }) => sets.filter(({ completedAt }) => completedAt));
      return Promise.resolve({
        sessionId,
        name,
        ...(target ? { target } : {}),
        exerciseCount: exercises.filter(({ sets }) => sets.some(({ completedAt }) => completedAt)).length,
        durationMinutes: 58,
        setCount: done.length,
        volumeKg: done.reduce((sum, { reps = 0, loadKg = 0 }) => sum + reps * loadKg, 0),
        records: [{ exerciseName: 'Puxada na polia', kind: 'max_load', value: 32 }],
      });
    },
    discard() {
      workout = null;
      return Promise.resolve();
    },
  };
}
