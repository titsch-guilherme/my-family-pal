// Use cases of the guided session (capacidade execucao-de-treino), one per intention: start or resume, log or correct
// a set (and start the rest), change the session (sets, exercises, notes, rest), finish, discard, and what the
// history sheet and the swap/add sheet need.

import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';
import { afterLog, logSet, type ActiveSession, type FinishOptions, type SessionSet } from '../domain/session.ts';
import type { SessionDevice } from '../domain/session-device.ts';
import type { SessionGateway } from '../domain/session-gateway.ts';
import type { Call } from '../domain/household-gateway.ts';

const newSessionId = (): string => globalThis.crypto.randomUUID();

export function createSessionUseCases(session: SessionGateway, library: LibraryGateway, household: HouseholdGateway, device: SessionDevice) {
  const iso = () => new Date(household.now()).toISOString();
  return {
    getHousehold: household.getHousehold,
    now: () => household.now(),
    device,

    getActiveSession: (memberId: string, call?: Call) => session.getActiveSession(memberId, call),

    /** RF-SAU-EXECUCAO-001: from the plan's next day, any workout of the member, or empty (`null`, treino livre). */
    startSession: (memberId: string, workoutId: string | null) => session.startSession(memberId, workoutId, newSessionId()),

    /** RF-SAU-EXECUCAO-002, -004: logs the values shown, moves on (superset: no rest until the last) and starts the rest. */
    async logSet(s: ActiveSession, exercise: number, set: number, values: SessionSet): Promise<ActiveSession> {
      const logged = logSet(s, exercise, set, values, iso());
      const after = afterLog(logged, exercise);
      const next: ActiveSession = {
        ...logged,
        current: after.exercise,
        rest: after.restSeconds > 0 ? { endsAt: household.now() + after.restSeconds * 1000, totalSeconds: after.restSeconds } : null,
        lastActivityAt: iso(),
      };
      await session.logSet(next, exercise, set);
      return session.saveDraft(next);
    },

    /** RF-SAU-EXECUCAO-002 C07: corrects a set already done; volume and records follow from the session. */
    async correctSet(s: ActiveSession, exercise: number, set: number, values: SessionSet): Promise<ActiveSession> {
      const next = { ...logSet(s, exercise, set, values, iso()), lastActivityAt: iso() };
      await session.logSet(next, exercise, set);
      return session.saveDraft(next);
    },

    /** Any other change of the session (sets, exercises, notes, exercise on screen, rest): saved as the draft. */
    change: (s: ActiveSession) => session.saveDraft({ ...s, lastActivityAt: iso() }),

    /** RF-SAU-EXECUCAO-008: saves (idempotent by session); offline it stays "Não sincronizada" (RF-SAU-EXECUCAO-009). */
    finish: (s: ActiveSession, options: Omit<FinishOptions, 'finishedAt'>) => session.finishSession(s, { ...options, finishedAt: iso() }),

    discard: (s: ActiveSession) => session.discardSession(s),

    /** Name of a workout of the library (the conflict dialog of RF-SAU-EXECUCAO-001 C04); null when unknown. */
    async workoutName(workoutId: string): Promise<string | null> {
      try {
        return (await library.getWorkout(workoutId)).name;
      } catch {
        return null;
      }
    },

    exerciseHistory: (memberId: string, exerciseId: string, call?: Call) => session.exerciseHistory(memberId, exerciseId, call),
    exerciseChoices: (memberId: string, exerciseId: string | null, text: string, call?: Call) => session.exerciseChoices(memberId, exerciseId, text, call),
  };
}

export type SessionUseCases = ReturnType<typeof createSessionUseCases>;
