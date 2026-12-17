// Use cases of the guided session (capacidade execucao-de-treino), one per intention: start or resume, log or correct
// a set (and start the rest), change the session (sets, exercises, notes, rest), finish, discard, and what the
// history sheet and the swap/add sheet need.

import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';
import { resumeWorkout } from '../domain/session-pause.ts';
import { lastNoteOf, suggestLoad, type LoadSuggestion } from '../domain/load-suggestion.ts';
import type { Member } from '../domain/workouts.ts';
import { afterLog, isFinished, logSet, withWorkoutSupersets, weighted, type ActiveSession, type FinishOptions, type SessionExercise, type SessionSet } from '../domain/session.ts';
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
 * Changes on their way to the service, by member. Kept for the page, as `ended`: the person may leave the session (the
 * exercise detail, the list) before the last change got there and come back to a new screen, which must not read the
 * session as it was before (RF-SAU-EXECUCAO-005 C08).
 */
const saving = new Map<string, Promise<unknown>>();

/** A new page starts with nothing ended nor on its way (the tests render one page after another in the same process). */
export const forgetEndedSessions = (): void => {
  ended.clear();
  saving.clear();
};

/** For how long a read that still brings a session saved or discarded here is ignored. */
export const ENDED_HOLD_MS = 30_000;

export function createSessionUseCases(session: SessionGateway, library: LibraryGateway, household: HouseholdGateway, device: SessionDevice) {
  const iso = () => new Date(household.now()).toISOString();
  const end = <R>(s: ActiveSession, result: R): R => {
    ended.set(s.sessionId, household.now() + ENDED_HOLD_MS);
    return result;
  };
  return {
    getHousehold: household.getHousehold,
    now: () => household.now(),
    device,

    async getActiveSession(memberId: string, call?: Call): Promise<ActiveSession | null> {
      await saving.get(memberId);
      const read = await session.getActiveSession(memberId, call);
      return read && (ended.get(read.sessionId) ?? 0) > household.now() ? null : read;
    },

    /** Runs the changes of a member's session one after the other (each one starts from what the previous one saved). */
    inOrder<T>(memberId: string, task: () => Promise<T>): Promise<T> {
      const next = (saving.get(memberId) ?? Promise.resolve()).then(task);
      saving.set(memberId, next.catch(() => undefined));
      return next;
    },

    /** RF-SAU-EXECUCAO-001 C05: the workout before it starts, with its sets and targets. */
    preview: session.previewSession,

    /** RF-SAU-EXECUCAO-001: from the plan's next day, any workout of the member, or empty (`null`, treino livre). */
    startSession: (memberId: string, workoutId: string | null) => session.startSession(memberId, workoutId, newSessionId()),

    /**
     * RF-SAU-EXECUCAO-002, -004: logs the values shown, moves on (superset: no rest until the last) and starts the rest.
     * It resumes a paused workout (RN-SAU-EXECUCAO-014). After the last set of the workout there is no rest: the summary
     * comes next (RF-SAU-EXECUCAO-007 C01).
     */
    logged(s: ActiveSession, exercise: number, set: number, values: SessionSet): ActiveSession {
      const logged = logSet(resumeWorkout(s, household.now()), exercise, set, values, iso());
      const after = afterLog(logged, exercise);
      return {
        ...logged,
        current: after.exercise,
        rest: after.restSeconds > 0 && !logged.exercises.every(isFinished) ? { endsAt: household.now() + after.restSeconds * 1000, totalSeconds: after.restSeconds, exercise } : null,
        lastActivityAt: iso(),
      };
    },

    /** RF-SAU-EXECUCAO-002 C07: corrects a set already done; volume and records follow from the session. */
    corrected: (s: ActiveSession, exercise: number, set: number, values: SessionSet): ActiveSession => ({ ...logSet(s, exercise, set, values, iso()), lastActivityAt: iso() }),

    /** Sends a set logged or corrected, which the screen already shows, and the draft that follows it. */
    saveSet: async (s: ActiveSession, exercise: number, set: number): Promise<ActiveSession> => session.saveDraft(await session.logSet(s, exercise, set)),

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
    change: (s: ActiveSession) => session.saveDraft({ ...s, lastActivityAt: iso() }),

    /** RF-SAU-EXECUCAO-008: saves (idempotent by session); offline it stays "Não sincronizada" (RF-SAU-EXECUCAO-009). */
    finish: async (s: ActiveSession, options: Omit<FinishOptions, 'finishedAt'>) => end(s, await session.finishSession(s, { ...options, finishedAt: iso() })),

    discard: async (s: ActiveSession) => end(s, await session.discardSession(s)),

    /** Saved or discarded in this visit: the answer of a change still on its way must not bring it back to the screen. */
    hasEnded: (s: ActiveSession): boolean => ended.has(s.sessionId),

    /**
     * Whether "Usar as cargas de hoje como alvo" has something to take (RN-SAU-EXECUCAO-006): a load done today that is
     * not the target of the workout. True when the workout cannot be read: the person decides.
     */
    async loadsDiffer(s: ActiveSession, call?: Call): Promise<boolean> {
      if (!s.workoutId) return false;
      try {
        const { exercises } = await library.getWorkout(s.workoutId, call);
        return s.exercises.some((e) => {
          const target = exercises.find((w) => w.exerciseId === e.exerciseId);
          return e.sets.some((x, i) => x.completedAt && x.loadKg !== undefined && x.loadKg !== target?.sets[i]?.loadKg);
        });
      } catch {
        return true;
      }
    },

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
     */
    async lastTime(member: Member, ex: SessionExercise, call?: Call): Promise<LastTime> {
      try {
        const history = await session.exerciseHistory(member.memberId, ex.exerciseId, call);
        return {
          note: lastNoteOf(history),
          suggestion: member.kind === 'dependent' || !weighted(ex) ? null : suggestLoad(history, ex.sets.map((x) => x.reps), ex.equipment),
        };
      } catch {
        return { note: null, suggestion: null };
      }
    },

    exerciseHistory: (memberId: string, exerciseId: string, call?: Call) => session.exerciseHistory(memberId, exerciseId, call),
    async exerciseChoices(s: ActiveSession, exerciseId: string | null, text: string, call?: Call) {
      // The session already has these: neither a swap (RN-SAU-TREINO-014) nor an addition offers them again.
      const inSession = new Set(s.exercises.map((e) => e.exerciseId));
      return (await session.exerciseChoices(s.memberId, exerciseId, text, call)).filter((c) => !inSession.has(c.exercise.exerciseId));
    },
  };
}

export interface LastTime {
  readonly note: string | null;
  readonly suggestion: LoadSuggestion | null;
}

export type SessionUseCases = ReturnType<typeof createSessionUseCases>;
