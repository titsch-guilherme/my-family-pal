// In-memory exercise library, workouts, plans and done sessions with the data of the approved prototypes
// (05-design/telas/3-aprovado/saude-e-exercicios: BibliotecaExercicios, TreinosPlano): Guilherme's plan "Empurrar,
// puxar e pernas" (a cycle of 8 days), the history of "Pullover com halter", the family exercises, Theo's plan built by
// Guilherme. A prototype state (`?state=`) seeds its variant. Synthetic data only.

import type { CopyResult, LibraryGateway, PlanInput, WorkoutInput } from '../../domain/library-gateway.ts';
import { searchExercises } from '@mfp/contracts/health/exercise-search.ts';
import { rankSwaps } from '@mfp/contracts/health/exercise-swap.ts';
import { normalizeVideoLink } from '@mfp/contracts/health/video-link.ts';
import { catalogExercises, personalRecords, searchLibrary, sessionOneRepMax, sessionVolume, type Locale } from '../../domain/exercises.ts';
import { MAX_CYCLE_DAYS } from '../../domain/new-workout.ts';
import { blankLoads, estimateMinutes, nextInCycle, nextInWeek, weekdayOf } from '../../domain/plan.ts';
import { APP_TRAINING_DEFAULTS, type TrainingDefaults } from '../../domain/training-defaults.ts';
import { timerModeOf, type DoneSet, type Exercise, type ExerciseHistoryItem, type ExerciseSummary, type ExerciseVideo, type LogType, type Plan, type PlanSummary, type PlansView, type PlanView, type TimerMode, type Workout, type WorkoutExercise, type WorkoutSummary } from '../../domain/workouts.ts';
import { GUILHERME, MARINA, NOW, THEO } from './fake-household.ts';

/** A session done (what the session service keeps): the names of when it was done (RN-SAU-TREINO-006). */
export interface DoneSession {
  readonly sessionId: string;
  readonly memberId: string;
  readonly workoutId: string | null;
  readonly workoutName: string | null;
  readonly performedAt: string;
  readonly durationMinutes?: number;
  /** Position of the active plan the session advanced (RN-SAU-TREINO-010). */
  readonly planPosition?: number | null;
  readonly exercises: ReadonlyArray<{ readonly exerciseId: string; readonly exerciseName: string; readonly sets: ReadonlyArray<DoneSet>; readonly note?: string }>;
}

interface StoredPlan extends Plan {
  readonly memberId: string;
  readonly active: boolean;
  /** When it last changed (the plans screen says "guardado em 2 de nov."). */
  readonly updatedAt?: string;
}

/** Prototype states of the plans screen (RF-SAU-TREINO-018): they seed the family's saved plans and free workouts. */
const PLANS_STATES = ['planos', 'arquivarPlano', 'escolherPlano', 'escolherPlanoOutro', 'excluirPlano', 'semPlano'];
const SEED_EXERCISES = ['barbell-bench-press', 'seated-dumbbell-shoulder-press', 'lateral-raise', 'triceps-rope-pushdown', 'barbell-bent-over-row', 'pull-up', 'back-squat', 'walking-lunge', 'plank'];

export interface FakeLibraryState {
  variant: string | null;
  locale: Locale;
  family: Exercise[];
  /** The family's video of each exercise (RF-SAU-EXERCICIO-007). */
  videos: Map<string, ExerciseVideo>;
  lastUsed: Map<string, Map<string, string>>;
  workouts: Map<string, Workout>;
  plans: StoredPlan[];
  sessions: DoneSession[];
  /** By member; who has none gets the app's own (RF-SAU-TREINO-019 C03). */
  trainingDefaults: Map<string, TrainingDefaults>;
  /** Next command fails (error states). */
  failNext: boolean;
  seq: number;
}

const iso = (y: number, m: number, d: number, h = 7, min = 30) => new Date(y, m - 1, d, h, min).toISOString();
const dec = (d: number, h?: number) => iso(2026, 12, d, h);
const nov = (d: number, h?: number) => iso(2026, 11, d, h);

const family = (id: string, name: string, primary: Exercise['primaryMuscles'], equipment: Exercise['equipment'], logType: Exercise['logType'], secondary: Exercise['secondaryMuscles'] = []): Exercise => ({
  exerciseId: id,
  origin: 'family',
  name,
  primaryMuscles: primary,
  secondaryMuscles: secondary,
  equipment,
  logType,
  status: 'active',
  createdBy: GUILHERME,
});

const sets = (reps: number[], load?: number): SetsOf => reps.map((r) => (load === undefined ? { reps: r } : { reps: r, loadKg: load }));
type SetsOf = Array<{ reps?: number; loadKg?: number; durationSeconds?: number }>;

/** Exercise of a workout from the library (name, log type and equipment come from it). */
type Line = readonly [exerciseId: string, sets: SetsOf, extra?: { readonly rest?: number; readonly group?: number }];

