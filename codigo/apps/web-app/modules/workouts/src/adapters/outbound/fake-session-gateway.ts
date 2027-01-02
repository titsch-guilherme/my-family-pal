// In-memory guided session with the data of the approved prototypes ExecucaoTreino and ResumoTreino
// (05-design/telas/3-aprovado/saude-e-exercicios, round r09): Guilherme's "Puxar 1" (7 exercises, 3 sets each, 21 sets),
// Theo's "Corpo todo A", "Pernas 1", the free workout, and one seeded session per prototype state (`?state=`).
// "Hoje" is Tuesday 8 Dec 2026, 19:42. Names, muscles and equipment come from the base catalog (ART-EXERCICIOS).
// Synthetic data only.

import { searchExercises } from '@mfp/contracts/health/exercise-search.ts';
import { rankSwaps } from '@mfp/contracts/health/exercise-swap.ts';
import type { Call } from '../../domain/household-gateway.ts';
import { catalogExercises, sharedPrimaryMuscles } from '../../domain/exercises.ts';
import type { LibraryGateway } from '../../domain/library-gateway.ts';
import { sessionChanges, summarize, type ActiveSession, type FinishOptions, type FinishResult, type SavedSession, type SessionExercise, type SessionSet, type WorkoutTake } from '../../domain/session.ts';
import type { SetTimerState } from '../../domain/session-timer.ts';
import type { ExerciseChoice, SessionGateway } from '../../domain/session-gateway.ts';
import { estimatedOneRepMax, type ExerciseHistoryItem, type Workout } from '../../domain/workouts.ts';
import { GUILHERME, NOW, THEO } from './fake-household.ts';
import { oneOneArmRow } from './fake-library-gateway.ts';

type Meta = Omit<SessionExercise, 'sets' | 'restSeconds'>;

const CATALOG = new Map(catalogExercises('pt-BR').map((e) => [e.exerciseId, e]));

/** An exercise of the base catalog with what the member's history adds (last note, 1RM, previous best marks). */
const meta = (exerciseId: string, extra: Partial<Meta> = {}): Meta => {
  const e = CATALOG.get(exerciseId)!;
  return {
    exerciseId,
    exerciseName: e.name,
    logType: e.logType,
    ...(e.timerMode ? { timerMode: e.timerMode } : {}),
    equipment: e.equipment,
    primaryMuscles: e.primaryMuscles,
    secondaryMuscles: e.secondaryMuscles,
    ...extra,
  };
};

/** Exercises of the samples. The best marks are set so that the summary has the prototype's 2 records. */
export const EXERCISES: Readonly<Record<string, Meta>> = {
  'pull-up': meta('pull-up', { best: { reps: 6 } }),
  'barbell-bent-over-row': meta('barbell-bent-over-row', { best: { loadKg: 45, oneRmKg: 58, reps: 12 } }),
  'one-arm-dumbbell-row': meta('one-arm-dumbbell-row', { best: { loadKg: 28, oneRmKg: 36, reps: 12 } }),
  // RF-SAU-EXECUCAO-002 C01 and -007 C04: dumbbells in pairs, load per dumbbell.
  'dumbbell-pullover': meta('dumbbell-pullover', { oneRm: { kg: 19.5, fromLastSession: true }, best: { loadKg: 14, oneRmKg: 19.6, reps: 12 } }),
  'lat-pulldown': meta('lat-pulldown', { best: { loadKg: 60, oneRmKg: 80, reps: 12 } }),
  'seated-cable-row': meta('seated-cable-row', { best: { loadKg: 55, oneRmKg: 70, reps: 12 } }),
  'barbell-curl': meta('barbell-curl', { oneRm: { kg: 33, fromLastSession: true }, best: { loadKg: 27.5, oneRmKg: 36, reps: 12 } }),
  'triceps-rope-pushdown': meta('triceps-rope-pushdown', { best: { loadKg: 25, oneRmKg: 33, reps: 12 } }),
  'back-squat': meta('back-squat'),
  'leg-press-45': meta('leg-press-45'),
  'lying-leg-curl': meta('lying-leg-curl'),
  'standing-calf-raise': meta('standing-calf-raise'),
  'push-up': meta('push-up'),
  'goblet-squat': meta('goblet-squat'),
  plank: meta('plank'),
  running: meta('running'),
  'side-bridge': meta('side-bridge'),
  'incline-dumbbell-press': meta('incline-dumbbell-press', { best: { loadKg: 22, oneRmKg: 30, reps: 12 } }),
  'cable-crossover': meta('cable-crossover', { best: { loadKg: 17.5, oneRmKg: 24, reps: 15 } }),
  'dumbbell-shrug': meta('dumbbell-shrug'),
};

/** A base exercise as the session lists it, with the member's history where the samples have it. */
const exerciseMeta = (exerciseId: string): Meta => EXERCISES[exerciseId] ?? meta(exerciseId);

