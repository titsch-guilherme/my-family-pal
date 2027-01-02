// HTTP adapter of SessionGateway (health service, @mfp/contracts health): QRY-GetActiveWorkoutSession,
// CMD-StartWorkoutSession, CMD-UpdateWorkoutSessionDraft, CMD-FinishWorkoutSession,
// CMD-DiscardWorkoutSession, QRY-GetWorkoutSessionSummary, CMD-UpdateWorkoutFromSession, QRY-GetExerciseHistory, QRY-SearchExercises, QRY-GetExercise and QRY-ListPersonalRecords
// (what the screen needs from the library). The exercise on screen, the rest and the clock of a set are device state (localStorage):
// the contract does not carry them (RF-SAU-EXECUCAO-009). Nothing of the workout itself (sets, loads, notes) is kept in
// the browser (RN-SAU-EXECUCAO-010, ADR-0038, cr01 SAU-007): the draft lives in the service, and the draft revision
// comes from the service too (cr01 SAU-008).

import { uiLocale } from '@mfp/web-navigation';
import { HttpError, readUntilProjected, type HttpClient } from '@mfp/web-networking';
import type { Call } from '../../domain/household-gateway.ts';
import type { LibraryGateway } from '../../domain/library-gateway.ts';
import { pausedMs } from '../../domain/session-pause.ts';
import { previousBest, type PreviousBest } from '../../domain/exercises.ts';
import { doneSetCount, doneSets, isDone, recordCount, setsOfRecords, withPreviousBest, type ActiveSession, type FinishResult, type SavedSession, type SessionExercise, type SessionProgress, type SessionSet } from '../../domain/session.ts';
import { MovedOn, NotSent, type ExerciseChoice, type SessionGateway } from '../../domain/session-gateway.ts';
import type { DoneSet, Equipment, ExerciseHistoryItem, LogType, Muscle, PersonalRecord, PlanView, TimerMode, Workout } from '../../domain/workouts.ts';
import { createHealthCalls } from './health-calls.ts';
import type { HttpHousehold } from './http-household.ts';

interface WireSet extends SessionSet {
  readonly setIndex: number;
}
interface WireExercise {
  readonly exerciseId: string;
  readonly exerciseName?: string;
  readonly sets: ReadonlyArray<WireSet>;
  readonly restSeconds?: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
  readonly skipped?: boolean;
  readonly replacesExerciseId?: string | null;
  readonly replaced?: boolean;
}
interface WireSession {
  readonly sessionId: string;
  readonly memberId: string;
  readonly workoutId: string | null;
  readonly workoutName?: string | null;
  /** Version of the workout the session copied (DIV-2349); absent in answers of an older service. */
  readonly workoutVersion?: number;
  readonly startedAt: string;
  readonly lastActivityAt: string;
  readonly exercises: ReadonlyArray<WireExercise>;
  readonly note?: string;
  readonly recordedBy: string;
  readonly stale: boolean;
  /** Draft revision kept by the service (cr01 SAU-008); absent in answers of an older service. */
  readonly revision?: number;
  /** Pause of the workout; absent in answers of an older service. */
  readonly pausedSeconds?: number;
  readonly pausedAt?: string | null;
}
/** Result of QRY-GetWorkoutSessionSummary; the last two are absent in answers of an older service. */
interface WireSavedSession {
  readonly sessionId: string;
  readonly memberId: string;
  readonly workoutName?: string | null;
  readonly performedAt: string;
  readonly durationMinutes: number;
  readonly setCount: number;
  readonly volumeKg: number;
  readonly musclesPrimary: ReadonlyArray<Muscle>;
  readonly musclesSecondary: ReadonlyArray<Muscle>;
  readonly records: ReadonlyArray<Pick<PersonalRecord, 'exerciseId' | 'kind'>>;
  readonly exercises: ReadonlyArray<WireExercise>;
  readonly workoutChanges?: {
    readonly swaps: ReadonlyArray<{ readonly from: string; readonly to: string }>;
    readonly rests: ReadonlyArray<{ readonly exerciseName: string; readonly restSeconds: number }>;
    readonly supersets: ReadonlyArray<ReadonlyArray<string>>;
    /** Absent in answers of a service from before them (SAU-P-44). */
    readonly added?: ReadonlyArray<string>;
    readonly setCounts?: ReadonlyArray<{ readonly exerciseName: string; readonly setCount: number }>;
    readonly supersetsUndone?: ReadonlyArray<ReadonlyArray<string>>;
    readonly reordered?: boolean;
    readonly other: boolean;
    readonly loadsDiffer: boolean;
  };
  readonly canSaveAsWorkout?: boolean;
  readonly note?: string;
}
interface WireExerciseDetail {
  readonly exerciseId: string;
  readonly name: string;
  readonly primaryMuscles: Muscle[];
  readonly secondaryMuscles: Muscle[];
  readonly equipment: Equipment;
  readonly logType: LogType;
  readonly timerMode?: TimerMode;
}
interface WireSummary {
  readonly exerciseId: string;
  readonly name: string;
  readonly primaryMuscles: Muscle[];
  readonly secondaryMuscles?: Muscle[];
  readonly equipment: Equipment;
  readonly logType: LogType;
  readonly timerMode?: TimerMode;
}