function seedWorkouts(state: FakeLibraryState): void {
  const add = (workoutId: string, memberId: string, name: string, minutes: number, lines: ReadonlyArray<Line>, copiedFrom: string | null = null) => {
    const exercises = lines.map(([exerciseId, s, extra]) => line(state, exerciseId, s, extra?.rest ?? 90, extra?.group ?? null));
    state.workouts.set(workoutId, { workoutId, memberId, name, estimatedMinutes: minutes, estimatedMinutesSource: 'calculated', exercises, copiedFrom, updatedAt: nov(20) });
  };
  add('w-push-1', GUILHERME, 'Empurrar 1', 65, [
    ['barbell-bench-press', sets([10, 8, 8, 6], 60)],
    ['incline-dumbbell-press', sets([12, 10, 10], 20)],
    ['cable-crossover', sets([12, 12, 12], 15)],
    ['seated-dumbbell-shoulder-press', sets([10, 10, 10], 16)],
    ['lateral-raise', sets([15, 15, 15], 8)],
    ['triceps-rope-pushdown', sets([12, 12, 12], 25)],
    ['overhead-dumbbell-triceps-extension', sets([12, 12, 12], 14)],
    ['bench-dip', sets([15, 15, 15])],
  ]);
  add('w-pull-1', GUILHERME, 'Puxar 1', 58, [
    ['pull-up', sets([8, 8, 6])],
    ['barbell-bent-over-row', sets([13, 9, 11, 11], 40)],
    ['lat-pulldown', sets([12, 10, 10], 50)],
    ['one-arm-dumbbell-row', sets([12, 12, 12], 22)],
    ['dumbbell-pullover', sets([12, 12, 12, 10], 14)],
    ['barbell-curl', sets([10, 10, 10], 25)],
    ['hammer-curl', sets([12, 12, 12], 12)],
  ]);
  add('w-legs-1', GUILHERME, 'Pernas 1', 62, [
    ['back-squat', [{ reps: 10, loadKg: 60 }, { reps: 8, loadKg: 70 }, { reps: 8, loadKg: 75 }, { reps: 6, loadKg: 80 }]],
    ['leg-press-45', [{ reps: 12, loadKg: 150 }, { reps: 12, loadKg: 150 }, { reps: 12, loadKg: 150 }]],
    ['leg-extension', sets([12, 12, 12], 45)],
    ['lying-leg-curl', sets([12, 12, 12], 35)],
    ['barbell-hip-thrust', sets([10, 10, 10], 60), { group: 1 }],
    ['crunch', sets([15, 15, 15]), { group: 1 }],
    ['standing-calf-raise', sets([15, 15, 15, 15], 50)],
  ]);
  add('w-push-2', GUILHERME, 'Empurrar 2', 61, [
    ['incline-dumbbell-press', sets([10, 10, 8], 22)],
    ['push-up', sets([15, 15, 12])],
    ['dumbbell-fly', sets([12, 12, 12], 12)],
    ['overhead-press', sets([8, 8, 6], 35)],
    ['lateral-raise', sets([15, 15, 15], 8)],
    ['triceps-rope-pushdown', sets([12, 12, 12], 25)],
    ['bench-dip', sets([15, 15, 15])],
  ]);
  add('w-pull-2', GUILHERME, 'Puxar 2', 60, [
    ['lat-pulldown', sets([12, 10, 10], 50)],
    ['seated-cable-row', sets([12, 12, 12], 45)],
    ['one-arm-dumbbell-row', sets([12, 12, 12], 22)],
    ['dumbbell-pullover', sets([12, 12, 10], 13)],
    ['face-pull', sets([15, 15, 15], 15)],
    ['dumbbell-curl', sets([12, 12, 12], 10)],
    ['hammer-curl', sets([12, 12, 12], 12)],
  ]);
  add('w-legs-2', GUILHERME, 'Pernas 2', 55, [
    ['goblet-squat', sets([12, 12, 12], 24)],
    ['romanian-deadlift', sets([10, 10, 10], 20)],
    ['walking-lunge', sets([12, 12, 12], 12)],
    ['leg-extension', sets([12, 12, 12], 45)],
    ['barbell-hip-thrust', sets([10, 10, 10], 60)],
    ['standing-calf-raise', sets([15, 15, 15, 15], 50)],
  ]);
  add('w-theo-a', THEO, 'Corpo todo A', 30, [
    ['goblet-squat', sets([12, 12, 12], 8)],
    ['push-up', sets([10, 10, 10])],
    ['one-arm-dumbbell-row', sets([12, 12, 12], 6)],
    ['plank', [{ durationSeconds: 30 }, { durationSeconds: 30 }, { durationSeconds: 30 }]],
  ], 'w-full-g');
  add('w-theo-b', THEO, 'Corpo todo B', 30, [
    ['walking-lunge', sets([10, 10, 10], 4)],
    ['fx-remada-invertida', sets([10, 10, 10])],
    ['lateral-raise', sets([12, 12, 12], 2)],
    ['crunch', sets([15, 15, 15])],
  ], 'w-full-g');
  // Marina's weekly plan "Semana ABC" (TreinosPlano, estado planoSemanal).
  add('w-marina-a', MARINA, 'A — Peito e tríceps', 50, [
    ['barbell-bench-press', sets([10, 10, 10, 10], 30)],
    ['dumbbell-fly', sets([12, 12, 12], 8)],
    ['seated-dumbbell-shoulder-press', sets([12, 12, 12], 10)],
    ['lateral-raise', sets([12, 12, 12], 5)],
    ['triceps-rope-pushdown', sets([12, 12, 12], 20)],
  ]);
  add('w-marina-b', MARINA, 'B — Pernas e glúteos', 55, [
    ['back-squat', sets([10, 10, 10, 10], 40)],
    ['romanian-deadlift', sets([12, 12, 12], 12)],
    ['barbell-hip-thrust', sets([12, 12, 12], 40)],
    ['leg-extension', sets([12, 12, 12], 30)],
    ['standing-calf-raise', sets([15, 15, 15], 30)],
  ]);
  add('w-marina-c', MARINA, 'C — Costas e ombros', 50, [
    ['lat-pulldown', sets([10, 10, 10, 10], 35)],
    ['seated-cable-row', sets([12, 12, 12], 30)],
    ['one-arm-dumbbell-row', sets([12, 12, 12], 12)],
    ['lateral-raise', sets([12, 12, 12], 5)],
    ['face-pull', sets([15, 15, 15], 12)],
  ]);
}

function line(state: FakeLibraryState, exerciseId: string, s: SetsOf, restSeconds: number, supersetGroup: number | null): WorkoutExercise {
  const x = exerciseOf(state, exerciseId);
  return {
    exerciseId,
    exerciseName: x?.name ?? exerciseId,
    logType: x?.logType ?? 'weight_reps',
    ...(x?.timerMode ? { timerMode: x.timerMode } : {}),
    equipment: x?.equipment ?? 'other',
    sets: s,
    restSeconds,
    ...(supersetGroup !== null ? { supersetGroup } : {}),
  };
}