/** Last values of each exercise (the swap/add sheet and new sets). */
const LAST: Readonly<Record<string, SessionSet>> = {
  'dumbbell-shrug': { reps: 12, loadKg: 20 },
  'one-arm-dumbbell-row': { reps: 10, loadKg: 26 },
  'seated-cable-row': { reps: 10, loadKg: 50 },
  'lat-pulldown': { reps: 10, loadKg: 50 },
  'incline-dumbbell-press': { reps: 10, loadKg: 20 },
  'cable-crossover': { reps: 12, loadKg: 15 },
};

const sets = (...values: ReadonlyArray<SessionSet>): SessionSet[] => values.map((v) => ({ ...v }));
const rep = (n: number, v: SessionSet): SessionSet[] => Array.from({ length: n }, () => ({ ...v }));
const ex = (id: string, restSeconds: number, s: SessionSet[], extra: Partial<SessionExercise> = {}): SessionExercise => ({ ...EXERCISES[id]!, restSeconds, sets: s, ...extra });

const at = (ms: number) => new Date(ms).toISOString();
const MIN = 60_000;
/** Sets done "now" (the prototypes' clock). */
const done = (v: SessionSet, minutesAgo = 10): SessionSet => ({ ...v, completedAt: at(NOW - minutesAgo * MIN) });
/** Today at a local time (the prototypes' "hoje às 7:42"). */
const todayAt = (hours: number, minutes: number): number => {
  const d = new Date(NOW);
  d.setHours(hours, minutes, 0, 0);
  return d.getTime();
};

/** Workouts of the samples (also used when the library has no such workout). */
const WORKOUTS: Readonly<Record<string, { readonly memberId: string; readonly name: string; readonly planDay: number | null; readonly exercises: () => SessionExercise[] }>> = {
  'w-pull-1': {
    memberId: GUILHERME,
    name: 'Puxar 1',
    planDay: 2,
    exercises: () => [
      ex('pull-up', 120, sets({ reps: 6 }, { reps: 5 }, { reps: 5 })),
      ex('barbell-bent-over-row', 90, rep(3, { reps: 10, loadKg: 40 })),
      ex('one-arm-dumbbell-row', 60, rep(3, { reps: 10, loadKg: 26 })),
      ex('dumbbell-pullover', 60, rep(3, { reps: 12, loadKg: 14 })),
      ex('lat-pulldown', 60, rep(3, { reps: 10, loadKg: 50 })),
      ex('barbell-curl', 60, sets({ reps: 12, loadKg: 25 }, { reps: 10, loadKg: 25 }, { reps: 10, loadKg: 25 }), { supersetGroup: 1 }),
      ex('triceps-rope-pushdown', 90, rep(3, { reps: 12, loadKg: 22.5 }), { supersetGroup: 1 }),
    ],
  },
  'w-legs-1': {
    memberId: GUILHERME,
    name: 'Pernas 1',
    planDay: 3,
    exercises: () => [
      ex('back-squat', 120, rep(4, { reps: 8, loadKg: 60 })),
      ex('leg-press-45', 90, rep(3, { reps: 12, loadKg: 120 })),
      ex('lying-leg-curl', 60, rep(3, { reps: 12, loadKg: 35 })),
      ex('standing-calf-raise', 45, rep(3, { reps: 15, loadKg: 40 })),
    ],
  },
  'w-theo-a': {
    memberId: THEO,
    name: 'Corpo todo A',
    planDay: 1,
    exercises: () => [
      ex('goblet-squat', 60, rep(3, { reps: 12, loadKg: 8 })),
      ex('push-up', 60, rep(3, { reps: 10 })),
      ex('one-arm-dumbbell-row', 90, rep(3, { reps: 12, loadKg: 6 }), { oneRm: { kg: 8.5, fromLastSession: true }, best: { loadKg: 7, oneRmKg: 9.5, reps: 12 } }),
      ex('plank', 60, rep(3, { durationSeconds: 30 })),
    ],
  },
  'w-cardio-core': {
    memberId: GUILHERME,
    name: 'Cardio e core',
    planDay: null,
    exercises: () => [
      ex('running', 60, [{ durationSeconds: 1200 }]),
      ex('plank', 60, rep(3, { durationSeconds: 30 })),
      ex('side-bridge', 60, rep(2, { durationSeconds: 30 })),
    ],
  },
};

