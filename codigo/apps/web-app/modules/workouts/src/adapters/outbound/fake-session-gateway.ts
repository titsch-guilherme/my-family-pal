// In-memory guided session with the data of the approved prototypes ExecucaoTreino and ResumoTreino
// (05-design/telas/3-aprovado/saude-e-exercicios): Guilherme's "Puxar 1" (7 exercises), Theo's "Corpo todo A",
// "Pernas 1", the free workout, and one seeded session per prototype state (`?state=`). "Hoje" is 8 Dec 2026, 19:42.
// Synthetic data only.

import type { Call } from '../../domain/household-gateway.ts';
import type { LibraryGateway } from '../../domain/library-gateway.ts';
import type { ActiveSession, FinishOptions, FinishResult, SessionExercise, SessionSet } from '../../domain/session.ts';
import type { ExerciseChoice, SessionGateway } from '../../domain/session-gateway.ts';
import { estimatedOneRepMax, type ExerciseHistoryItem, type Workout } from '../../domain/workouts.ts';
import { GUILHERME, NOW, THEO } from './fake-household.ts';

type Meta = Omit<SessionExercise, 'sets' | 'restSeconds'>;

const meta = (exerciseId: string, exerciseName: string, rest: Partial<Meta> & Pick<Meta, 'logType' | 'equipment' | 'primaryMuscles'>): Meta => ({
  exerciseId,
  exerciseName,
  secondaryMuscles: [],
  ...rest,
});

