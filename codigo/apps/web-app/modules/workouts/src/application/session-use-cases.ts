// Use cases of the guided session (capacidade execucao-de-treino), one per intention: start or resume, log or correct
// a set (and start the rest), change the session (sets, exercises, notes, rest), finish, discard, and what the
// history sheet and the swap/add sheet need.

import { previousBest, type PreviousBest } from '../domain/exercises.ts';
import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';
import { resumeWorkout } from '../domain/session-pause.ts';
import { lastNoteOf, suggestLoad, type LoadSuggestion } from '../domain/load-suggestion.ts';
import { byDuration } from '../domain/plan.ts';
import type { ExerciseHistoryItem, Member } from '../domain/workouts.ts';
import { afterLog, currentExercise, doneSets, isFinished, logSet, setValues, withWorkoutSupersets, weighted, type ActiveSession, type FinishOptions, type SessionExercise, type SessionProgress, type SessionSet } from '../domain/session.ts';
import type { SessionDevice } from '../domain/session-device.ts';
import type { SessionGateway } from '../domain/session-gateway.ts';
import type { Call } from '../domain/household-gateway.ts';

const newSessionId = (): string => globalThis.crypto.randomUUID();

/**
 * Sessions this visit saved or discarded, and until when a read that still brings one is ignored: the read model is
 * eventual, and the list said "Treino em andamento" for a workout just saved (E2E journey 06 against dev,
 * 2026-12-14). Kept for the page, not per instance of the use cases: the screen that saves and the list that reads
 * may be mounted under different providers. The same 30 s window of DEC-372.
 */
const ended = new Map<string, number>();

/**
 * Sessions this visit started, by member, as they were last saved. The read that says which one is in progress is
 * eventual too: the list opened right after leaving a workout just started did not show it (E2E journey 06 against dev,
 * 2026-12-17). While it says there is none, this one counts, for the same window as `ended`.
 */
const started = new Map<string, { readonly session: ActiveSession; readonly until: number }>();

/**
 * Changes on their way to the service, by member. Kept for the page, as `ended`: the person may leave the session (the
 * exercise detail, the list) before the last change got there and come back to a new screen, which must not read the
 * session as it was before (RF-SAU-EXECUCAO-005 C08).
 */
const saving = new Map<string, Promise<unknown>>();

/**
 * How many changes are queued or on their way, for the whole page, and who wants to know when that changes. The queue
 * outlives the screen that made the change (the person may leave the session right after logging a set), so what
 * warns before leaving the page listens here, not to a screen (DEC-644).
 */
let queued = 0;
const queueListeners = new Set<(queued: number) => void>();
const setQueued = (n: number) => {
  queued = n;
  for (const listener of queueListeners) listener(n);
};

/** Changes of any session still to reach the service in this page. */
export const changesOnTheirWay = (): number => queued;

/** Calls `listener` whenever that count changes; returns how to stop. */
export const onChangesOnTheirWay = (listener: (queued: number) => void): (() => void) => {
  queueListeners.add(listener);
  return () => void queueListeners.delete(listener);
};

/** The family was left: its sessions say nothing of the next one. What is on its way ends by itself (`saving`). */
export const forgetFamilySessions = (): void => {
  ended.clear();
  started.clear();
};

/** A new page starts with nothing ended nor on its way (the tests render one page after another in the same process). */
export const forgetEndedSessions = (): void => {
  ended.clear();
  started.clear();
  saving.clear();
  setQueued(0);
};

/** For how long a read that still brings a session saved or discarded here is ignored. */
export const ENDED_HOLD_MS = 30_000;