/** States of ExecucaoTreino with a set done by time (RF-SAU-EXECUCAO-016): the exercise on screen and its clock. */
const TIMED: Readonly<Record<string, { readonly current: number; readonly elapsed: number; readonly timer?: Partial<SetTimerState> & { readonly runningFor: number } }>> = {
  contagem: { current: 1, elapsed: 32 * 60 + 14 },
  contagemPreparo: { current: 1, elapsed: 32 * 60 + 14, timer: { phase: 'prepare', runningFor: 1 } },
  contagemCorrendo: { current: 1, elapsed: 32 * 60 + 14, timer: { runningFor: 12 } },
  contagemPausada: { current: 1, elapsed: 32 * 60 + 14, timer: { runningFor: 12, paused: { elapsedMs: 12_000, by: 'set' } } },
  contagemFim: { current: 1, elapsed: 32 * 60 + 14 },
  contagemLado: { current: 2, elapsed: 32 * 60 + 14, timer: { phase: 'switch', perSide: true, firstSide: 30, runningFor: 1 } },
  cronometro: { current: 0, elapsed: 8 },
  cronometroCorrendo: { current: 0, elapsed: 12 * 60 + 54, timer: { runningFor: 12 * 60 + 46 } },
  cronometroAlvo: { current: 0, elapsed: 23 * 60 + 49, timer: { runningFor: 23 * 60 + 41 } },
};

/** "Cardio e core" as those states show it: the exercises before the one on screen are done. */
function timedInProgress(variant: string): ActiveSession {
  const { current, elapsed, timer } = TIMED[variant]!;
  const list = WORKOUTS['w-cardio-core']!.exercises().map((e, i) => (i < current ? { ...e, sets: e.sets.map((s) => done(s, 5)) } : e));
  if (variant === 'contagemFim') list[1] = { ...list[1]!, sets: list[1]!.sets.map((s, i) => (i === 0 ? done(s, 0) : s)) };
  const { runningFor = 0, ...clock } = timer ?? {};
  return {
    sessionId: `s-${variant}`,
    memberId: GUILHERME,
    workoutId: 'w-cardio-core',
    workoutName: 'Cardio e core',
    startedAt: at(NOW - elapsed * 1000),
    lastActivityAt: at(NOW),
    exercises: list,
    recordedBy: GUILHERME,
    stale: false,
    revision: 4,
    current,
    rest: variant === 'contagemFim' ? { endsAt: NOW + 58_000, totalSeconds: 60, exercise: 1 } : null,
    timer: timer
      ? { exercise: current, set: 0, mode: current === 0 ? 'stopwatch' : 'countdown', targetSeconds: list[current]!.sets[0]!.durationSeconds!, phase: 'run', startedAt: NOW - runningFor * 1000, ...clock }
      : null,
    pausedSeconds: 0,
    pausedAt: null,
  };
}

const SUMMARY_STATES = ['resumo', 'porFazer', 'corrigir', 'incompleto', 'descartar', 'salvo', 'semRede', 'semRecorde', 'variasMudancas'];
/** Rest of the states that show one, after the first set of "Pullover com halter". */
const RESTING: Readonly<Record<string, ActiveSession['rest']>> = {
  descanso: { endsAt: NOW + 58_000, totalSeconds: 60, exercise: 3 },
  historico: { endsAt: NOW + 58_000, totalSeconds: 60, exercise: 3 },
  primeiraVez: { endsAt: NOW + 58_000, totalSeconds: 60, exercise: 3 },
  descansoFim: { endsAt: NOW - 1000, totalSeconds: 60, exercise: 3 },
  pausado: { endsAt: NOW + 40_000, totalSeconds: 60, exercise: 3, paused: { leftMs: 40_000, by: 'workout' } },
  descansoPausado: { endsAt: NOW + 40_000, totalSeconds: 60, exercise: 3, paused: { leftMs: 40_000, by: 'rest' } },
  // "+15 s" tapped: "Usar 1:15 sempre" is offered.
  descansoAjustado: { endsAt: NOW + 73_000, totalSeconds: 75, exercise: 3, adjustedBy: 15 },
};
/** States of ExecucaoTreino with "Pullover com halter" on screen and its first set done (no rest running). */
const AFTER_FIRST_SET = ['permissao', 'menu', 'trocarNaHora', 'trocarBusca', 'adicionarNaHora'];