/** The mode the service keeps with an exercise of the family. */
const modeOf = (e: { readonly logType: LogType; readonly timerMode?: TimerMode }): { timerMode?: TimerMode } => {
  const timerMode = timerModeOf(e);
  return timerMode ? { timerMode } : {};
};

const exerciseOf = (state: FakeLibraryState, exerciseId: string): Exercise | undefined =>
  state.family.find((e) => e.exerciseId === exerciseId) ?? catalogExercises(state.locale).find((e) => e.exerciseId === exerciseId);

function seedSessions(state: FakeLibraryState): void {
  const s = (sessionId: string, memberId: string, workoutId: string, at: string, position: number | null, exercises: DoneSession['exercises'] = []) => {
    const w = state.workouts.get(workoutId);
    state.sessions.push({ sessionId, memberId, workoutId, workoutName: w?.name ?? null, performedAt: at, planPosition: position, exercises });
  };
  const pull = (done: ReadonlyArray<readonly [load: number, reps: number]>, note?: string) => [{ exerciseId: 'dumbbell-pullover', exerciseName: 'Pullover com halter', sets: done.map(([load, reps], i) => ({ setIndex: i, reps, loadKg: load })), ...(note ? { note } : {}) }];
  // Plan days (cycle positions 0..7): last done is Dia 1, Empurrar 1, yesterday, so the next is Dia 2, Puxar 1. The
  // other days were done 6 (Dia 2), 5, 4, 3 and 2 days ago (TreinosPlano r09).
  s('s-pull1', GUILHERME, 'w-pull-1', dec(2, 7), 1, pull([[14, 12], [14, 12], [14, 12], [14, 10]], 'banco no furo 3; segurar 1 s embaixo'));
  s('s-legs1', GUILHERME, 'w-legs-1', dec(3), 2);
  s('s-push2', GUILHERME, 'w-push-2', dec(4), 4);
  s('s-pull2', GUILHERME, 'w-pull-2', dec(5), 5);
  s('s-legs2', GUILHERME, 'w-legs-2', dec(6), 6);
  s('s-push1', GUILHERME, 'w-push-1', dec(7), 0);
  // History of "Pullover com halter" (BibliotecaExercicios, estado historico): 6 sessions, 1RM from 16 kg (4/11) to
  // 19,5 kg (2/12); the first 14 kg was on 25/11.
  s('s-pv1', GUILHERME, 'w-pull-1', nov(4), null, pull([[12, 10], [12, 10], [12, 10]]));
  s('s-pv2', GUILHERME, 'w-pull-2', nov(11), null, pull([[12.5, 12], [12.5, 12], [12.5, 11]]));
  s('s-pv3', GUILHERME, 'w-pull-1', nov(18), null, pull([[13, 12], [13, 12], [13, 10]]));
  s('s-pv4', GUILHERME, 'w-pull-1', nov(25), null, pull([[14, 10], [14, 10], [13, 10]]));
  state.sessions.push({ sessionId: 's-pv5', memberId: GUILHERME, workoutId: null, workoutName: null, performedAt: nov(28, 18), exercises: pull([[14, 11], [14, 10], [14, 9]]) });
  // Marina's squat (RF-SAU-EXERCICIO-006): her heaviest set so far is 60 kg.
  state.sessions.push({ sessionId: 's-m1', memberId: MARINA, workoutId: null, workoutName: null, performedAt: nov(26), exercises: [{ exerciseId: 'back-squat', exerciseName: 'Agachamento livre', sets: [{ setIndex: 0, reps: 8, loadKg: 55 }] }] });
  state.sessions.push({ sessionId: 's-m2', memberId: MARINA, workoutId: null, workoutName: null, performedAt: dec(4), exercises: [{ exerciseId: 'back-squat', exerciseName: 'Agachamento livre', sets: [{ setIndex: 0, reps: 8, loadKg: 60 }] }] });
  s('s-theo1', THEO, 'w-theo-a', dec(3), 0);
  s('s-theo2', THEO, 'w-theo-b', dec(5), 1);
  // Marina's weekly plan: A on Monday (yesterday), B on Wednesday 2 Dec, C on Friday 4 Dec.
  s('s-ma', MARINA, 'w-marina-a', dec(7, 18), null);
  s('s-mb', MARINA, 'w-marina-b', dec(2, 18), null);
  s('s-mc', MARINA, 'w-marina-c', dec(4, 18), null);
}

const documentLocale = (): Locale => (globalThis.document?.documentElement.lang === 'en-US' ? 'en-US' : 'pt-BR');