export function createSessionUseCases(session: SessionGateway, library: LibraryGateway, household: HouseholdGateway, device: SessionDevice) {
  const iso = () => new Date(household.now()).toISOString();
  const end = <R>(s: Pick<ActiveSession, 'sessionId' | 'memberId'>, result: R): R => {
    ended.set(s.sessionId, household.now() + ENDED_HOLD_MS);
    started.delete(s.memberId);
    return result;
  };
  /** Keeps what was saved of a session started in this visit. */
  const kept = (s: ActiveSession): ActiveSession => {
    const mine = started.get(s.memberId);
    if (mine?.session.sessionId === s.sessionId) started.set(s.memberId, { ...mine, session: s });
    return s;
  };
  /** A read after the changes on their way, without a session ended here and with one started here (projection behind). */
  async function settled<S extends SessionProgress>(memberId: string, read: () => Promise<S | null>): Promise<S | ActiveSession | null> {
    await saving.get(memberId);
    const found = await read();
    if (found) return (ended.get(found.sessionId) ?? 0) > household.now() ? null : found;
    const mine = started.get(memberId);
    return mine && mine.until > household.now() ? mine.session : null;
  }
  return {
    getHousehold: household.getHousehold,
    now: () => household.now(),
    device,

    getActiveSession: (memberId: string, call?: Call): Promise<ActiveSession | null> => settled(memberId, () => session.getActiveSession(memberId, call)),

    /** The session in progress for the screens that only point to it (Treinos, the card "Continuar"). */
    getSessionProgress: (memberId: string, call?: Call): Promise<SessionProgress | null> => settled<SessionProgress>(memberId, () => session.getSessionProgress(memberId, call)),

    /** Runs the changes of a member's session one after the other (each one starts from what the previous one saved). */
    inOrder<T>(memberId: string, task: () => Promise<T>): Promise<T> {
      setQueued(queued + 1);
      const next = (saving.get(memberId) ?? Promise.resolve()).then(task);
      const done = next.catch(() => undefined).finally(() => setQueued(Math.max(0, queued - 1)));
      saving.set(memberId, done);
      return next;
    },

    /** RF-SAU-EXECUCAO-001 C05: the workout before it starts, with its sets and targets. */
    preview: session.previewSession,

    /** RF-SAU-EXECUCAO-001: from the plan's next day, any workout of the member, or empty (`null`, treino livre). */
    startSession: async (memberId: string, workoutId: string | null): Promise<ActiveSession> => {
      const s = await session.startSession(memberId, workoutId, newSessionId());
      started.set(memberId, { session: s, until: household.now() + ENDED_HOLD_MS });
      return s;
    },

    /**
     * RF-SAU-EXECUCAO-002, -004: logs the values shown, moves on (superset: no rest until the last) and starts the rest.
     * It resumes a paused workout (RN-SAU-EXECUCAO-014). After the last set of the workout there is no rest: the summary
     * comes next (RF-SAU-EXECUCAO-007 C01). `at`: when the set ended, for a countdown that got to zero with the page closed.
     */
    logged(s: ActiveSession, exercise: number, set: number, values: SessionSet, at = household.now()): ActiveSession {
      const logged = logSet(resumeWorkout(s, household.now()), exercise, set, values, new Date(at).toISOString());
      const after = afterLog(logged, exercise);
      return {
        ...logged,
        // A countdown that ends while another exercise is on screen leaves the person where they are.
        current: currentExercise(s) === exercise ? after.exercise : currentExercise(s),
        rest: after.restSeconds > 0 && !logged.exercises.every(isFinished) ? { endsAt: at + after.restSeconds * 1000, totalSeconds: after.restSeconds, exercise } : null,
        ...(logged.timer?.exercise === exercise && logged.timer.set === set ? { timer: null } : {}),
        lastActivityAt: iso(),
      };
    },

    /** RF-SAU-EXECUCAO-002 C07: corrects a set already done; volume and records follow from the session. */
    corrected: (s: ActiveSession, exercise: number, set: number, values: SessionSet): ActiveSession => ({ ...logSet(s, exercise, set, values, iso()), lastActivityAt: iso() }),

    /** Sends a set logged or corrected, which the screen already shows, and the draft that follows it. */
    saveSet: async (s: ActiveSession, exercise: number, set: number): Promise<ActiveSession> => kept(await session.saveDraft(await session.logSet(s, exercise, set))),

    /**
     * The supersets of the workout now, over the session (DEC-524): made or undone in the workout while the session is
     * open, they show in the session. Null when nothing changes or the workout cannot be read.
     */
    async workoutSupersets(s: ActiveSession, call?: Call): Promise<((x: ActiveSession) => ActiveSession) | null> {
      if (!s.workoutId) return null;
      try {
        const { exercises } = await library.getWorkout(s.workoutId, call);
        return withWorkoutSupersets(s, exercises) === s ? null : (x) => withWorkoutSupersets(x, exercises);
      } catch {
        return null;
      }
    },

    /** Any other change of the session (sets, exercises, notes, exercise on screen, rest): saved as the draft. */
    change: async (s: ActiveSession) => kept(await session.saveDraft({ ...s, lastActivityAt: iso() })),

    /**
     * The clock of a set started, paused or cancelled: device state only, so it does not wait for the service nor stop when
     * there is no network (RN-SAU-EXECUCAO-010).
     */
    keep: async (s: ActiveSession) => kept(await session.keepOnDevice(s)),

    /** RF-SAU-EXECUCAO-008: saves (idempotent by session); offline it stays "Não sincronizada" (RF-SAU-EXECUCAO-009). */
    finish: async (s: ActiveSession, options: Omit<FinishOptions, 'finishedAt'>) => end(s, await session.finishSession(s, { ...options, finishedAt: iso() })),

    discard: async (s: Pick<ActiveSession, 'sessionId' | 'memberId'>) => end(s, await session.discardSession(s)),

    /** Saved or discarded in this visit: the answer of a change still on its way must not bring it back to the screen. */
    hasEnded: (s: ActiveSession): boolean => ended.has(s.sessionId),
    /** Commands answered with `versions` so far (ADR-0078, DEC-900); 0 with a gateway that has none. */
    versionedCommands: (): number => session.versionedCommands?.() ?? 0,

    /**
     * What the workout says of the options of the summary (RN-SAU-EXECUCAO-006). `loadsDiffer`: a load done today is not
     * its target. `edited`: somebody edited it after the session started, so nothing is offered. When the workout cannot
     * be read, the person decides, and the service still refuses to undo an edit.
     */
    async workoutNow(s: ActiveSession, call?: Call): Promise<{ readonly loadsDiffer: boolean; readonly edited: boolean }> {
      if (!s.workoutId) return { loadsDiffer: false, edited: false };
      try {
        const { exercises, updatedAt, version } = await library.getWorkout(s.workoutId, call);
        const loadsDiffer = s.exercises.some((e) => {
          const target = exercises.find((w) => w.exerciseId === e.exerciseId);
          return e.sets.some((x, i) => x.completedAt && x.loadKg !== undefined && x.loadKg !== target?.sets[i]?.loadKg);
        });
        // By version: the start is of the clock of this device and the edit of the clock of the service (DIV-2349). The
        // hours are left for sessions and services from before the version.
        const edited = version !== undefined && s.workoutVersion !== undefined ? version > s.workoutVersion : Date.parse(updatedAt) > Date.parse(s.startedAt);
        return { loadsDiffer, edited };
      } catch {
        return { loadsDiffer: true, edited: false };
      }
    },

    /** RF-SAU-EXECUCAO-017: the summary of a workout already saved, and taking its changes to the workout. */
    savedSession: session.getSavedSession,
    takeToWorkout: session.takeToWorkout,

    /** Name of a workout of the library (the conflict dialog of RF-SAU-EXECUCAO-001 C04); null when unknown. */
    async workoutName(workoutId: string): Promise<string | null> {
      try {
        return (await library.getWorkout(workoutId)).name;
      } catch {
        return null;
      }
    },

    /**
     * What the last sessions of the exercise tell the one in progress; nothing when the history cannot be read.
     * - `note`: "Nota da última vez" (RF-SAU-EXECUCAO-006 C01).
     * - `suggestion`: raise, keep or lower the load (RF-SAU-EXECUCAO-012); none for a dependent (RN-SAU-EXECUCAO-015)
     *   or without load.
     * - `best`: the marks a set has to beat to be a record (RF-SAU-EXERCICIO-006).
     */
    async lastTime(member: Member, ex: SessionExercise, call?: Call, unit: 'kg' | 'lb' = 'kg'): Promise<LastTime> {
      try {
        const history = await session.exerciseHistory(member.memberId, ex.exerciseId, call);
        return {
          note: lastNoteOf(history),
          best: previousBest(history),
          durationSeconds: lastDurationOf(history),
          suggestion: member.kind === 'dependent' || !weighted(ex) ? null : suggestLoad(history, ex.sets.map((x) => x.reps), ex.equipment, unit),
        };
      } catch {
        return { note: null, best: null, suggestion: null, durationSeconds: null };
      }
    },

    /** Values of a set of the last session, for an exercise that takes the place of another today (C09); empty without one. */
    async lastSet(memberId: string, ex: Pick<SessionExercise, 'exerciseId' | 'logType'>): Promise<SessionSet> {
      try {
        const history = await session.exerciseHistory(memberId, ex.exerciseId);
        const durationSeconds = lastDurationOf(history);
        if (byDuration(ex.logType)) return durationSeconds ? { durationSeconds } : {};
        const { reps, loadKg } = history[0]?.sets[0] ?? {};
        return setValues({ reps, loadKg });
      } catch {
        return {};
      }
    },

    exerciseHistory: (memberId: string, exerciseId: string, call?: Call) => session.exerciseHistory(memberId, exerciseId, call),
    async exerciseChoices(s: ActiveSession, exerciseId: string | null, text: string, call?: Call) {
      // The session already has these: neither a swap (RN-SAU-TREINO-014) nor an addition offers them again. The exercise
      // just swapped with sets done is the exception: the one in its place can give it back.
      const back = s.exercises.find((e, i) => e.replaced && s.exercises[i + 1]?.exerciseId === exerciseId && doneSets(s.exercises[i + 1]!) === 0);
      const inSession = new Set(s.exercises.filter((e) => e !== back).map((e) => e.exerciseId));
      return (await session.exerciseChoices(s.memberId, exerciseId, text, call)).filter((c) => !inSession.has(c.exercise.exerciseId));
    },
  };
}

export interface LastTime {
  readonly note: string | null;
  /** Longest set of the last session, of an exercise done by time. */
  readonly durationSeconds: number | null;
  readonly best: PreviousBest | null;
  readonly suggestion: LoadSuggestion | null;
}

/** The longest set of the last session: a set by time is one long effort, not one of many equal ones. */
const lastDurationOf = (history: ReadonlyArray<ExerciseHistoryItem>): number | null =>
  Math.max(0, ...(history[0]?.sets ?? []).map((x) => x.durationSeconds ?? 0)) || null;

export type SessionUseCases = ReturnType<typeof createSessionUseCases>;