/** "Puxar 1" in progress as ExecucaoTreino shows it: the first three exercises done (9 of 21 sets), "Pullover com halter" on screen. */
function pullInProgress(variant: string): ActiveSession {
  const list = WORKOUTS['w-pull-1']!.exercises();
  const doneAll = (i: number) => ({ ...list[i]!, sets: list[i]!.sets.map((s) => done(s, 20)) });
  list[0] = { ...list[0]!, sets: sets(done({ reps: 6 }, 30), done({ reps: 5 }, 28), done({ reps: 6 }, 26)) };
  list[1] = doneAll(1);
  list[2] = doneAll(2);
  let current = 3;
  let rest: ActiveSession['rest'] = null;
  if (variant === 'pesoCorporal') {
    list[0] = { ...list[0]!, sets: sets(done({ reps: 6 }, 3), done({ reps: 5 }, 1), { reps: 5 }) };
    list[1] = WORKOUTS['w-pull-1']!.exercises()[1]!;
    list[2] = WORKOUTS['w-pull-1']!.exercises()[2]!;
    current = 0;
  } else if (variant === 'ultimo') {
    for (const i of [3, 4, 5]) list[i] = doneAll(i);
    list[6] = { ...list[6]!, oneRm: { kg: 28, fromLastSession: true }, sets: rep(3, done({ reps: 12, loadKg: 20 }, 1)) };
    current = 6;
  } else if (variant === 'superset') {
    // "Remada curvada com barra" left with 2 of 3 sets: done in part.
    list[1] = { ...list[1]!, sets: list[1]!.sets.map((x, i) => (i === 2 ? WORKOUTS['w-pull-1']!.exercises()[1]!.sets[2]! : x)) };
    list[3] = doneAll(3);
    list[4] = { ...list[4]!, skipped: true };
    list[5] = { ...list[5]!, sets: [done({ reps: 12, loadKg: 25 }, 2), { reps: 10, loadKg: 25 }, { reps: 10, loadKg: 25 }] };
    list[6] = { ...list[6]!, sets: [done({ reps: 12, loadKg: 22.5 }, 1), { reps: 12, loadKg: 22.5 }, { reps: 12, loadKg: 22.5 }] };
    current = 5;
  } else if (variant in RESTING || AFTER_FIRST_SET.includes(variant)) {
    list[3] = { ...list[3]!, sets: [done({ reps: 14, loadKg: 14 }, 0), { reps: 12, loadKg: 14 }, { reps: 12, loadKg: 14 }] };
    rest = RESTING[variant] ?? null;
    if (variant === 'primeiraVez') {
      // Never done before: no best to beat, no 1RM and no note from last time (RF-SAU-EXERCICIO-006 C03).
      const { oneRm: _oneRm, best: _best, ...pullover } = list[3]!;
      list[3] = pullover;
    }
  }
  const stale = variant === 'retomar';
  // "Puxar 1, hoje às 7:42. Você registrou 9 de 21 séries." (more than 6 hours without activity).
  const lastActivity = stale ? todayAt(7, 42) : NOW;
  return {
    sessionId: `s-${variant}`,
    memberId: GUILHERME,
    workoutId: 'w-pull-1',
    workoutName: 'Puxar 1',
    // The plan's emAndamento and sessaoAberta show "começou às 7:42" (TreinosPlano r11).
    startedAt: at(stale ? todayAt(7, 10) : ['emAndamento', 'sessaoAberta'].includes(variant) ? todayAt(7, 42) : NOW - (32 * 60 + 14) * 1000),
    lastActivityAt: at(lastActivity),
    exercises: list,
    recordedBy: GUILHERME,
    stale,
    revision: 12,
    planDay: 2,
    current,
    rest,
    pausedSeconds: 0,
    pausedAt: variant === 'pausado' ? at(NOW) : null,
  };
}

/** Theo's "Corpo todo A" led by Guilherme: exercise 3 of 4 ("Remada unilateral com halter", 6 kg × 12 × 3). */
function theoInProgress(): ActiveSession {
  const list = WORKOUTS['w-theo-a']!.exercises();
  list[0] = { ...list[0]!, sets: list[0]!.sets.map((s) => done(s, 10)) };
  list[1] = { ...list[1]!, sets: list[1]!.sets.map((s) => done(s, 5)) };
  return {
    sessionId: 's-dependente',
    memberId: THEO,
    workoutId: 'w-theo-a',
    workoutName: 'Corpo todo A',
    startedAt: at(NOW - (14 * 60 + 5) * 1000),
    lastActivityAt: at(NOW),
    exercises: list,
    recordedBy: GUILHERME,
    stale: false,
    revision: 6,
    planDay: 1,
    current: 2,
    rest: null,
  };
}

/** States of the main screens with a workout in progress (Objetivos, RF-SAU-EXECUCAO-015). */
export const SESSION_BAR_STATES: ReadonlyArray<string> = ['treinoEmAndamento', 'avisoComTreino', 'treinoDescanso', 'treinoPausado', 'treinoDoTheo'];

/** "Puxar 1 · 12:04 · Exercício 3 de 7", resting for 45 s more or paused; or Theo's, 8:30 in, at the second exercise. */
function onSessionBar(variant: string): ActiveSession {
  const ago = (min: number, s: number) => at(NOW - (min * 60 + s) * 1000);
  if (variant === 'treinoDoTheo') return { ...theoInProgress(), startedAt: ago(8, 30), current: 1 };
  return {
    ...pullInProgress(variant),
    startedAt: ago(12, 4),
    current: 2,
    rest: variant === 'treinoDescanso' ? { endsAt: NOW + 45_000, totalSeconds: 60, exercise: 2 } : null,
    pausedAt: variant === 'treinoPausado' ? at(NOW) : null,
  };
}