/** Exercises of the samples (ids of the base catalog, ART-EXERCICIOS; "Encolhimento com halteres" is a family one). */
export const EXERCISES: Readonly<Record<string, Meta>> = {
  'pull-up': meta('pull-up', 'Barra fixa', { logType: 'reps', equipment: 'bodyweight', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], best: { reps: 6 } }),
  'barbell-bent-over-row': meta('barbell-bent-over-row', 'Remada curvada com barra', { logType: 'weight_reps', equipment: 'barbell', primaryMuscles: ['back'], secondaryMuscles: ['lower_back'] }),
  'one-arm-dumbbell-row': meta('one-arm-dumbbell-row', 'Remada unilateral com halter', { logType: 'weight_reps', equipment: 'dumbbell_single', primaryMuscles: ['back'], secondaryMuscles: ['forearms'], best: { loadKg: 28, oneRmKg: 36, reps: 12 } }),
  // Prototype and RF-SAU-EXECUCAO-007 C04: dumbbells in pairs, load per dumbbell.
  'dumbbell-pullover': meta('dumbbell-pullover', 'Pullover com halter', {
    logType: 'weight_reps',
    equipment: 'dumbbell_pair',
    primaryMuscles: ['back'],
    secondaryMuscles: ['chest'],
    lastNote: 'banco no furo 3; segurar 1 s embaixo.',
    oneRm: { kg: 19.5, fromLastSession: false },
    best: { loadKg: 14, oneRmKg: 19.6, reps: 12 },
  }),
  'lat-pulldown': meta('lat-pulldown', 'Puxada na polia', { logType: 'weight_reps', equipment: 'cable', primaryMuscles: ['back'], secondaryMuscles: ['shoulders'], best: { loadKg: 55, oneRmKg: 70, reps: 12 } }),
  'seated-cable-row': meta('seated-cable-row', 'Remada baixa no cabo', { logType: 'weight_reps', equipment: 'cable', primaryMuscles: ['back'], secondaryMuscles: ['lower_back'], best: { loadKg: 50, oneRmKg: 60, reps: 12 } }),
  'barbell-curl': meta('barbell-curl', 'Rosca direta', { logType: 'weight_reps', equipment: 'barbell', primaryMuscles: ['biceps'], oneRm: { kg: 33, fromLastSession: true }, best: { loadKg: 27.5, oneRmKg: 34, reps: 12 } }),
  'triceps-rope-pushdown': meta('triceps-rope-pushdown', 'Tríceps corda', { logType: 'weight_reps', equipment: 'cable', primaryMuscles: ['triceps'], best: { loadKg: 22.5, oneRmKg: 28, reps: 12 } }),
  'back-squat': meta('back-squat', 'Agachamento livre', { logType: 'weight_reps', equipment: 'barbell', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings', 'lower_back'] }),
  'leg-press-45': meta('leg-press-45', 'Leg press 45°', { logType: 'weight_reps', equipment: 'machine', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['hamstrings'] }),
  'lying-leg-curl': meta('lying-leg-curl', 'Mesa flexora', { logType: 'weight_reps', equipment: 'machine', primaryMuscles: ['hamstrings'], secondaryMuscles: ['calves'] }),
  'standing-calf-raise': meta('standing-calf-raise', 'Panturrilha em pé', { logType: 'weight_reps', equipment: 'machine', primaryMuscles: ['calves'] }),
  'push-up': meta('push-up', 'Flexão de braços', { logType: 'reps', equipment: 'bodyweight', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'] }),
  'goblet-squat': meta('goblet-squat', 'Agachamento goblet', { logType: 'weight_reps', equipment: 'dumbbell_single', primaryMuscles: ['quadriceps', 'glutes'], secondaryMuscles: ['abs'] }),
  'seated-dumbbell-shoulder-press': meta('seated-dumbbell-shoulder-press', 'Desenvolvimento com halteres', { logType: 'weight_reps', equipment: 'dumbbell_pair', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'] }),
  'fam-shrug': meta('fam-shrug', 'Encolhimento com halteres', { logType: 'weight_reps', equipment: 'dumbbell_pair', primaryMuscles: ['shoulders'] }),
};

/** Last values of each exercise (the swap/add sheet and new sets). */
const LAST: Readonly<Record<string, SessionSet>> = {
  'fam-shrug': { reps: 12, loadKg: 20 },
  'one-arm-dumbbell-row': { reps: 10, loadKg: 26 },
  'seated-cable-row': { reps: 10, loadKg: 45 },
  'lat-pulldown': { reps: 10, loadKg: 50 },
  'seated-dumbbell-shoulder-press': { reps: 10, loadKg: 16 },
};

const sets = (...values: ReadonlyArray<SessionSet>): SessionSet[] => values.map((v) => ({ ...v }));
const rep = (n: number, v: SessionSet): SessionSet[] => Array.from({ length: n }, () => ({ ...v }));
const ex = (id: string, restSeconds: number, s: SessionSet[], extra: Partial<SessionExercise> = {}): SessionExercise => ({ ...EXERCISES[id]!, restSeconds, sets: s, ...extra });

const at = (ms: number) => new Date(ms).toISOString();
const MIN = 60_000;
/** Sets done "now" (the prototypes' clock). */
const done = (v: SessionSet, minutesAgo = 10): SessionSet => ({ ...v, completedAt: at(NOW - minutesAgo * MIN) });

/** Workouts of the samples (also used when the library has no such workout). */
const WORKOUTS: Readonly<Record<string, { readonly memberId: string; readonly name: string; readonly planDay: number | null; readonly exercises: () => SessionExercise[] }>> = {
  'w-pull-1': {
    memberId: GUILHERME,
    name: 'Puxar 1',
    planDay: 2,
    exercises: () => [
      ex('pull-up', 120, sets({ reps: 6 }, { reps: 5 }, { reps: 5 }, { reps: 5 })),
      ex('barbell-bent-over-row', 90, rep(4, { reps: 10, loadKg: 40 })),
      ex('one-arm-dumbbell-row', 60, rep(3, { reps: 10, loadKg: 26 })),
      ex('dumbbell-pullover', 60, rep(3, { reps: 12, loadKg: 14 })),
      ex('lat-pulldown', 60, rep(3, { reps: 10, loadKg: 50 })),
      ex('barbell-curl', 60, sets({ reps: 12, loadKg: 25 }, { reps: 10, loadKg: 25 }, { reps: 10, loadKg: 25 }), { supersetGroup: 1 }),
      ex('triceps-rope-pushdown', 90, rep(4, { reps: 12, loadKg: 20 }), { supersetGroup: 1 }),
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
    exercises: () => [ex('goblet-squat', 60, rep(3, { reps: 12, loadKg: 8 })), ex('push-up', 60, rep(3, { reps: 10 })), ex('one-arm-dumbbell-row', 60, rep(3, { reps: 10, loadKg: 8 }))],
  },
};

const SUMMARY_STATES = ['resumo', 'incompleto', 'descartar', 'salvo', 'semRede', 'semRecorde'];

/** "Puxar 1" in progress as ExecucaoTreino shows it: the first three exercises done, "Pullover com halter" on screen. */
function pullInProgress(memberId: string, variant: string): ActiveSession {
  const list = WORKOUTS['w-pull-1']!.exercises();
  const doneAll = (i: number) => ({ ...list[i]!, sets: list[i]!.sets.map((s) => done(s, 20)) });
  list[0] = { ...list[0]!, sets: sets(done({ reps: 6 }, 30), done({ reps: 5 }, 28), done({ reps: 6 }, 26), done({ reps: 5 }, 24)) };
  list[1] = doneAll(1);
  list[2] = doneAll(2);
  let current = 3;
  let rest: ActiveSession['rest'] = null;
  if (variant === 'pesoCorporal') {
    list[0] = { ...list[0]!, sets: sets(done({ reps: 6 }, 3), done({ reps: 5 }, 1), { reps: 5 }, { reps: 5 }) };
    list[1] = WORKOUTS['w-pull-1']!.exercises()[1]!;
    list[2] = WORKOUTS['w-pull-1']!.exercises()[2]!;
    current = 0;
  } else if (variant === 'superset') {
    list[3] = doneAll(3);
    list[4] = { ...list[4]!, skipped: true };
    list[5] = { ...list[5]!, sets: [done({ reps: 12, loadKg: 25 }, 2), { reps: 10, loadKg: 25 }, { reps: 10, loadKg: 25 }] };
    list[6] = { ...list[6]!, sets: [done({ reps: 12, loadKg: 20 }, 1), ...rep(3, { reps: 12, loadKg: 20 })] };
    current = 5;
  } else if (['descanso', 'historico', 'descansoFim', 'menu'].includes(variant)) {
    list[3] = { ...list[3]!, sets: [done({ reps: 14, loadKg: 14 }, 0), { reps: 12, loadKg: 14 }, { reps: 12, loadKg: 14 }] };
    if (variant === 'descansoFim') rest = { endsAt: NOW - 1000, totalSeconds: 60 };
    else if (variant !== 'menu') rest = { endsAt: NOW + 58_000, totalSeconds: 60 };
  }
  const dependent = memberId === THEO;
  const startedAt = NOW - (32 * 60 + 14) * 1000;
  const stale = variant === 'retomar';
  const yesterday = new Date(NOW);
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(19, 10, 0, 0);
  return {
    sessionId: `s-${variant}`,
    memberId,
    workoutId: dependent ? 'w-theo-a' : 'w-pull-1',
    workoutName: dependent ? 'Corpo todo A' : 'Puxar 1',
    startedAt: at(stale ? yesterday.getTime() - 30 * MIN : startedAt),
    lastActivityAt: at(stale ? yesterday.getTime() : NOW),
    exercises: dependent ? list.map((e) => ({ ...e, lastNote: null })) : list,
    recordedBy: GUILHERME,
    stale,
    revision: 12,
    planDay: 2,
    current,
    rest,
  };
}

/** The session ResumoTreino summarizes: 7 exercises, 24 sets, 6.418 kg, 2 records, 58 minutes. */
function pullToSummarize(variant: string): ActiveSession {
  const d = (v: SessionSet) => done(v, 5);
  const list: SessionExercise[] = [
    ex('pull-up', 120, sets(d({ reps: 6 }), d({ reps: 5 }), d({ reps: 7 }), d({ reps: 5 }))),
    ex('one-arm-dumbbell-row', 60, sets(d({ loadKg: 26, reps: 10 }), d({ loadKg: 26, reps: 10 }), d({ loadKg: 26, reps: 9 })), {
      swappedFrom: { exerciseId: 'barbell-bent-over-row', exerciseName: 'Remada curvada com barra' },
    }),
    ex('dumbbell-pullover', 60, sets(d({ loadKg: 14, reps: 14 }), d({ loadKg: 14, reps: 12 }), d({ loadKg: 14, reps: 12 }))),
    ex('lat-pulldown', 60, rep(4, d({ loadKg: 50, reps: 10 }))),
    ex('seated-cable-row', 60, rep(4, d({ loadKg: 40, reps: 10 }))),
    ex('barbell-curl', 60, sets(d({ loadKg: 25, reps: 10 }), d({ loadKg: 25, reps: 8 }), d({ loadKg: 25, reps: 8 })), { supersetGroup: 1 }),
    ex('triceps-rope-pushdown', 90, sets(d({ loadKg: 17.5, reps: 8 }), d({ loadKg: 17.5, reps: 6 }), d({ loadKg: 17.5, reps: 6 })), { supersetGroup: 1 }),
  ];
  const pending = (e: SessionExercise): SessionExercise => ({ ...e, sets: e.sets.map(({ completedAt: _c, ...v }) => v) });
  const exercises = variant === 'semRecorde' ? list.map(pending) : variant === 'incompleto' ? list.map((e, i) => (i >= 5 ? pending(e) : e)) : list;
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

function seed(variant: string | null): Map<string, ActiveSession> {
  const map = new Map<string, ActiveSession>();
  if (!variant) return map;
  if (variant === 'livre') {
    map.set(GUILHERME, {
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
  } else if (SUMMARY_STATES.includes(variant)) map.set(GUILHERME, pullToSummarize(variant));
  else if (variant === 'dependente') map.set(THEO, pullInProgress(THEO, variant));
  else if (variant !== 'segundoPlano') map.set(GUILHERME, pullInProgress(GUILHERME, variant));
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
  /** No network: finishing keeps the session on the device as "Não sincronizada". */
  offline: boolean;
}

export const createFakeSessionState = (variant: string | null = null): FakeSessionState => ({
  variant,
  sessions: seed(variant),
  logged: [],
  drafts: [],
  finished: [],
  discarded: [],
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
        ...(EXERCISES[e.exerciseId] ?? { exerciseId: e.exerciseId, exerciseName: e.exerciseName, logType: e.logType, equipment: e.equipment, primaryMuscles: [], secondaryMuscles: [] }),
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
  const find = (sessionId: string) => [...state.sessions.values()].find((s) => s.sessionId === sessionId);
  return {
    async getActiveSession(memberId) {
      await sleep(latencyMs);
      return state.sessions.get(memberId) ?? null;
    },
    async startSession(memberId, workoutId, sessionId) {
      await sleep(latencyMs);
      if (state.sessions.has(memberId)) throw Object.assign(new Error('session_in_progress'), { status: 409 });
      const own = workoutId ? WORKOUTS[workoutId] : undefined;
      const lib = workoutId ? await fromLibrary(library, workoutId) : null;
      const session: ActiveSession = {
        sessionId,
        memberId,
        workoutId,
        workoutName: lib?.name ?? own?.name ?? null,
        startedAt: at(NOW),
        lastActivityAt: at(NOW),
        exercises: lib?.exercises ?? own?.exercises() ?? [],
        recordedBy: GUILHERME,
        stale: false,
        revision: 1,
        planDay: own?.planDay ?? null,
        current: 0,
        rest: null,
      };
      state.sessions.set(memberId, session);
      return session;
    },
    async logSet(session, exercise, set) {
      await sleep(latencyMs);
      state.logged.push({ sessionId: session.sessionId, exercise, set });
    },
    async saveDraft(session) {
      await sleep(latencyMs);
      const saved = { ...session, revision: session.revision + 1 };
      if (find(session.sessionId)) state.sessions.set(session.memberId, saved);
      state.drafts.push(saved);
      return saved;
    },
    async finishSession(session, options): Promise<FinishResult> {
      await sleep(latencyMs);
      const next = session.workoutId === 'w-pull-1' ? { position: 3, workoutName: 'Pernas 1' } : null;
      if (state.offline) {
        state.sessions.set(session.memberId, { ...session, unsynced: true });
        return { next, offline: true };
      }
      if (!state.finished.some((f) => f.session.sessionId === session.sessionId)) state.finished.push({ session, options });
      state.sessions.delete(session.memberId);
      return { next, offline: false };
    },
    async discardSession(session) {
      await sleep(latencyMs);
      state.discarded.push(session.sessionId);
      state.sessions.delete(session.memberId);
    },
    async exerciseHistory(_memberId, exerciseId, _call?: Call): Promise<ReadonlyArray<ExerciseHistoryItem>> {
      await sleep(latencyMs);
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
        };
      }).reverse();
    },
    async exerciseChoices(_memberId, exerciseId, text): Promise<ReadonlyArray<ExerciseChoice>> {
      await sleep(latencyMs);
      const base = exerciseId ? EXERCISES[exerciseId] : undefined;
      const q = text.trim().toLocaleLowerCase('pt-BR');
      const all = Object.values(EXERCISES).filter((e) => e.exerciseId !== exerciseId && (!q || e.exerciseName.toLocaleLowerCase('pt-BR').includes(q)));
      const score = (e: Meta) => (base ? (e.primaryMuscles.some((m) => base.primaryMuscles.includes(m)) ? 0 : e.equipment === base.equipment ? 1 : 2) : 0);
      const list = base && !q ? all.filter((e) => score(e) < 2) : all;
      return [...list].sort((a, b) => score(a) - score(b) || a.exerciseName.localeCompare(b.exerciseName, 'pt-BR')).map((e) => ({ exercise: e, ...(LAST[e.exerciseId] ? { last: LAST[e.exerciseId] } : {}) }));
    },
  };
}