const DEVICE_KEY = 'mfp.workouts.session.';
const DEFAULT_REST = 90;
/** Finished sessions read of an exercise: the last note, the load to suggest, the chart and the marks to beat. */
const HISTORY_LIMIT = '50';

/** What only the screen needs and the contract does not carry: never sets, loads or notes (cr01 SAU-007). */
interface DeviceState {
  readonly revision: number;
  readonly current?: number;
  readonly rest?: ActiveSession['rest'];
  readonly timer?: ActiveSession['timer'];
  readonly swapped?: ReadonlyArray<SessionExercise['swappedFrom'] | null>;
  /** What changed in each exercise during the session, offered to the workout when saving (RN-SAU-EXECUCAO-006). */
  readonly changed?: ReadonlyArray<Pick<SessionExercise, 'added' | 'setsChanged' | 'restChanged' | 'extraSet' | 'workoutSets'>>;
  readonly regrouped?: boolean;
  readonly workoutSupersets?: ActiveSession['workoutSupersets'];
}

function readDevice(sessionId: string): DeviceState {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(DEVICE_KEY + sessionId) ?? 'null') ?? { revision: 1 };
  } catch {
    return { revision: 1 };
  }
}
/** Sessions saved by an older build kept the whole session in `unsynced`: it is dropped (the draft is in the service). */
function forgetLegacy(sessionId: string, state: DeviceState & { unsynced?: unknown }): DeviceState {
  if (state.unsynced === undefined) return state;
  const { unsynced: _dropped, ...rest } = state;
  writeDevice(sessionId, rest);
  return rest;
}
function writeDevice(sessionId: string, state: DeviceState | null): void {
  try {
    if (state) globalThis.localStorage?.setItem(DEVICE_KEY + sessionId, JSON.stringify(state));
    else globalThis.localStorage?.removeItem(DEVICE_KEY + sessionId);
  } catch {
    /* storage unavailable: the session still works, only the device state is lost */
  }
}

const wireSets = (sets: ReadonlyArray<SessionSet>): WireSet[] =>
  sets.map((s, setIndex) => ({ setIndex, ...s, ...(s.completedAt ? { completedAt: s.completedAt } : {}) })).map(({ completedAt, ...rest }) => (completedAt ? { ...rest, completedAt } : rest));

const wireExercises = (s: ActiveSession) =>
  s.exercises.map((e) => ({
    exerciseId: e.exerciseId,
    exerciseName: e.exerciseName,
    sets: wireSets(e.sets),
    restSeconds: e.restSeconds,
    supersetGroup: e.supersetGroup ?? null,
    ...(e.note ? { note: e.note } : {}),
    ...(e.skipped ? { skipped: true } : {}),
    // What the service cannot tell from the order when a swap is next to an addition (DIV-166).
    ...(e.swappedFrom?.exerciseId ? { replacesExerciseId: e.swappedFrom.exerciseId } : e.added ? { replacesExerciseId: null } : {}),
    ...(e.replaced ? { replaced: true } : {}),
  }));