const pending = (e: SessionExercise): SessionExercise => ({ ...e, sets: e.sets.map(({ completedAt: _c, ...v }) => v) });

/**
 * The session ResumoTreino summarizes: 7 exercises, 21 sets, 6.748 kg, 2 records (Barra fixa 7 repetições, Pullover
 * 14 kg × 14), 58 minutes; "Remada baixa no cabo" swapped for today.
 */
function pullToSummarize(variant: string): ActiveSession {
  const d = (v: SessionSet) => done(v, 5);
  const list: SessionExercise[] = [
    ex('pull-up', 120, sets(d({ reps: 6 }), d({ reps: 5 }), d({ reps: 7 }))),
    ex('seated-cable-row', 90, sets(d({ loadKg: 50, reps: 10 }), d({ loadKg: 50, reps: 10 }), d({ loadKg: 50, reps: 9 })), {
      swappedFrom: { exerciseId: 'barbell-bent-over-row', exerciseName: EXERCISES['barbell-bent-over-row']!.exerciseName },
    }),
    // The workout's order (r12): "Remada unilateral com halter" 22 kg × 10 in the three sets, then "Pullover com halter".
    ex('one-arm-dumbbell-row', 60, rep(3, d({ loadKg: 22, reps: 10 }))),
    ex('dumbbell-pullover', 60, sets(d({ loadKg: 14, reps: 14 }), d({ loadKg: 14, reps: 12 }), d({ loadKg: 14, reps: 12 }))),
    // Loads that keep the prototype's 6.748 kg (and its 2 records) with the r12 row; hidden behind "Ver os outros 3 exercícios".
    ex('lat-pulldown', 60, sets(d({ loadKg: 56, reps: 12 }), d({ loadKg: 56, reps: 12 }), d({ loadKg: 60, reps: 10 }))),
    ex('barbell-curl', 60, sets(d({ loadKg: 25, reps: 12 }), d({ loadKg: 26, reps: 10 }), d({ loadKg: 26, reps: 10 })), { supersetGroup: 1 }),
    ex('triceps-rope-pushdown', 90, rep(3, d({ loadKg: 22.5, reps: 12 })), { supersetGroup: 1 }),
  ];
  // incompleto: "Concluir com 18 de 21 séries?" / "Faltam Tríceps corda."; semRecorde: nothing done.
  // variasMudancas (SAU-P-43): "Prancha" added and "Pullover com halter" with 5 sets, one more than in the workout.
  if (variant === 'variasMudancas') {
    list[3] = { ...list[3]!, sets: [...list[3]!.sets, d({ loadKg: 14, reps: 12 }), d({ loadKg: 14, reps: 12 })], setsChanged: true, workoutSets: 4 };
    list.push(ex('plank', 60, rep(3, d({ durationSeconds: 30 })), { added: true }));
  }
  const exercises = variant === 'semRecorde' ? list.map(pending) : ['incompleto', 'porFazer'].includes(variant) ? list.map((e, i) => (i === 6 ? pending(e) : e)) : list;
  return {
    sessionId: `s-${variant}`,
    memberId: GUILHERME,
    workoutId: 'w-pull-1',
    workoutName: 'Puxar 1',
    startedAt: at(NOW - 58 * MIN),
    lastActivityAt: at(NOW),
    exercises,
    recordedBy: GUILHERME,
    stale: false,
    revision: 30,
    planDay: 2,
    current: 6,
    rest: null,
    unsynced: variant === 'semRede',
  };
}

/** The free workout ResumoTreino `livre` summarizes: 2 exercises, 6 sets, 1.660 kg, 24 minutes, no records. */
export function freeToSummarize(): ActiveSession {
  const d = (v: SessionSet) => done(v, 3);
  return {
    sessionId: 's-livre-resumo',
    memberId: GUILHERME,
    workoutId: null,
    workoutName: null,
    startedAt: at(NOW - 24 * MIN),
    lastActivityAt: at(NOW),
    exercises: [
      ex('incline-dumbbell-press', 90, sets(d({ loadKg: 20, reps: 10 }), d({ loadKg: 20, reps: 10 }), d({ loadKg: 20, reps: 8 })), { added: true }),
      ex('cable-crossover', 60, rep(3, d({ loadKg: 15, reps: 12 })), { added: true }),
    ],
    recordedBy: GUILHERME,
    stale: false,
    revision: 9,
    current: 1,
    rest: null,
  };
}