export function createFakeLibraryState(variant: string | null = null, locale: Locale = documentLocale()): FakeLibraryState {
  const state: FakeLibraryState = { variant, locale, family: [], videos: new Map(), lastUsed: new Map(), workouts: new Map(), plans: [], sessions: [], trainingDefaults: new Map(), failNext: false, seq: 1 };
  state.family.push(
    family('fx-remada-invertida', 'Remada invertida na mesa', ['back'], 'bodyweight', 'reps'),
  );
  // "Subida no caixote com mochila" is the one the person creates in the library (estados vazio e criar).
  if (variant !== 'vazio' && variant !== 'criar') state.family.push(family('fx-subida-caixote', 'Subida no caixote com mochila', ['quadriceps', 'glutes'], 'other', 'weight_reps'));
  if (variant === 'detalheVideo') state.videos.set('dumbbell-pullover', { url: 'https://youtu.be/abc123XYZ_0', addedBy: GUILHERME, addedAt: dec(15) });
  const used = new Map<string, string>([
    ['one-arm-dumbbell-row', dec(7, 8)],
    ['dumbbell-pullover', dec(7, 7)],
    ['barbell-bent-over-row', nov(29, 8)],
    ['seated-cable-row', nov(29, 7)],
    ['fx-remada-invertida', nov(25)],
    ['walking-lunge', nov(30)],
    ['fx-subida-caixote', nov(30, 6)],
  ]);
  state.lastUsed.set(GUILHERME, used);
  seedWorkouts(state);
  seedSessions(state);
  // TreinosPlano vazio, criarPlano and copiarDe: the viewer has no workouts nor plan yet.
  if (!['vazio', 'criarPlano', 'copiarDe', 'novoTreinoSemPlano'].includes(variant ?? '')) {
    state.plans.push({
      planId: 'p-ppl',
      memberId: GUILHERME,
      name: 'Empurrar, puxar e pernas',
      model: 'cycle',
      cycle: ['w-push-1', 'w-pull-1', 'w-legs-1', null, 'w-push-2', 'w-pull-2', 'w-legs-2', null].map((workoutId) => ({ workoutId })),
      createdBy: GUILHERME,
      active: true,
    });
  } else {
    // Empty state (TreinosPlano vazio): no workouts nor plan for the viewer.
    for (const [id, w] of state.workouts) if (w.memberId === GUILHERME) state.workouts.delete(id);
  }
  state.plans.push({
    planId: 'p-marina',
    memberId: MARINA,
    name: 'Semana ABC',
    model: 'weekly',
    days: [
      { weekday: 'mon', workoutId: 'w-marina-a', time: '18:00' },
      { weekday: 'wed', workoutId: 'w-marina-b', time: '18:00' },
      { weekday: 'fri', workoutId: 'w-marina-c', time: '18:00' },
    ],
    createdBy: MARINA,
    active: true,
  });
  state.plans.push({ planId: 'p-theo', memberId: THEO, name: 'Corpo todo', model: 'cycle', cycle: [{ workoutId: 'w-theo-a' }, { workoutId: 'w-theo-b' }, { workoutId: null }], createdBy: GUILHERME, active: true });
  if (PLANS_STATES.includes(variant ?? '')) seedSavedPlans(state);
  if (variant === 'novoTreino') seedLetteredWorkouts(state);
  return state;
}

/** TreinosPlano `novoTreino`: three free workouts named by letter, so the next free one is "Treino D". */
function seedLetteredWorkouts(state: FakeLibraryState): void {
  for (const letter of ['A', 'B', 'C']) {
    const workoutId = `w-free-${letter.toLowerCase()}`;
    const exercises = [line(state, 'barbell-bench-press', sets([10, 10, 10]), 90, null)];
    state.workouts.set(workoutId, { workoutId, memberId: GUILHERME, name: `Treino ${letter}`, estimatedMinutes: 10, estimatedMinutesSource: 'calculated', exercises, copiedFrom: null, updatedAt: nov(2) });
  }
}

/** The plans screen of the prototype (TreinosPlano `planos`, r31): Guilherme's "Força em 5 dias" and Marina's "Corpo todo 3 vezes", saved, and two free workouts. */
function seedSavedPlans(state: FakeLibraryState): void {
  const add = (workoutId: string, memberId: string, name: string, minutes: number, count: number) => {
    const exercises = Array.from({ length: count }, (_, i) => line(state, SEED_EXERCISES[i % SEED_EXERCISES.length]!, sets([10, 10, 10]), 90, null));
    state.workouts.set(workoutId, { workoutId, memberId, name, estimatedMinutes: minutes, estimatedMinutesSource: 'calculated', exercises, copiedFrom: null, updatedAt: nov(2) });
  };
  const strength: Array<[string, string, number] | null> = [['w-f-1', 'Supino e ombros', 7], ['w-f-2', 'Terra e costas', 6], ['w-f-3', 'Agachamento', 6], null, ['w-f-4', 'Desenvolvimento', 7], ['w-f-5', 'Braços e core', 8]];
  for (const w of strength) if (w) add(w[0], GUILHERME, w[1], 55, w[2]);
  state.plans.push({ planId: 'p-forca', memberId: GUILHERME, name: 'Força em 5 dias', model: 'cycle', cycle: strength.map((w) => ({ workoutId: w ? w[0] : null })), createdBy: GUILHERME, active: false, updatedAt: nov(2) });
  add('w-ct-a', MARINA, 'Corpo todo A', 50, 6);
  add('w-ct-b', MARINA, 'Corpo todo B', 50, 6);
  add('w-ct-c', MARINA, 'Corpo todo C', 55, 7);
  state.plans.push({
    planId: 'p-corpo-todo',
    memberId: MARINA,
    name: 'Corpo todo 3 vezes',
    model: 'weekly',
    days: [
      { weekday: 'mon', workoutId: 'w-ct-a' },
      { weekday: 'wed', workoutId: 'w-ct-b' },
      { weekday: 'fri', workoutId: 'w-ct-c' },
    ],
    createdBy: MARINA,
    active: false,
    updatedAt: iso(2026, 9, 20),
  });
  add('w-mobilidade', GUILHERME, 'Mobilidade de quadril', 20, 5);
  add('w-bracos', GUILHERME, 'Braços', 45, 6);
  state.sessions.push({ sessionId: 's-mob', memberId: GUILHERME, workoutId: 'w-mobilidade', workoutName: 'Mobilidade de quadril', performedAt: nov(29), planPosition: null, exercises: [] });
  // TreinosPlano `semPlano`: "Empurrar, puxar e pernas" was archived.
  if (state.variant === 'semPlano') state.plans = state.plans.map((p) => (p.planId === 'p-ppl' ? { ...p, active: false, updatedAt: NOW_ISO() } : p));
}

const NOW_ISO = () => new Date(NOW).toISOString();

/** Records a finished session (what the session flow sends): the plan advances and the list shows "hoje". */
export function recordFakeSession(state: FakeLibraryState, session: Omit<DoneSession, 'planPosition'> & { readonly planPosition?: number | null }): void {
  const plan = state.plans.find((p) => p.memberId === session.memberId && p.active);
  const position = session.planPosition ?? (plan?.cycle ? lastPositionOf(plan, session.workoutId, state.sessions.filter((s) => s.memberId === session.memberId)) : null);
  state.sessions.push({ ...session, planPosition: position });
  if (session.workoutId) {
    const used = state.lastUsed.get(session.memberId) ?? new Map<string, string>();
    for (const e of session.exercises) used.set(e.exerciseId, session.performedAt);
    state.lastUsed.set(session.memberId, used);
  }
}