const isStale = (e: unknown): boolean =>
  typeof e === 'object' && e !== null && (e as { status?: number }).status === 409 && (e as { problem?: { code?: string } }).problem?.code === 'stale-draft';

const isWorkoutChanged = (e: unknown): boolean =>
  typeof e === 'object' && e !== null && (e as { status?: number }).status === 409 && (e as { problem?: { code?: string } }).problem?.code === 'workout-changed';

/** What the app's client says of a command without an answer about what it asked (DIV-2787). */
const notSent = (e: unknown): NotSent | null => {
  if (!(e instanceof HttpError)) return null;
  if (e.kind === 'network' || e.kind === 'timeout') return new NotSent(true, e);
  return e.kind === 'http' && !e.isClientError ? new NotSent(false, e) : null;
};

/**
 * The library the session searches when the person types (ADR-0076: the downloaded catalog ranked in the app, the same
 * list and order as the library screen) and a hook to drop its cached list when a finished workout changes "last used".
 */
export interface SessionLibrary {
  readonly searchExercises: LibraryGateway['searchExercises'];
  readonly forget?: () => void;
}

export function createHttpSessionGateway(client: HttpClient, household: HttpHousehold, library?: SessionLibrary): SessionGateway {
  // X-Time-Zone on every health call (DEC-120) and the wait for the versions this page wrote (ADR-0078, DEC-900).
  const calls = createHealthCalls(client, household);
  const get = <T>(name: string, params: Record<string, string>, call?: Call) => calls.get<T>(name, params, call);
  const send = async <T>(name: string, body: object) => (await calls.send<T>(name, body).catch((e: unknown) => Promise.reject(notSent(e) ?? e))) as unknown as { result?: T } & T;

  // One read for each exercise and language. It is shared, so leaving the screen that asked first does not cancel it, and
  // one that failed is not kept: the next read of the session asks again (DIV-2086).
  const details = new Map<string, Promise<WireExerciseDetail | null>>();
  const detail = (exerciseId: string): Promise<WireExerciseDetail | null> => {
    const locale = uiLocale();
    const key = `${locale}|${exerciseId}`;
    const known = details.get(key);
    if (known) return known;
    const read = get<WireExerciseDetail>('GetExercise', { exerciseId, locale }).catch(() => {
      details.delete(key);
      return null;
    });
    details.set(key, read);
    return read;
  };

  async function bests(memberId: string, call?: Call): Promise<Map<string, PreviousBest>> {
    const out = new Map<string, PreviousBest>();
    try {
      const { items } = await get<{ items: PersonalRecord[] }>('ListPersonalRecords', { memberId }, call);
      for (const r of items) {
        const b = { ...(out.get(r.exerciseId) ?? {}) } as { loadKg?: number; oneRmKg?: number; reps?: number };
        if (r.kind === 'max_load') b.loadKg = r.value;
        if (r.kind === 'max_estimated_1rm') b.oneRmKg = r.value;
        if (r.kind === 'max_reps') b.reps = r.value;
        out.set(r.exerciseId, b);
      }
    } catch {
      /* without records the screen shows no "Recorde" mark */
    }
    return out;
  }

  const history = async (memberId: string, exerciseId: string, call?: Call): Promise<ReadonlyArray<ExerciseHistoryItem>> =>
    (await get<{ items: Array<Omit<ExerciseHistoryItem, 'sets'> & { sets: DoneSet[] }> }>('GetExerciseHistory', { memberId, exerciseId, limit: HISTORY_LIMIT }, call)).items;

  // The marks before a session do not change while it runs: one read for each exercise of it.
  const before = new Map<string, Promise<PreviousBest | null>>();
  function bestBefore(sessionId: string, memberId: string, exerciseId: string): Promise<PreviousBest | null> {
    const key = `${sessionId}|${exerciseId}`;
    const known = before.get(key);
    if (known) return known;
    const read = history(memberId, exerciseId).then(previousBest);
    before.set(key, read);
    return read.catch(() => {
      before.delete(key);
      return null;
    });
  }

  const setsOf = (e: WireExercise): SessionSet[] => [...e.sets].sort((a, b) => a.setIndex - b.setIndex).map(({ setIndex: _i, ...s }) => s);

  /** The session as the service has it, with this device's state (exercise on screen, rest, clock of a set). */
  function toProgress(w: WireSession, device: DeviceState): SessionProgress {
    return {
      sessionId: w.sessionId,
      memberId: w.memberId,
      workoutId: w.workoutId,
      workoutName: w.workoutName ?? null,
      ...(w.workoutVersion !== undefined ? { workoutVersion: w.workoutVersion } : {}),
      startedAt: w.startedAt,
      lastActivityAt: w.lastActivityAt,
      exercises: w.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: setsOf(e), ...(e.skipped ? { skipped: true } : {}) })),
      ...(w.note ? { note: w.note } : {}),
      recordedBy: w.recordedBy,
      stale: w.stale,
      // The service's revision wins: another browser (or cleared storage) resumes without stale-draft (cr01 SAU-008).
      revision: w.revision ?? device.revision,
      ...(device.current !== undefined ? { current: device.current } : {}),
      rest: device.rest ?? null,
      timer: device.timer ?? null,
      pausedSeconds: w.pausedSeconds ?? 0,
      pausedAt: w.pausedAt ?? null,
      ...(device.regrouped ? { regrouped: true } : {}),
      ...(device.workoutSupersets ? { workoutSupersets: device.workoutSupersets } : {}),
    };
  }

  const deviceOf = (w: WireSession): DeviceState => forgetLegacy(w.sessionId, readDevice(w.sessionId));

  /** An exercise of the service with what the screen needs of the library. */
  async function described(e: WireExercise, call?: Call): Promise<SessionExercise> {
    const d = await detail(e.exerciseId);
    return {
      exerciseId: e.exerciseId,
      exerciseName: e.exerciseName ?? d?.name ?? e.exerciseId,
      logType: d?.logType ?? 'weight_reps',
      ...(d?.timerMode ? { timerMode: d.timerMode } : {}),
      equipment: d?.equipment ?? 'other',
      primaryMuscles: d?.primaryMuscles ?? [],
      secondaryMuscles: d?.secondaryMuscles ?? [],
      sets: setsOf(e),
      restSeconds: e.restSeconds ?? DEFAULT_REST,
      supersetGroup: e.supersetGroup ?? null,
      ...(e.note ? { note: e.note } : {}),
      ...(e.skipped ? { skipped: true } : {}),
      ...(e.replaced ? { replaced: true } : {}),
    };
  }

  /** What the exercise replaced or that it was added, as the service has it when the device does not know (another browser). */
  async function placeOf(e: WireExercise, swapped: SessionExercise['swappedFrom']): Promise<Pick<SessionExercise, 'added' | 'swappedFrom'>> {
    if (e.replacesExerciseId === null) return { added: true };
    const exerciseId = swapped?.exerciseId || e.replacesExerciseId;
    if (!exerciseId) return swapped ? { swappedFrom: swapped } : {};
    // The device keeps the name of when it was swapped, which may be in another language (DIV-2086).
    return { swappedFrom: { exerciseId, exerciseName: (await detail(exerciseId))?.name ?? swapped?.exerciseName ?? exerciseId } };
  }

  async function toSession(w: WireSession, call?: Call, records: ReturnType<typeof bests> = bests(w.memberId, call)): Promise<ActiveSession> {
    const device = deviceOf(w);
    const exercises = await Promise.all(
      w.exercises.map(async (e, i): Promise<SessionExercise> => {
        // The records and the exercises at the same time: neither needs the other.
        const [known, best] = await Promise.all([described(e, call), records]);
        const b = best.get(e.exerciseId);
        const exercise: SessionExercise = {
          ...known,
          ...(await placeOf(e, device.swapped?.[i])),
          ...device.changed?.[i],
          ...(b ? { best: b } : {}),
          ...(b?.oneRmKg ? { oneRm: { kg: b.oneRmKg, fromLastSession: true } } : {}),
        };
        // With a set already done the summary counts records, without the exercise ever being on screen here.
        return exercise.sets.some(isDone) ? withPreviousBest(exercise, await bestBefore(w.sessionId, w.memberId, e.exerciseId)) : exercise;
      }),
    );
    return { ...toProgress(w, device), exercises };
  }

  /** Position and name of the plan's next workout (the snackbar "Próximo: Dia 3, Pernas 1"); null when unknown. */
  async function nextOf(memberId: string, workoutId: string | null): Promise<FinishResult['next']> {
    if (!workoutId) return null;
    try {
      const view = await get<PlanView>('GetWorkoutPlan', { memberId });
      if (view.next?.workoutId === workoutId) return { position: view.next.position ?? null, workoutName: view.next.workoutName };
      const index = view.active?.cycle?.findIndex((d) => d.workoutId === workoutId) ?? -1;
      const workout = await get<{ name: string }>('GetWorkout', { workoutId });
      return { position: index >= 0 ? index + 1 : null, workoutName: workout.name };
    } catch {
      return null;
    }
  }

  /** The session the service has now, read for a command: without an answer, the command was not sent either. */
  const inService = async (memberId: string): Promise<WireSession | null> =>
    (await get<{ session: WireSession | null }>('GetActiveWorkoutSession', { memberId }).catch((e: unknown) => Promise.reject(notSent(e) ?? e))).session;

  /** A workout already saved, read for a command as `inService`. */
  const saved = (sessionId: string): Promise<WireSavedSession> => get<WireSavedSession>('GetWorkoutSessionSummary', { sessionId }).catch((e: unknown) => Promise.reject(notSent(e) ?? e));

  const remember = (s: ActiveSession, extra: Partial<DeviceState> = {}) =>
    writeDevice(s.sessionId, {
      revision: s.revision, ...(s.current !== undefined ? { current: s.current } : {}), rest: s.rest ?? null, ...(s.timer ? { timer: s.timer } : {}), swapped: s.exercises.map((e) => e.swappedFrom ?? null),
      changed: s.exercises.map((e) => ({ ...(e.added ? { added: true } : {}), ...(e.setsChanged ? { setsChanged: true } : {}), ...(e.workoutSets !== undefined ? { workoutSets: e.workoutSets } : {}), ...(e.extraSet ? { extraSet: true } : {}), ...(e.restChanged ? { restChanged: true } : {}) })),
      ...(s.regrouped ? { regrouped: true } : {}),
      ...(s.workoutSupersets ? { workoutSupersets: s.workoutSupersets } : {}),
      ...extra,
    });

  const saveDraft: SessionGateway['saveDraft'] = async (session, onto) => {
    const draft = async (s: ActiveSession): Promise<ActiveSession> => {
      await send('UpdateWorkoutSessionDraft', { sessionId: s.sessionId, revision: s.revision, exercises: wireExercises(s), ...(s.note ? { note: s.note } : {}), pausedSeconds: s.pausedSeconds ?? 0, pausedAt: s.pausedAt ?? null });
      // Only what the service took moves the revision on (cr01 SAU-008).
      remember(s);
      return s;
    };
    try {
      return await draft({ ...session, revision: session.revision + 1 });
    } catch (e) {
      if (!isStale(e)) throw e;
      // Another tab or browser moved the draft on: read what the service has and send this change once more.
      const current = await inService(session.memberId);
      if (!current || current.sessionId !== session.sessionId || current.revision === undefined) throw e;
      const next = { ...(onto ? onto(await toSession(current)) : session), revision: current.revision + 1 };
      // It moved on again meanwhile: what this page has is tried later, over the newer one.
      return draft(next).catch((again: unknown) => Promise.reject(onto && isStale(again) ? new MovedOn(again) : again));
    }
  };

  return {
    versionedCommands: calls.versionedCommands,
    async getActiveSession(memberId, call) {
      const { session } = await get<{ session: WireSession | null }>('GetActiveWorkoutSession', { memberId }, call);
      if (session) return toSession(session, call);
      return null;
    },
    async getSessionProgress(memberId, call) {
      const { session } = await get<{ session: WireSession | null }>('GetActiveWorkoutSession', { memberId }, call);
      return session ? toProgress(session, deviceOf(session)) : null;
    },
    async previewSession(memberId, workoutId, call) {
      const w = await get<Pick<Workout, 'name' | 'exercises'>>('GetWorkout', { workoutId }, call);
      const at = new Date().toISOString();
      const exercises = w.exercises.map((e): WireExercise => ({ ...e, sets: e.sets.map((x, setIndex) => ({ ...x, setIndex })) }));
      return toSession({ sessionId: `preview-${workoutId}`, memberId, workoutId, workoutName: w.name, startedAt: at, lastActivityAt: at, exercises, recordedBy: memberId, stale: false }, call);
    },
    async startSession(memberId, workoutId, sessionId) {
      // Asked before the session exists: it has no record yet, and after it the read would wait for the service to take
      // it in (409 `projection-behind`, a second or more; DIV-2931).
      const records = bests(memberId);
      // The result is `{ sessionId, revision, exercises }` (x-result of CMD-StartWorkoutSession); the revision starts the draft.
      const started = await send<{ revision?: number }>('StartWorkoutSession', { memberId, sessionId, workoutId, startedAt: new Date().toISOString() });
      // The read model may still lack the session this command just created.
      const { session } = await readUntilProjected(() => get<{ session: WireSession | null }>('GetActiveWorkoutSession', { memberId }), (read) => read.session !== null);
      if (!session) throw Object.assign(new Error('session_not_started'), { status: 409 });
      const read = await toSession(session, undefined, records);
      const s = started.result?.revision !== undefined ? { ...read, revision: started.result.revision } : read;
      remember(s);
      return s;
    },
    logSet: (session, _exercise, _set, onto) => saveDraft(session, onto),
    saveDraft,
    async keepOnDevice(session) {
      remember(session);
      return session;
    },
    async finishSession(session, options, onto): Promise<FinishResult> {
      const body = (s: ActiveSession) => ({
        memberId: s.memberId,
        sessionId: s.sessionId,
        workoutId: s.workoutId,
        startedAt: s.startedAt,
        finishedAt: options.finishedAt,
        pausedSeconds: Math.round(pausedMs(s, Date.parse(options.finishedAt)) / 1000),
        exercises: wireExercises(s),
        ...(options.note ? { note: options.note } : {}),
        updateWorkout: options.updateWorkout,
        useTodayLoadsAsTargets: options.useTodayLoadsAsTargets,
        ...(options.saveAsNewWorkoutName ? { saveAsNewWorkoutName: options.saveAsNewWorkoutName } : {}),
        recordedBy: options.recordedBy,
      });
      try {
        const current = onto ? await inService(session.memberId) : null;
        const open = current?.sessionId === session.sessionId;
        const all = onto && open && (current.revision ?? 0) > session.revision ? onto(await toSession(current)) : session;
        // The result names the next workout by id (`nextWorkoutId`, x-result of CMD-FinishWorkoutSession).
        const r = await send<{ nextWorkoutId?: string | null; workoutUpdated?: boolean; setCount?: number }>('FinishWorkoutSession', body(all));
        // The command answers the same when the workout was already saved, with these sets or without them: it is read then.
        const asSent = open && (r.result?.setCount === undefined || r.result.setCount === doneSetCount(all));
        const found = onto && !asSent ? (await saved(session.sessionId)).exercises.map((e) => ({ exerciseId: e.exerciseId, sets: setsOf(e) })) : undefined;
        writeDevice(session.sessionId, null);
        // The exercises of this workout are now "used": the library list read before is out of date.
        library?.forget?.();
        // Asked for and refused: somebody edited the workout meanwhile (RF-SAU-EXECUCAO-008 C07).
        const workoutEdited = (options.updateWorkout || options.useTodayLoadsAsTargets) && r.result?.workoutUpdated === false;
        return { next: await nextOf(session.memberId, r.result?.nextWorkoutId ?? null), offline: false, ...(workoutEdited ? { workoutEdited } : {}), ...(found ? { found } : {}) };
      } catch (e) {
        // Nothing of the session goes to the browser's storage (cr01 SAU-007): while the page is open, the use case sends
        // the same Finish again (idempotent by session); if the page closes first, the draft is in the service.
        if (!(e instanceof NotSent && e.offline)) throw e;
        return { next: null, offline: true };
      }
    },
    async discardSession(session) {
      await send('DiscardWorkoutSession', { sessionId: session.sessionId });
      writeDevice(session.sessionId, null);
    },
    async getSavedSession(sessionId, call): Promise<SavedSession> {
      const w = await get<WireSavedSession>('GetWorkoutSessionSummary', { sessionId }, call);
      const changes = w.workoutChanges;
      const exercises = await Promise.all(
        w.exercises.map(async (wire): Promise<SessionExercise> => {
          const e = await described(wire, call);
          const from = changes?.swaps.find((x) => x.to === e.exerciseName)?.from;
          return {
            ...e,
            records: setsOfRecords(e.sets, w.records.filter((r) => r.exerciseId === e.exerciseId).map((r) => r.kind)),
            // The service names the exercise that left the workout; its id is not needed to read.
            ...(from ? { swappedFrom: { exerciseId: '', exerciseName: from } } : {}),
          };
        }),
      );
      return {
        sessionId: w.sessionId,
        memberId: w.memberId,
        workoutName: w.workoutName ?? null,
        performedAt: w.performedAt,
        summary: {
          durationMinutes: w.durationMinutes,
          setCount: w.setCount,
          volumeKg: w.volumeKg,
          recordCount: recordCount({ exercises }),
          musclesPrimary: w.musclesPrimary,
          musclesSecondary: w.musclesSecondary,
          exercises: exercises.filter((e) => doneSets(e) > 0),
        },
        changes: changes
          ? {
              swaps: changes.swaps,
              added: changes.added ?? [],
              setCounts: (changes.setCounts ?? []).map((x) => ({ name: x.exerciseName, count: x.setCount })),
              rests: changes.rests.map((r) => ({ name: r.exerciseName, seconds: r.restSeconds })),
              supersets: changes.supersets,
              supersetsUndone: changes.supersetsUndone ?? [],
              reordered: changes.reordered ?? false,
              other: changes.other,
              loadsDiffer: changes.loadsDiffer,
            }
          : null,
        canSaveAsWorkout: w.canSaveAsWorkout ?? false,
        ...(w.note ? { note: w.note } : {}),
      };
    },
    async takeToWorkout(sessionId, take) {
      try {
        await send('UpdateWorkoutFromSession', { sessionId, ...take });
        return 'updated';
      } catch (e) {
        if (isWorkoutChanged(e)) return 'changed';
        throw e;
      }
    },
    exerciseHistory: history,
    async exerciseChoices(memberId, exerciseId, text, call): Promise<ReadonlyArray<ExerciseChoice>> {
      const choice = (e: { exerciseId: string; name: string; logType: LogType; timerMode?: TimerMode; equipment: Equipment; primaryMuscles: ReadonlyArray<Muscle>; secondaryMuscles?: ReadonlyArray<Muscle> }): ExerciseChoice => ({
        exercise: { exerciseId: e.exerciseId, exerciseName: e.name, logType: e.logType, ...(e.timerMode ? { timerMode: e.timerMode } : {}), equipment: e.equipment, primaryMuscles: [...e.primaryMuscles], secondaryMuscles: [...(e.secondaryMuscles ?? [])] },
      });
      // Typed text: the whole downloaded catalog ranked in the app (ADR-0076), in the app's language, without a cut. The
      // exercise being swapped comes too: the use case marks the ones of the session.
      if (text.trim() && library) {
        const items = await library.searchExercises({ memberId, text }, call);
        return items.map(choice);
      }
      // No text: the swap suggestions (same muscles first, RN-SAU-TREINO-014) come from the service.
      const { items } = await get<{ items: WireSummary[] }>('SearchExercises', { memberId, locale: uiLocale(), limit: '30', ...(text ? { text } : {}), ...(exerciseId && !text ? { similarTo: exerciseId } : {}) }, call);
      return items.filter((e) => text.trim() || e.exerciseId !== exerciseId).map(choice);
    },
  };
}