/** The saved workouts of ResumoTreino `jaSalvo*`, as the assistant opens them (RF-SAU-EXECUCAO-017). */
export function savedSession(variant: string): SavedSession {
  const free = variant === 'jaSalvoLivre';
  const session = free ? freeToSummarize() : pullToSummarize(variant);
  // Already taken: the workout has today's exercise, so it is no longer a swap.
  const taken = variant === 'jaSalvoAtualizado';
  const exercises = taken ? session.exercises.map(({ swappedFrom: _s, ...e }) => e) : session.exercises;
  return {
    sessionId: `s-${variant}`,
    memberId: session.memberId,
    workoutName: session.workoutName,
    performedAt: at(NOW),
    summary: summarize({ ...session, exercises }, NOW),
    changes: free || taken ? null : { ...sessionChanges(session), other: false, loadsDiffer: true },
    canSaveAsWorkout: free,
    ...(free ? {} : { note: 'Dormi mal, o ombro incomodou na remada.' }),
  };
}

/** The empty free workout ExecucaoTreino `livre` starts with. */
const freeEmpty = (): ActiveSession => ({
  sessionId: 's-livre',
  memberId: GUILHERME,
  workoutId: null,
  workoutName: null,
  startedAt: at(NOW - 12_000),
  lastActivityAt: at(NOW),
  exercises: [],
  recordedBy: GUILHERME,
  stale: false,
  revision: 1,
  current: 0,
  rest: null,
});

/** Whether the page is ResumoTreino (the `livre` state exists on both screens). */
const onSummaryPage = (): boolean => {
  try {
    return (globalThis.location?.pathname ?? '').endsWith('/session/summary');
  } catch {
    return false;
  }
};

function seed(variant: string | null, summary: boolean): Map<string, ActiveSession> {
  const map = new Map<string, ActiveSession>();
  if (!variant) return map;
  if (variant === 'livre') map.set(GUILHERME, summary ? freeToSummarize() : freeEmpty());
  else if (SUMMARY_STATES.includes(variant)) map.set(GUILHERME, pullToSummarize(variant));
  else if (variant in TIMED) map.set(GUILHERME, timedInProgress(variant));
  else if (SESSION_BAR_STATES.includes(variant)) {
    const s = onSessionBar(variant);
    map.set(s.memberId, s);
  } else if (variant === 'dependente') map.set(THEO, theoInProgress());
  else if (!['segundoPlano', 'naoIniciado'].includes(variant)) map.set(GUILHERME, pullInProgress(variant));
  return map;
}

/** Estimated 1RM of the last six sessions of "Pullover com halter" (history sheet). */
const PULLOVER_HISTORY: ReadonlyArray<[string, number]> = [
  ['2026-11-04', 16],
  ['2026-11-11', 17],
  ['2026-11-18', 17.5],
  ['2026-11-25', 18.5],
  ['2026-11-28', 19],
  ['2026-12-02', 19.5],
];

export interface FakeSessionState {
  variant: string | null;
  sessions: Map<string, ActiveSession>;
  logged: Array<{ readonly sessionId: string; readonly exercise: number; readonly set: number }>;
  drafts: ActiveSession[];
  finished: Array<{ readonly session: ActiveSession; readonly options: FinishOptions }>;
  discarded: string[];
  /** Saved sessions by id, and what was taken from each to its workout. */
  saved: Map<string, SavedSession>;
  taken: Array<{ readonly sessionId: string; readonly take: WorkoutTake }>;
  /** Sessions whose workout changed after them: taking them is refused. */
  changedLater: Set<string>;
  /** Sessions of an exercise, newest first, when a scenario needs its own (RF-SAU-EXECUCAO-012). */
  history: Map<string, ReadonlyArray<ExerciseHistoryItem>>;
  /** No network: finishing keeps the session on the device as "Não sincronizada". */
  offline: boolean;
}

/** Sessions of an exercise at one load, newest first: the reps of each set, one list per session. */
export const sessionsAt = (loadKg: number, ...sessions: ReadonlyArray<ReadonlyArray<number>>): ReadonlyArray<ExerciseHistoryItem> =>
  sessions.map((reps, i) => ({
    sessionId: `h-${i}`,
    performedAt: at(NOW - (i + 1) * 6 * 24 * 60 * MIN),
    workoutName: 'Puxar 1',
    sets: reps.map((r, setIndex) => ({ setIndex, reps: r, loadKg })),
    estimatedOneRepMaxKg: estimatedOneRepMax(loadKg, Math.max(...reps)),
    volumeKg: reps.reduce((n, r) => n + r * loadKg * 2, 0),
  }));

/** One session of an exercise done by time, with the seconds of each set. */
function timesAt(...seconds: ReadonlyArray<number>): ReadonlyArray<ExerciseHistoryItem> {
  return [{ sessionId: 'h-0', performedAt: at(NOW - 6 * 24 * 60 * MIN), workoutName: 'Cardio e core', sets: seconds.map((durationSeconds, setIndex) => ({ setIndex, durationSeconds })), estimatedOneRepMaxKg: null, volumeKg: 0 }];
}

