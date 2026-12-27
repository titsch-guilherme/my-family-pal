// The workout in progress from the health service, for the panel of the workout mode (ADR-0065): the same queries and
// commands of the workout screen, with the token of the person. Nothing here goes through the assistant.

import type { CommandAccepted } from '@mfp/contracts';
import { healthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { uiLocale } from '@mfp/web-navigation';
import { command, query, readYourWritesOf, versionsParam, type HttpClient } from '@mfp/web-networking';
import type { LogType, Rest, Workout, WorkoutExercise, WorkoutSet, WorkoutSummary } from '../../domain/workout.ts';
import type { WorkoutGateway } from '../../domain/workout-gateway.ts';

interface WireExercise {
  readonly exerciseId: string;
  readonly exerciseName?: string;
  readonly sets: ReadonlyArray<Omit<WorkoutSet, 'completedAt'> & { readonly setIndex: number; readonly completedAt?: string | null }>;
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
  readonly startedAt: string;
  readonly lastActivityAt: string;
  readonly exercises: readonly WireExercise[];
  readonly note?: string;
  readonly stale: boolean;
  readonly revision: number;
  readonly pausedSeconds?: number;
  readonly pausedAt?: string | null;
}
interface WireDetail {
  readonly name: string;
  readonly equipment: string;
  readonly logType: LogType;
}
interface Family {
  readonly familyId: string;
  readonly memberId: string;
}
interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly status: string;
  readonly isGuardianOf?: boolean;
}
type Call = { readonly signal?: AbortSignal } | undefined;

const DEFAULT_REST_SECONDS = 90;
/**
 * Where the workout screen keeps, for each session, the exercise shown and the rest running (`http-session-gateway.ts` of the
 * workouts module). The panel reads and writes the same record, and leaves what else is in it alone: no set, load or note.
 */
const DEVICE_KEY = 'mfp.workouts.session.';
interface DeviceRecord {
  readonly current?: number;
  readonly rest?: { readonly endsAt: number; readonly totalSeconds: number; readonly paused?: { readonly leftMs: number } } | null;
}

function readDevice(sessionId: string): DeviceRecord {
  try {
    return (JSON.parse(globalThis.localStorage?.getItem(DEVICE_KEY + sessionId) ?? 'null') as DeviceRecord | null) ?? {};
  } catch {
    return {};
  }
}
function writeDevice(sessionId: string, record: object | null): void {
  try {
    if (record) globalThis.localStorage?.setItem(DEVICE_KEY + sessionId, JSON.stringify(record));
    else globalThis.localStorage?.removeItem(DEVICE_KEY + sessionId);
  } catch {
    // Without storage, only the exercise shown and the rest are lost when the page closes.
  }
}

const restOf = (rest: DeviceRecord['rest']): Rest | null =>
  rest ? { endsAt: rest.endsAt, totalSeconds: rest.totalSeconds, ...(rest.paused ? { pausedLeftMs: rest.paused.leftMs } : {}) } : null;

const wireExercises = ({ exercises }: Workout) =>
  exercises.map(({ exerciseId, name, sets, restSeconds, supersetGroup, note, skipped, replacesExerciseId, replaced }) => ({
    exerciseId,
    exerciseName: name,
    sets: sets.map((set, setIndex) => ({ setIndex, ...set })),
    restSeconds,
    supersetGroup,
    ...(note ? { note } : {}),
    ...(skipped ? { skipped } : {}),
    // The swap was made on the workout screen: without it, the service would take the exercise that left as one of the workout.
    ...(replacesExerciseId === undefined ? {} : { replacesExerciseId }),
    ...(replaced ? { replaced } : {}),
  }));