/** Position a session of `workoutId` advances: the next position of that workout after the last one done. */
function lastPositionOf(plan: Plan, workoutId: string | null, sessions: ReadonlyArray<DoneSession>): number | null {
  if (!workoutId || !plan.cycle) return null;
  const last = [...sessions].filter((s) => s.planPosition != null).sort((a, b) => b.performedAt.localeCompare(a.performedAt))[0]?.planPosition ?? -1;
  const n = plan.cycle.length;
  for (let k = 1; k <= n; k++) {
    const i = (last + k) % n;
    if (plan.cycle[i]?.workoutId === workoutId) return i;
  }
  return null;
}

export function createFakeLibraryGateway(state: FakeLibraryState, latencyMs = 0): LibraryGateway {
  const wait = () => (latencyMs > 0 ? new Promise((r) => setTimeout(r, latencyMs)) : Promise.resolve());
  const now = () => NOW;
  const fail = () => {
    if (state.failNext) {
      state.failNext = false;
      throw Object.assign(new Error('unavailable'), { status: 503 });
    }
  };
  const id = (prefix: string) => `${prefix}-${state.seq++}`;
  const all = (memberId?: string, locale: Locale = state.locale) => {
    const used = memberId ? state.lastUsed.get(memberId) : undefined;
    // The prototype draws this search with one answer.
    const only = state.variant === 'trocarJaNoTreino' ? oneOneArmRow : () => true;
    return [...catalogExercises(locale), ...state.family].filter(only).map((e) => ({ ...e, lastUsedAt: used?.get(e.exerciseId) ?? null }));
  };
  const past = (memberId: string) => state.sessions.filter((s) => s.memberId === memberId && Date.parse(s.performedAt) <= now());
  const history = (memberId: string, exerciseId: string): ExerciseHistoryItem[] => {
    const x = exerciseOf(state, exerciseId);
    return state.sessions
      .filter((s) => s.memberId === memberId)
      .flatMap((s) =>
        s.exercises
          .filter((e) => e.exerciseId === exerciseId)
          .map((e) => ({
            sessionId: s.sessionId,
            performedAt: s.performedAt,
            workoutName: s.workoutName,
            sets: e.sets,
            estimatedOneRepMaxKg: sessionOneRepMax(e.sets),
            volumeKg: sessionVolume(e.sets, x?.equipment ?? 'other'),
            ...(e.note ? { note: e.note } : {}),
          })),
      )
      .sort((a, b) => b.performedAt.localeCompare(a.performedAt));
  };
  const toWorkout = (memberId: string, input: WorkoutInput, prev?: Workout): Workout => {
    const exercises = input.exercises.map((e) => {
      const x = exerciseOf(state, e.exerciseId);
      return {
        exerciseId: e.exerciseId,
        exerciseName: x?.name ?? e.exerciseId,
        logType: x?.logType ?? 'weight_reps',
        ...(x?.timerMode ? { timerMode: x.timerMode } : {}),
        equipment: x?.equipment ?? 'other',
        sets: e.sets,
        restSeconds: e.restSeconds ?? 90,
        ...(e.supersetGroup != null ? { supersetGroup: e.supersetGroup } : {}),
        ...(e.note ? { note: e.note } : {}),
      };
    });
    const manual = input.estimatedMinutes !== undefined;
    return {
      workoutId: prev?.workoutId ?? id('w'),
      memberId,
      name: input.name,
      estimatedMinutes: manual ? input.estimatedMinutes! : estimateMinutes(exercises),
      estimatedMinutesSource: manual ? 'manual' : 'calculated',
      exercises,
      copiedFrom: prev?.copiedFrom ?? null,
      updatedAt: new Date(now()).toISOString(),
    };
  };
  const validate = (input: WorkoutInput) => {
    if (input.exercises.length < 1) throw Object.assign(new Error('workout_without_exercises'), { status: 422 });
    const name = input.name.trim();
    if (name.length < 1 || name.length > 60) throw Object.assign(new Error('invalid_name'), { status: 422 });
    // As the service does (RN-SAU-TREINO-003): every set has repetitions or a duration.
    if (input.exercises.some((e) => e.sets.length === 0 || e.sets.some((s) => s.reps === undefined && s.durationSeconds === undefined))) {
      throw Object.assign(new Error('set-target-required'), { status: 422 });
    }
  };
  const activePlan = (memberId: string) => state.plans.find((p) => p.memberId === memberId && p.active) ?? null;
  const strip = (p: (typeof state.plans)[number]): Plan => {
    const { memberId: _m, active: _a, ...plan } = p;
    return plan;
  };

  return {
    async searchExercises(search) {
      await wait();
      const source = search.similarTo ? all(search.memberId).find((e) => e.exerciseId === search.similarTo) : null;
      const list = searchLibrary(
        all(search.memberId, search.locale ?? state.locale),
        {
          ...(search.muscle ? { muscles: [search.muscle] } : {}),
          ...(search.equipment ? { equipment: [search.equipment] } : {}),
          ...(source ? { similarTo: source } : {}),
        },
        search.locale ?? state.locale,
        rankSwaps,
      );
      // Typed text: the same relevance search as the real app (ADR-0076), over what the filters left.
      const ranked = search.text?.trim()
        ? searchExercises(list.map((e) => ({ ...e, synonyms: e.synonyms ?? [] })), search.text, { used: new Set(list.filter((e) => e.lastUsedAt).map((e) => e.exerciseId)), locale: search.locale ?? state.locale })
        : list;
      return ranked
        .filter((e) => e.exerciseId !== search.similarTo)
        .map((e): ExerciseSummary => ({ exerciseId: e.exerciseId, origin: e.origin, name: e.name, primaryMuscles: e.primaryMuscles, secondaryMuscles: e.secondaryMuscles, equipment: e.equipment, logType: e.logType, ...(e.timerMode ? { timerMode: e.timerMode } : {}), lastUsedAt: e.lastUsedAt }));
    },
    async getExercise(exerciseId) {
      await wait();
      const x = exerciseOf(state, exerciseId);
      if (!x) throw Object.assign(new Error('not_found'), { status: 404 });
      const { synonyms: _s, ...rest } = x as Exercise & { synonyms?: unknown };
      return { ...rest, video: state.videos.get(exerciseId) ?? null };
    },
    async createCustomExercise(input) {
      await wait();
      fail();
      const exerciseId = id('fx');
      state.family.push({ exerciseId, origin: 'family', name: input.name.trim(), primaryMuscles: input.primaryMuscles, secondaryMuscles: input.secondaryMuscles, equipment: input.equipment, logType: input.logType, ...modeOf(input), status: 'active', createdBy: GUILHERME });
      return { exerciseId };
    },
    async updateCustomExercise(exerciseId, input) {
      await wait();
      fail();
      const i = state.family.findIndex((e) => e.exerciseId === exerciseId);
      if (i < 0) throw Object.assign(new Error('not_custom'), { status: 403 });
      const { timerMode: _mode, ...before } = state.family[i]!;
      state.family[i] = { ...before, name: input.name.trim(), primaryMuscles: input.primaryMuscles, secondaryMuscles: input.secondaryMuscles, equipment: input.equipment, logType: input.logType, ...modeOf(input) };
      // Workouts show the new name; done sessions keep theirs (RN-SAU-TREINO-006).
      for (const [wid, w] of state.workouts) state.workouts.set(wid, { ...w, exercises: w.exercises.map((e) => (e.exerciseId === exerciseId ? { ...e, exerciseName: input.name.trim() } : e)) });
    },
    async setExerciseVideo(exerciseId, url) {
      await wait();
      fail();
      if (url === null) return void state.videos.delete(exerciseId);
      const link = normalizeVideoLink(url);
      if (!link) throw Object.assign(new Error('invalid-video-link'), { status: 422 });
      state.videos.set(exerciseId, { url: link, addedBy: GUILHERME, addedAt: new Date(now()).toISOString() });
    },
    async deleteCustomExercise(exerciseId) {
      await wait();
      fail();
      const i = state.family.findIndex((e) => e.exerciseId === exerciseId);
      if (i < 0) throw Object.assign(new Error('not_custom'), { status: 403 });
      // As the service (RF-SAU-EXERCICIO-004 C04): no workout is left without exercises.
      if ([...state.workouts.values()].some((w) => w.exercises.length > 0 && w.exercises.every((e) => e.exerciseId === exerciseId)))
        throw Object.assign(new Error('exercise-is-only-exercise-of-workout'), { status: 409, problem: { code: 'exercise-is-only-exercise-of-workout' } });
      state.family.splice(i, 1);
      state.videos.delete(exerciseId);
      for (const [wid, w] of state.workouts) state.workouts.set(wid, { ...w, exercises: w.exercises.filter((e) => e.exerciseId !== exerciseId) });
    },
    async countWorkoutsUsing(exerciseId) {
      await wait();
      return [...state.workouts.values()].filter((w) => w.exercises.some((e) => e.exerciseId === exerciseId)).length;
    },
    async getExerciseHistory(memberId, exerciseId) {
      await wait();
      return history(memberId, exerciseId);
    },
    async listPersonalRecords(memberId, query) {
      await wait();
      if (!query.exerciseId) return [];
      const x = exerciseOf(state, query.exerciseId);
      return x ? personalRecords(x, history(memberId, query.exerciseId)) : [];
    },

    async listWorkouts(memberId) {
      await wait();
      const plan = activePlan(memberId);
      const inPlan = new Set([...(plan?.cycle ?? []), ...(plan?.days ?? [])].map((p) => p.workoutId).filter(Boolean));
      return [...state.workouts.values()]
        .filter((w) => w.memberId === memberId)
        .map((w): WorkoutSummary => ({
          workoutId: w.workoutId,
          name: w.name,
          exerciseCount: w.exercises.length,
          estimatedMinutes: w.estimatedMinutes,
          lastSessionAt: past(memberId).filter((s) => s.workoutId === w.workoutId).map((s) => s.performedAt).sort().pop() ?? null,
          inActivePlan: inPlan.has(w.workoutId),
        }));
    },
    async getWorkout(workoutId) {
      await wait();
      const w = state.workouts.get(workoutId);
      if (!w) throw Object.assign(new Error('not_found'), { status: 404 });
      return w;
    },
    async getTrainingDefaults(memberId) {
      await wait();
      return state.trainingDefaults.get(memberId) ?? APP_TRAINING_DEFAULTS;
    },
    async createWorkout(memberId, input, placement) {
      await wait();
      fail();
      validate(input);
      // Like the service: a place that the active plan does not have refuses the whole command (RN-SAU-TREINO-017).
      const target = placement ? activePlan(memberId) : undefined;
      if (placement && target) {
        const refuse = (code: string) => Object.assign(new Error(code), { status: 422, problem: { code } });
        if (target.model !== ('cycle' in placement ? 'cycle' : 'weekly')) throw refuse('plan-placement-invalid');
        if ('cycle' in placement && (target.cycle ?? []).length >= MAX_CYCLE_DAYS) throw refuse('plan-cycle-full');
      }
      const w = toWorkout(memberId, input);
      state.workouts.set(w.workoutId, w);
      // RN-SAU-TREINO-017: the end of the cycle or the weekday of the active plan; without a plan it is free.
      const { workoutId } = w;
      if (placement) {
        state.plans = state.plans.map((p) => {
          if (p.memberId !== memberId || !p.active) return p;
          if ('cycle' in placement) return { ...p, cycle: [...(p.cycle ?? []), { workoutId }] };
          const day = p.days?.find((d) => d.weekday === placement.weekday) ?? { weekday: placement.weekday };
          return { ...p, days: [...(p.days ?? []).filter((d) => d !== day), { ...day, workoutId }] };
        });
      }
      return { workoutId };
    },
    async updateWorkout(workoutId, input) {
      await wait();
      fail();
      validate(input);
      const prev = state.workouts.get(workoutId);
      if (!prev) throw Object.assign(new Error('not_found'), { status: 404 });
      const next = toWorkout(prev.memberId, input, prev);
      // The service keeps its own estimate moved by the change; a manual duration prevails.
      state.workouts.set(workoutId, input.estimatedMinutes === undefined && prev.estimatedMinutesSource === 'calculated' ? { ...next, estimatedMinutes: Math.max(1, prev.estimatedMinutes + estimateMinutes(next.exercises) - estimateMinutes(prev.exercises)) } : next);
    },
    async deleteWorkout(workoutId) {
      await wait();
      fail();
      state.workouts.delete(workoutId);
      // It leaves the plans; the sessions stay with the name of when they were done (RF-SAU-TREINO-005).
      state.plans = state.plans.map((p) => ({
        ...p,
        ...(p.cycle ? { cycle: p.cycle.filter((c) => c.workoutId !== workoutId) } : {}),
        ...(p.days ? { days: p.days.map((d) => (d.workoutId === workoutId ? { ...d, workoutId: null } : d)) } : {}),
      }));
    },
    async copyWorkout(scope, sourceId, targetMemberId): Promise<CopyResult> {
      await wait();
      fail();
      const target = targetMemberId;
      const forDependent = target === THEO;
      const copyOne = (w: Workout): string => {
        const workoutId = id('w');
        state.workouts.set(workoutId, { ...w, workoutId, memberId: target, exercises: forDependent ? blankLoads(w.exercises) : w.exercises.map((e) => ({ ...e })), copiedFrom: w.workoutId, updatedAt: new Date(now()).toISOString() });
        return workoutId;
      };
      if (scope === 'workout') {
        const w = state.workouts.get(sourceId);
        if (!w) throw Object.assign(new Error('not_found'), { status: 404 });
        return { workoutIds: [copyOne(w)], planId: null };
      }
      const plan = state.plans.find((p) => p.planId === sourceId);
      if (!plan) throw Object.assign(new Error('not_found'), { status: 404 });
      const ids = new Map<string, string>();
      const map = (wid: string | null) => {
        if (!wid) return null;
        if (!ids.has(wid)) ids.set(wid, copyOne(state.workouts.get(wid)!));
        return ids.get(wid)!;
      };
      const planId = id('p');
      // The copy becomes the target's active plan; the one he had stays saved (inactive).
      state.plans = state.plans.map((p) => (p.memberId === target ? { ...p, active: false } : p));
      state.plans.push({
        planId,
        memberId: target,
        name: plan.name,
        model: plan.model,
        ...(plan.cycle ? { cycle: plan.cycle.map((c) => ({ workoutId: map(c.workoutId) })) } : {}),
        ...(plan.days ? { days: plan.days.map((d) => ({ ...d, workoutId: map(d.workoutId) })) } : {}),
        createdBy: plan.memberId,
        active: true,
      });
      return { workoutIds: [...ids.values()], planId };
    },

    async logWorkoutSession(log) {
      await wait();
      fail();
      if (state.sessions.some((s) => s.sessionId === log.sessionId)) return;
      recordFakeSession(state, { sessionId: log.sessionId, memberId: log.memberId, workoutId: log.workoutId, workoutName: state.workouts.get(log.workoutId)?.name ?? null, performedAt: log.performedAt, ...(log.durationMinutes === undefined ? {} : { durationMinutes: log.durationMinutes }), exercises: [] });
    },
    async getWorkoutPlan(memberId): Promise<PlanView> {
      await wait();
      const p = activePlan(memberId);
      const inactivePlans = state.plans.filter((x) => x.memberId === memberId && !x.active).map((x) => ({ planId: x.planId, name: x.name, model: x.model }));
      if (!p) return { active: null, next: null, inactivePlans };
      const name = (wid: string) => state.workouts.get(wid)?.name ?? '';
      let next: PlanView['next'] = null;
      if (p.model === 'cycle' && p.cycle) {
        const done = past(memberId).filter((s) => s.planPosition != null).sort((a, b) => b.performedAt.localeCompare(a.performedAt))[0];
        const n = nextInCycle(p.cycle, done?.planPosition ?? null);
        if (n) next = { position: n.position, workoutId: p.cycle[n.position]!.workoutId!, workoutName: name(p.cycle[n.position]!.workoutId!), restSuggestedBefore: n.restsBefore };
      } else if (p.days) {
        const d = new Date(now());
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const n = nextInWeek(p.days, today, d.getHours() * 60 + d.getMinutes());
        if (n) next = { weekday: n.day.weekday, workoutId: n.day.workoutId!, workoutName: name(n.day.workoutId!) };
        void weekdayOf;
      }
      return { active: strip(p), next, inactivePlans };
    },
    async setWorkoutPlan(memberId, input: PlanInput, planId) {
      await wait();
      fail();
      // As the service: a plan has at least one workout, and the weekly one has the seven days.
      if (![...(input.cycle ?? []), ...(input.days ?? [])].some((x) => x.workoutId)) throw Object.assign(new Error('plan-without-workouts'), { status: 422 });
      if (input.model === 'weekly' && input.days?.length !== 7) throw Object.assign(new Error('plan-days-invalid'), { status: 422 });
      const existing = planId ? state.plans.find((p) => p.planId === planId) : undefined;
      if (existing) {
        state.plans = state.plans.map((p) => (p.planId === planId ? { ...input, planId: p.planId, memberId, active: true, createdBy: p.createdBy ?? null } : p.memberId === memberId ? { ...p, active: false } : p));
      } else {
        state.plans = state.plans.map((p) => (p.memberId === memberId ? { ...p, active: false } : p));
        state.plans.push({ ...input, planId: id('p'), memberId, active: true, createdBy: GUILHERME });
      }
    },

    // The family's plans (RF-SAU-TREINO-017, -018), with the rules of the service (RN-SAU-TREINO-018).
    async listWorkoutPlans(memberId): Promise<PlansView> {
      await wait();
      // The viewer of the fake is an adult, who sees the plans of the whole family (RN-SAU-TREINO-002).
      const visible = state.plans;
      const summary = (p: StoredPlan): PlanSummary => {
        const slots: ReadonlyArray<{ readonly weekday?: PlanSummary['positions'][number]['weekday']; readonly workoutId: string | null }> = p.model === 'cycle' ? (p.cycle ?? []) : weekOfDays(p.days ?? []);
        const count = slots.filter((x) => x.workoutId).length;
        return {
          planId: p.planId,
          memberId: p.memberId,
          name: p.name,
          model: p.model,
          days: slots.length,
          workouts: count,
          rests: slots.length - count,
          updatedAt: p.updatedAt ?? nov(20),
          positions: slots.map((x) => {
            const w = x.workoutId ? state.workouts.get(x.workoutId) : undefined;
            return { ...(x.weekday ? { weekday: x.weekday } : {}), workoutId: x.workoutId, ...(w ? { workoutName: w.name, exerciseCount: w.exercises.length } : {}) };
          }),
        };
      };
      const active = activePlan(memberId);
      const inPlan = new Set([...(active?.cycle ?? []), ...(active?.days ?? [])].flatMap((x) => (x.workoutId ? [x.workoutId] : [])));
      return {
        active: active ? summary(active) : null,
        saved: visible.filter((p) => !p.active).sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')).map(summary),
        freeWorkouts: [...state.workouts.values()]
          .filter((w) => w.memberId === memberId && !inPlan.has(w.workoutId))
          .map((w) => ({
            workoutId: w.workoutId,
            name: w.name,
            exerciseCount: w.exercises.length,
            estimatedMinutes: w.estimatedMinutes,
            lastSessionAt: past(memberId).filter((x) => x.workoutId === w.workoutId).map((x) => x.performedAt).sort().at(-1) ?? null,
          })),
      };
    },
    async removeWorkoutFromPlan(planId, at) {
      await wait();
      fail();
      const plan = state.plans.find((p) => p.planId === planId && p.active);
      if (!plan) throw Object.assign(new Error('plan-not-active'), { status: 409, problem: { code: 'plan-not-active' } });
      if (plan.cycle && 'position' in at) {
        const rest = plan.cycle.filter((_, i) => i !== at.position);
        if (!rest.some((x) => x.workoutId)) throw Object.assign(new Error('plan-needs-a-workout'), { status: 422, problem: { code: 'plan-needs-a-workout' } });
        // The last position done follows the workout it pointed to (RN-SAU-TREINO-018).
        state.sessions = state.sessions.map((x) =>
          x.memberId === plan.memberId && x.planPosition != null && x.planPosition >= at.position ? { ...x, planPosition: x.planPosition === at.position ? (at.position === 0 ? rest.length - 1 : at.position - 1) : x.planPosition - 1 } : x,
        );
        state.plans = state.plans.map((p) => (p.planId === planId ? { ...p, cycle: rest } : p));
      } else if (plan.days && 'weekday' in at) {
        const rest = plan.days.map((d) => (d.weekday === at.weekday ? { ...d, workoutId: null, time: null } : d));
        if (!rest.some((d) => d.workoutId)) throw Object.assign(new Error('plan-needs-a-workout'), { status: 422, problem: { code: 'plan-needs-a-workout' } });
        state.plans = state.plans.map((p) => (p.planId === planId ? { ...p, days: rest } : p));
      }
    },
    async archiveWorkoutPlan(planId) {
      await wait();
      fail();
      state.plans = state.plans.map((p) => (p.planId === planId ? { ...p, active: false, updatedAt: NOW_ISO() } : p));
    },
    async chooseWorkoutPlan(memberId, planId) {
      const plan = state.plans.find((p) => p.planId === planId);
      if (!plan) throw Object.assign(new Error('plan-not-found'), { status: 404 });
      if (plan.memberId !== memberId) {
        const copy = await this.copyWorkout('plan', planId, memberId);
        return { planId: copy.planId ?? planId, copied: true };
      }
      await wait();
      fail();
      state.plans = state.plans.map((p) => (p.planId === planId ? { ...p, active: true, updatedAt: NOW_ISO() } : p.memberId === memberId && p.active ? { ...p, active: false, updatedAt: NOW_ISO() } : p));
      return { planId, copied: false };
    },
    async deleteWorkoutPlan(planId) {
      await wait();
      fail();
      if (state.plans.find((p) => p.planId === planId)?.active) throw Object.assign(new Error('plan-active'), { status: 409, problem: { code: 'plan-active' } });
      state.plans = state.plans.filter((p) => p.planId !== planId);
    },
  };
}

const WEEK: ReadonlyArray<PlanSummary['positions'][number]['weekday'] & string> = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
/** The 7 days of a weekly plan, rest where it has no workout. */
const weekOfDays = (days: ReadonlyArray<{ readonly weekday: string; readonly workoutId: string | null }>) =>
  WEEK.map((weekday) => ({ weekday, workoutId: days.find((d) => d.weekday === weekday)?.workoutId ?? null }));

/** One "remada unilateral" in the library: the states whose search finds only the exercise the workout already has. */
export const oneOneArmRow = (e: { readonly exerciseId: string; readonly name: string }): boolean => e.exerciseId === 'one-arm-dumbbell-row' || !/unilateral/i.test(e.name);

/** What the prototype states show typed by the person (fake adapters only): the plan name and the library search. */
export const PROTO_TYPED: Readonly<Record<string, string>> = {
  criarPlano: 'Empurrar, puxar e pernas',
  lista: 'remada',
  // The same list on a device in English (RF-SAU-EXERCICIO-001 C03).
  ingles: 'row',
  vazio: 'subida no caixote com mochila',
  trocarJaNoTreino: 'remada unilateral',
  adicionarVideo: 'https://youtu.be/abc123XYZ_0',
  videoInvalido: 'https://example.com/video',
};