/** Note left on the pullover in the last session ("Nota da última vez"); the state sugestaoCarga has none. */
const PULLOVER_NOTE = 'banco no furo 3; segurar 1 s embaixo.';
const noted = ([last, ...older]: ReadonlyArray<ExerciseHistoryItem>): ReadonlyArray<ExerciseHistoryItem> => [{ ...last!, note: PULLOVER_NOTE }, ...older];

/** "última vez: 21:10", "30 s" and "25 s" of the timed states. */
const TIMED_HISTORY: ReadonlyArray<[string, ReadonlyArray<ExerciseHistoryItem>]> = [
  ['running', timesAt(1270)],
  ['plank', timesAt(30, 30, 25)],
  ['side-bridge', timesAt(25, 20)],
];

/** `summary`: seed for ResumoTreino (by default, when the page is the summary). */
export const createFakeSessionState = (variant: string | null = null, summary = onSummaryPage()): FakeSessionState => ({
  variant,
  sessions: seed(variant, summary),
  logged: [],
  drafts: [],
  finished: [],
  discarded: [],
  saved: new Map(variant?.startsWith('jaSalvo') ? [[`s-${variant}`, savedSession(variant)]] : []),
  taken: [],
  changedLater: new Set(),
  history: new Map(variant && variant in TIMED ? TIMED_HISTORY : variant && variant !== 'historico' ? [['dumbbell-pullover', variant === 'primeiraVez' ? [] : variant === 'sugestaoCarga' ? sessionsAt(14, [12, 12, 12], [12, 12, 12], [13, 12, 12]) : noted(sessionsAt(14, [12, 12, 12, 10], [12, 12, 12]))]] : []),
  offline: variant === 'semRede',
});

const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

async function fromLibrary(library: LibraryGateway, workoutId: string): Promise<{ name: string; memberId: string; exercises: SessionExercise[] } | null> {
  if (typeof library.getWorkout !== 'function') return null;
  try {
    const w: Workout = await library.getWorkout(workoutId);
    return {
      name: w.name,
      memberId: w.memberId,
      exercises: w.exercises.map((e) => ({
        ...(EXERCISES[e.exerciseId] ?? { exerciseId: e.exerciseId, exerciseName: e.exerciseName, logType: e.logType, ...(e.timerMode ? { timerMode: e.timerMode } : {}), equipment: e.equipment, primaryMuscles: [], secondaryMuscles: [] }),
        exerciseName: e.exerciseName,
        sets: e.sets.map((s) => ({ ...s })),
        restSeconds: e.restSeconds,
        supersetGroup: e.supersetGroup ?? null,
      })),
    };
  } catch {
    return null;
  }
}