export function createHttpWorkoutGateway(client: HttpClient): WorkoutGateway {
  // Every call to the health service says the time zone of the device (DEC-120) and the language of the app, in which the
  // service names the exercises: the browser would send its own (DIV-2086).
  const http: HttpClient = {
    request: (request) => client.request({ ...request, headers: { ...request.headers, 'X-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone, 'Accept-Language': uiLocale() } }),
  };
  const written = readYourWritesOf(client);
  const names = new Map<string, Promise<WireDetail | undefined>>();

  let family: Promise<Family> | undefined;
  const familyOf = (): Promise<Family> => {
    family ??= query<{ readonly family: Family | null }>(client, { service: 'family', name: 'GetMyContext', params: {} })
      .then((context) => {
        if (!context.family) throw new Error('no_family');
        return context.family;
      })
      .catch((error: unknown) => {
        family = undefined;
        throw error;
      });
    return family;
  };

  /** Waits for what this page wrote, here or on the workout screen (ADR-0078). */
  const read = async <T>(name: string, params: Readonly<Record<string, string>>, call?: Call): Promise<T> => {
    const { familyId } = await familyOf();
    const { kinds } = healthReadScope(name);
    return written.readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
      (pending) => query<T>(http, { service: 'health', name, params: { familyId, ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) }, ...call }),
      call?.signal,
    );
  };
  const send = async <T>(name: string, body: object): Promise<T | undefined> => {
    const { familyId } = await familyOf();
    const accepted = await command<T>(http, { service: 'health', name, body: { familyId, ...body } });
    written.record(accepted.versions);
    return (accepted as CommandAccepted<T> & { readonly result?: T }).result;
  };

  const detailOf = (exerciseId: string): Promise<WireDetail | undefined> => {
    // The language may change with the page open.
    const locale = uiLocale();
    const key = `${locale}|${exerciseId}`;
    const known = names.get(key);
    if (known) return known;
    const detail = read<WireDetail>('GetExercise', { exerciseId, locale }).catch(() => {
      names.delete(key);
      return undefined;
    });
    names.set(key, detail);
    return detail;
  };

  const sessionOf = async (memberId: string, call: Call): Promise<WireSession | null> =>
    (await read<{ readonly session: WireSession | null }>('GetActiveWorkoutSession', { memberId }, call)).session;

  /** The dependents the person is responsible for. The panel of their own workout does not depend on this list. */
  const dependents = async (familyId: string, call: Call): Promise<readonly Member[]> => {
    const { items } = await query<{ readonly items: readonly Member[] }>(client, { service: 'family', name: 'ListFamilyMembers', params: { familyId, limit: '100' }, ...call });
    return items.filter(({ kind, status, isGuardianOf }) => kind === 'dependent' && status === 'active' && isGuardianOf === true);
  };

  const exerciseOf = async (wire: WireExercise): Promise<WorkoutExercise> => {
    const detail = await detailOf(wire.exerciseId);
    return {
      exerciseId: wire.exerciseId,
      name: wire.exerciseName ?? detail?.name ?? wire.exerciseId,
      logType: detail?.logType ?? 'weight_reps',
      dumbbell: detail?.equipment.startsWith('dumbbell') ?? false,
      sets: [...wire.sets].sort((one, other) => one.setIndex - other.setIndex).map(({ setIndex: _, completedAt, ...set }) => ({ ...set, ...(completedAt ? { completedAt } : {}) })),
      restSeconds: wire.restSeconds ?? DEFAULT_REST_SECONDS,
      supersetGroup: wire.supersetGroup ?? null,
      skipped: wire.skipped ?? false,
      ...(wire.note ? { note: wire.note } : {}),
      ...(wire.replacesExerciseId === undefined ? {} : { replacesExerciseId: wire.replacesExerciseId }),
      ...(wire.replaced ? { replaced: true } : {}),
    };
  };

  return {
    async active(call) {
      const me = await familyOf();
      let unread: unknown;
      const [mine, theirs] = await Promise.all([
        sessionOf(me.memberId, call),
        dependents(me.familyId, call)
          .then((members) => Promise.all(members.map(async (target) => ({ target, session: await sessionOf(target.memberId, call) }))))
          .catch((error: unknown) => {
            unread = error;
            return [];
          }),
      ]);
      const [found] = [{ target: undefined, session: mine }, ...theirs]
        .flatMap(({ target, session }) => (session ? [{ target, session }] : []))
        .sort((one, other) => Date.parse(other.session.lastActivityAt) - Date.parse(one.session.lastActivityAt));
      // Not "no workout": the one of a dependent may be there, and its panel must not close.
      if (!found && unread) throw unread;
      if (!found) return null;
      const { session, target } = found;
      const exercises = await Promise.all(session.exercises.map(exerciseOf));
      const device = readDevice(session.sessionId);
      const firstLeft = exercises.findIndex(({ skipped, sets }) => !skipped && sets.some(({ completedAt }) => !completedAt));
      const known = device.current !== undefined && device.current >= 0 && device.current < exercises.length;
      return {
        sessionId: session.sessionId,
        memberId: session.memberId,
        ...(target ? { target: { memberId: target.memberId, displayName: target.displayName } } : {}),
        recordedBy: me.memberId,
        workoutId: session.workoutId,
        name: session.workoutName ?? null,
        startedAt: session.startedAt,
        lastActivityAt: session.lastActivityAt,
        pausedSeconds: session.pausedSeconds ?? 0,
        pausedAt: session.pausedAt ?? null,
        ...(session.note ? { note: session.note } : {}),
        stale: session.stale,
        revision: session.revision,
        exercises,
        current: known ? (device.current ?? 0) : firstLeft < 0 ? Math.max(0, exercises.length - 1) : firstLeft,
        rest: restOf(device.rest),
      } satisfies Workout;
    },

    async start(workoutId, memberId) {
      const me = await familyOf();
      await send('StartWorkoutSession', { memberId: memberId ?? me.memberId, sessionId: globalThis.crypto.randomUUID(), workoutId, startedAt: new Date().toISOString() });
    },

    async logSet(workout, exercise, set) {
      const values = workout.exercises[exercise]?.sets[set];
      const result = await send<{ readonly revision: number }>('LogWorkoutSet', { sessionId: workout.sessionId, exerciseIndex: exercise, setIndex: set, ...values });
      return { ...workout, revision: result?.revision ?? workout.revision + 1 };
    },

    async save(workout) {
      // Refused when the session changed elsewhere (`stale-draft`): never sent again over what is there.
      const revision = workout.revision + 1;
      await send('UpdateWorkoutSessionDraft', {
        sessionId: workout.sessionId,
        revision,
        exercises: wireExercises(workout),
        ...(workout.note ? { note: workout.note } : {}),
        pausedSeconds: workout.pausedSeconds,
        pausedAt: workout.pausedAt,
      });
      return { ...workout, revision };
    },

    remember({ sessionId, revision, current, rest }) {
      const record = { ...readDevice(sessionId), revision, current };
      const kept = rest && { endsAt: rest.endsAt, totalSeconds: rest.totalSeconds, ...(rest.pausedLeftMs === undefined ? {} : { paused: { leftMs: rest.pausedLeftMs, by: 'rest' } }) };
      writeDevice(sessionId, { ...record, rest: kept });
    },

    async finish(workout, finishedAt): Promise<WorkoutSummary> {
      const body = {
        memberId: workout.memberId,
        sessionId: workout.sessionId,
        workoutId: workout.workoutId,
        startedAt: workout.startedAt,
        finishedAt,
        pausedSeconds: workout.pausedAt ? Math.round(workout.pausedSeconds + Math.max(0, Date.parse(finishedAt) - Date.parse(workout.pausedAt)) / 1000) : workout.pausedSeconds,
        exercises: wireExercises(workout),
        ...(workout.note ? { note: workout.note } : {}),
        // Taking today's changes to the workout is chosen on its summary, never here (RN-IA-TREINO-012).
        updateWorkout: false,
        useTodayLoadsAsTargets: false,
        recordedBy: workout.recordedBy,
      };
      const result = await send<{ readonly durationMinutes: number; readonly setCount: number; readonly volumeKg: number; readonly records: WorkoutSummary['records'] }>('FinishWorkoutSession', body);
      if (!result) throw new Error('no_summary');
      writeDevice(workout.sessionId, null);
      return {
        sessionId: workout.sessionId,
        name: workout.name,
        ...(workout.target ? { target: workout.target } : {}),
        exerciseCount: workout.exercises.filter(({ sets }) => sets.some(({ completedAt }) => completedAt)).length,
        durationMinutes: result.durationMinutes,
        setCount: result.setCount,
        volumeKg: result.volumeKg,
        records: result.records.map(({ exerciseName, kind, value }) => ({ exerciseName, kind, value })),
      };
    },

    async discard({ sessionId }) {
      await send('DiscardWorkoutSession', { sessionId });
      writeDevice(sessionId, null);
    },
  };
}