export function createFakeSessionGateway(state: FakeSessionState, library: LibraryGateway, latencyMs = 0): SessionGateway {
  /** A workout of the library or of the samples, copied into a session. */
  const copyOf = async (memberId: string, workoutId: string | null, sessionId: string, revision: number): Promise<ActiveSession> => {
    const own = workoutId ? WORKOUTS[workoutId] : undefined;
    // The "not started" state shows the sample workout of the other states of the screen.
    const lib = workoutId && state.variant !== 'naoIniciado' ? await fromLibrary(library, workoutId) : null;
    return {
      sessionId,
      memberId,
      workoutId,
      workoutName: lib?.name ?? own?.name ?? null,
      startedAt: at(NOW),
      lastActivityAt: at(NOW),
      exercises: lib?.exercises ?? own?.exercises() ?? [],
      recordedBy: GUILHERME,
      stale: false,
      revision,
      planDay: own?.planDay ?? null,
      current: 0,
      rest: null,
      pausedSeconds: 0,
      pausedAt: null,
    };
  };
  const find = (sessionId: string) => [...state.sessions.values()].find((s) => s.sessionId === sessionId);
  return {
    async getActiveSession(memberId) {
      await sleep(latencyMs);
      return state.sessions.get(memberId) ?? null;
    },
    getSessionProgress(memberId, call) {
      return this.getActiveSession(memberId, call);
    },
    async previewSession(memberId, workoutId) {
      await sleep(latencyMs);
      return copyOf(memberId, workoutId, `preview-${workoutId}`, 0);
    },
    async startSession(memberId, workoutId, sessionId) {
      await sleep(latencyMs);
      if (state.sessions.has(memberId)) throw Object.assign(new Error('session_in_progress'), { status: 409 });
      const session = await copyOf(memberId, workoutId, sessionId, 1);
      state.sessions.set(memberId, session);
      return session;
    },
    async logSet(session, exercise, set) {
      state.logged.push({ sessionId: session.sessionId, exercise, set });
      return this.saveDraft(session);
    },
    async saveDraft(session) {
      await sleep(latencyMs);
      const saved = { ...session, revision: session.revision + 1 };
      if (find(session.sessionId)) state.sessions.set(session.memberId, saved);
      state.drafts.push(saved);
      return saved;
    },
    async keepOnDevice(session) {
      if (find(session.sessionId)) state.sessions.set(session.memberId, session);
      return session;
    },
    async finishSession(session, options): Promise<FinishResult> {
      await sleep(latencyMs);
      const next = session.workoutId === 'w-pull-1' ? { position: 3, workoutName: 'Pernas 1' } : null;
      if (state.offline) {
        state.sessions.set(session.memberId, { ...session, unsynced: true });
        return { next, offline: true };
      }
      if (!state.finished.some((f) => f.session.sessionId === session.sessionId)) {
        state.finished.push({ session, options });
        // Free workout saved as a new one: today's exercises and sets become the workout (RN-SAU-EXECUCAO-006).
        if (options.saveAsNewWorkoutName)
          await library.createWorkout(session.memberId, {
            name: options.saveAsNewWorkoutName,
            exercises: session.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.map(({ completedAt: _c, ...v }) => v), restSeconds: e.restSeconds })),
          });
      }
      state.sessions.delete(session.memberId);
      const workoutEdited = (options.updateWorkout || options.useTodayLoadsAsTargets) && state.changedLater.has(session.sessionId);
      return { next, offline: false, ...(workoutEdited ? { workoutEdited } : {}) };
    },
    async discardSession(session) {
      await sleep(latencyMs);
      state.discarded.push(session.sessionId);
      state.sessions.delete(session.memberId);
    },
    async getSavedSession(sessionId) {
      await sleep(latencyMs);
      const saved = state.saved.get(sessionId);
      if (!saved) throw Object.assign(new Error('session-not-found'), { status: 404 });
      return saved;
    },
    async takeToWorkout(sessionId, take) {
      await sleep(latencyMs);
      if (state.changedLater.has(sessionId)) return 'changed';
      state.taken.push({ sessionId, take });
      const saved = state.saved.get(sessionId)!;
      if (take.saveAsNewWorkoutName)
        await library.createWorkout(saved.memberId, {
          name: take.saveAsNewWorkoutName,
          exercises: saved.summary.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.map(({ completedAt: _c, ...v }) => v), restSeconds: e.restSeconds })),
        });
      state.saved.set(sessionId, { ...saved, changes: null, canSaveAsWorkout: false });
      return 'updated';
    },
    async exerciseHistory(_memberId, exerciseId, _call?: Call): Promise<ReadonlyArray<ExerciseHistoryItem>> {
      await sleep(latencyMs);
      const own = state.history.get(exerciseId);
      if (own) return own;
      if (exerciseId !== 'dumbbell-pullover') return [];
      return PULLOVER_HISTORY.map(([date, oneRm], i) => {
        const last = i === PULLOVER_HISTORY.length - 1;
        const reps = last ? [12, 12, 12, 10] : [12, 12, 10];
        const load = last ? 14 : Math.round((oneRm / 1.4) * 2) / 2;
        const s = reps.map((r, k) => ({ setIndex: k, reps: r, loadKg: load, completedAt: `${date}T19:00:00Z` }));
        return {
          sessionId: `h-${date}`,
          performedAt: `${date}T19:00:00Z`,
          workoutName: 'Puxar 1',
          sets: s,
          estimatedOneRepMaxKg: last ? estimatedOneRepMax(14, 12) : oneRm,
          volumeKg: s.reduce((n, x) => n + x.loadKg * x.reps * 2, 0),
          ...(last ? { note: PULLOVER_NOTE } : {}),
        };
      }).reverse();
    },
    async exerciseChoices(_memberId, exerciseId, text): Promise<ReadonlyArray<ExerciseChoice>> {
      await sleep(latencyMs);
      const q = text.trim().toLocaleLowerCase('pt-BR');
      // As the service, which does not know the session: the use case takes out, or marks, the ones already in it.
      const offered = [...CATALOG.values()].filter((e) => e.status !== 'inactive' && (q || e.exerciseId !== exerciseId) && (state.variant !== 'trocarBuscaJaNoTreino' || oneOneArmRow(e)));
      // Typed text: the same relevance order as the real app (ADR-0076).
      if (q) return searchExercises(offered.map((e) => ({ ...e, synonyms: e.synonyms ?? [] })), text, { locale: 'pt-BR' }).map((e) => ({ exercise: exerciseMeta(e.exerciseId), ...(LAST[e.exerciseId] ? { last: LAST[e.exerciseId] } : {}) }));
      // A swap (RN-SAU-TREINO-014): without a search it lists only exercises sharing a primary muscle. Adding: by name.
      const source = exerciseId ? CATALOG.get(exerciseId) : undefined;
      const list = source
        ? rankSwaps(offered.filter((e) => sharedPrimaryMuscles(e, source) > 0), source)
        : [...offered].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      return list.map((e) => ({ exercise: exerciseMeta(e.exerciseId), ...(LAST[e.exerciseId] ? { last: LAST[e.exerciseId] } : {}) }));
    },
  };
}
