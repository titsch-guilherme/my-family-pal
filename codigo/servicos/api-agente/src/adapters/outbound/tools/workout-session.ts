import { randomUUID } from 'node:crypto';
import { localDate } from '../../../domain/local-date.ts';
import type { MessagePart } from '../../../domain/conversation.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ActionStep, ConfirmationSummary, PendingCommand } from '../../../domain/pending-action.ts';
import { MAX_LOAD_KG, STALE_WORKOUT, loadLimit, type WorkoutContext } from '../../../domain/workout.ts';
import type { AssistantTool, PreparedChange, ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { dateLabel, joined, loadLabel, numberLabel, textOf, type Reader, type TextKey } from './labels.ts';
import { isRefusal, outcomeOf, reading, targetOf, type Read } from './reads.ts';
import type { ServiceClient } from './service-client.ts';

type Args = Readonly<Record<string, unknown>>;
type Target = NonNullable<ConfirmationSummary['target']>;

interface SetValues {
  readonly reps?: number;
  readonly loadKg?: number;
  readonly durationSeconds?: number;
  readonly distanceMeters?: number;
}

/** With the values suggested for it until it is done. */
interface SessionSet extends SetValues {
  readonly setIndex: number;
  readonly completedAt?: string;
}

interface SessionExercise {
  readonly exerciseId: string;
  /** Only of one of the family: the others are in the library. */
  readonly exerciseName?: string;
  readonly sets: readonly SessionSet[];
  readonly skipped?: boolean;
}

/** The session in progress, as the health service has it (QRY-GetActiveWorkoutSession). */
interface Session {
  readonly sessionId: string;
  readonly workoutId: string | null;
  readonly workoutName: string | null;
  readonly startedAt: string;
  readonly revision: number;
  readonly exercises: readonly SessionExercise[];
  readonly note?: string;
  readonly stale: boolean;
}

/** Where the session lives (ADR-0065): in the service, on the web, or only on the phone, which applies what is proposed. */
type Found = { readonly memberId: string } & (
  | { readonly at: 'service'; readonly session: Session; readonly panel?: WorkoutContext }
  | { readonly at: 'device'; readonly panel: WorkoutContext }
  | { readonly at: 'nowhere'; readonly panel?: WorkoutContext }
);

const rejected = (reason: string): ToolOutcome => ({ state: 'rejected', reason });

const STALE: ToolOutcome = { state: 'rejected', reason: 'The workout changed before this answer, so nothing was done. The app already says it: do not try again.', notices: [STALE_WORKOUT] };
const NO_WORKOUT = rejected('There is no workout in progress, so nothing was logged or changed. Ask whether the person wants to start one.');
const ALONE = rejected('This is done alone, not in a list of changes.');

const countOf = (count: number, one: TextKey, many: TextKey, locale: Locale): string => textOf(count === 1 ? one : many, locale, { count: String(count) });
const setsLabel = (count: number, locale: Locale): string => countOf(count, 'health.countSetsOne', 'health.countSets', locale);
const exercisesLabel = (count: number, locale: Locale): string => countOf(count, 'workouts.countExercisesOne', 'workouts.countExercises', locale);

const valuesLabel = ({ reps, loadKg, durationSeconds, distanceMeters }: SetValues, reader: Reader): string => {
  const { locale } = reader;
  if (reps !== undefined) return loadKg === undefined ? `${reps} ${textOf('assistant.workout.repsUnit', locale)}` : `${loadLabel(loadKg, reader)} × ${reps}`;
  return joined(distanceMeters === undefined ? undefined : `${numberLabel(distanceMeters, locale)} m`, durationSeconds === undefined ? undefined : textOf('session.seconds', locale, { seconds: String(durationSeconds) }));
};

const isDone = (set: SessionSet): boolean => set.completedAt !== undefined;
const doneIn = ({ sets }: SessionExercise): number => sets.filter(isDone).length;
const leftIn = ({ sets, skipped }: SessionExercise): number => (skipped ? 0 : sets.filter((set) => !isDone(set)).length);
const countSets = (exercises: readonly SessionExercise[], countIn: (exercise: SessionExercise) => number) => ({
  sets: exercises.reduce((sum, each) => sum + countIn(each), 0),
  exercises: exercises.filter((each) => countIn(each) > 0).length,
});
const countLabel = ({ sets, exercises }: { readonly sets: number; readonly exercises: number }, locale: Locale): string => joined(setsLabel(sets, locale), exercisesLabel(exercises, locale));

const nameOf = ({ workoutName }: Pick<Session, 'workoutName'>, locale: Locale): string => workoutName ?? textOf('workouts.freeWorkout', locale);

const activeSession = async (read: Read, memberId: string): Promise<Session | null> => (await read<{ session: Session | null }>('health', 'GetActiveWorkoutSession', { memberId })).session;

/** Without a name, the workout is the one on the screen, or of the person of the chat. */
const findWorkout = async (read: Read, { member, workout, caller }: ToolContext, args: Args): Promise<Found> => {
  const ownerOnScreen = workout ? (workout.target?.memberId ?? member.memberId) : undefined;
  const memberId = String(args.memberId ?? ownerOnScreen ?? member.memberId);
  const session = await activeSession(read, memberId);
  const panel = memberId === ownerOnScreen ? workout : undefined;
  // Only a phone has a workout that the service does not. On the web, the one of the panel is over, or it is another one now.
  if (panel && caller.platform !== 'web' && session?.sessionId !== panel.sessionId) return { at: 'device', memberId, panel };
  return session ? { at: 'service', memberId, session, ...(panel ? { panel } : {}) } : { at: 'nowhere', memberId, ...(panel ? { panel } : {}) };
};

/** Revision of the session after the set logged by a request. The context is one for each request. */
const ownRevision = new WeakMap<ToolContext, number>();

/** By someone else: "fiz 10, terminei" logs the set and then finishes, and the set it logged is no reason to stop. */
const hasChanged = ({ panel, session }: Extract<Found, { at: 'service' }>, context: ToolContext): boolean =>
  panel !== undefined && (panel.sessionId !== session.sessionId || (ownRevision.get(context) ?? panel.revision) !== session.revision);

/** With a panel on the screen, the person was talking about a workout that is over. */
const noWorkout = ({ panel }: Extract<Found, { at: 'nowhere' }>): ToolOutcome => (panel ? STALE : NO_WORKOUT);

interface Exercise {
  readonly name: string;
  readonly logType?: string;
}

/** By the library, in the language of the person. One of the family may be gone: the session keeps its name. */
const exerciseOf = async (read: Read, { exerciseId, exerciseName }: SessionExercise, locale: Locale): Promise<Exercise> => {
  const found = read<Exercise>('health', 'GetExercise', { exerciseId, locale });
  return exerciseName ? { ...(await found.catch(() => undefined)), name: exerciseName } : found;
};

type Change = PreparedChange | ToolOutcome;
type Build = (read: Read, context: ToolContext, args: Args, services: ServiceClient) => Promise<Change>;

const building =
  (services: ServiceClient, build: Build) =>
  async (context: ToolContext, args: Args): Promise<Change> => {
    const built = await reading(services, context, async (read) => ({ change: await build(read, context, args, services) }));
    return isRefusal(built) ? outcomeOf(built) : built.change;
  };

/** Never makes anything: for the tools that are only made with a touch, or that a list cannot have. */
const proposing =
  (services: ServiceClient, build: (...args: Parameters<Build>) => Promise<ToolOutcome>) =>
  async (context: ToolContext, args: Args): Promise<ToolOutcome> => {
    const built = await reading(services, context, async (read) => ({ outcome: await build(read, context, args, services) }));
    return isRefusal(built) ? outcomeOf(built) : built.outcome;
  };

/* ---------------------------------------------------------------------------------------------------------- start */

interface NextInPlan {
  readonly next: { readonly workoutId: string } | null;
}

const workoutToStart = async (read: Read, memberId: string, { workoutId, free }: Args): Promise<{ readonly id: string | null } | undefined> => {
  if (free) return { id: null };
  const id = (workoutId as string | undefined) ?? (await read<NextInPlan>('health', 'GetWorkoutPlan', { memberId })).next?.workoutId;
  return id === undefined ? undefined : { id };
};

/** The phone was already asked to start one in this request. The context is one for each request. */
const startingOnDevice = new WeakSet<ToolContext>();

const STARTING = rejected('The app is starting the workout on the phone, so nothing else can be done on it in this answer. Ask the person to say it again once the panel is open.');

/** The session lives on the phone (ADR-0065): the app makes it there, with this id, and the next request brings it. */
const startOnDevice = (context: ToolContext, workoutId: string | null, name: string, target: Target | undefined, first: { readonly name: string; readonly sets: number } | undefined): Change => {
  const title = textOf('session.startWorkout', context.locale);
  return {
    line: `${title}: ${name}`,
    ...(target ? { target } : {}),
    make: () => {
      // Two asked for together were both prepared before the first one was made.
      if (startingOnDevice.has(context)) return Promise.resolve(STARTING);
      startingOnDevice.add(context);
      return Promise.resolve({
        state: 'done',
        card: { type: 'session_action', sessionId: randomUUID(), sessionRevision: 0, action: 'start', workoutId, ...(target ? { target } : {}), titleKey: 'session.startWorkout', meta: name.slice(0, 120), state: 'proposed' },
        data: { workout: name, ...(target ? { of: target.displayName } : {}), ...(first ? { first } : {}), started: 'The app was asked to start it on the phone, and shows whether it did. Do not say that it has started.' },
      });
    },
  };
};

const start: Build = async (read, context, args, services) => {
  const { locale, caller, conversationId, member } = context;
  if (startingOnDevice.has(context)) return STARTING;
  const found = await findWorkout(read, context, args);
  const { memberId } = found;
  if (found.at !== 'nowhere') {
    const name = found.at === 'service' ? nameOf(found.session, locale) : found.panel.workoutName;
    return rejected(`A workout is already in progress: ${JSON.stringify(name)}. Only one at a time: it can go on, be finished or be discarded.`);
  }
  const chosen = await workoutToStart(read, memberId, args);
  if (!chosen) return rejected('There is no active plan, so nothing was started. Ask which workout, naming at most 4 of list_workouts, or a free one.');
  const [whose, workout] = await Promise.all([
    targetOf(read, context, memberId),
    chosen.id === null ? { name: textOf('workouts.freeWorkout', locale), exercises: [] } : read<Pick<Session, 'exercises'> & { readonly name: string }>('health', 'GetWorkout', { workoutId: chosen.id }),
  ]);
  if (isRefusal(whose)) return outcomeOf(whose);
  if (caller.platform !== 'web') {
    // Without the load: the app suggests it, by the workout done before.
    const [first] = workout.exercises;
    const named = first && (await exerciseOf(read, first, locale).catch(() => undefined));
    return startOnDevice(context, chosen.id, workout.name, whose.target, first && named ? { name: named.name, sets: first.sets.length } : undefined);
  }
  const body = { familyId: member.familyId, memberId, sessionId: randomUUID(), workoutId: chosen.id };
  return {
    line: `${textOf('session.startWorkout', locale)}: ${workout.name}`,
    ...whose,
    make: async (idempotencyKey) => {
      const outcome = outcomeOf(await services.send(caller, 'health', 'StartWorkoutSession', { body, conversationId, idempotencyKey }));
      if (outcome.state !== 'ok') return outcome;
      const { exercises } = (outcome.result as { readonly result: Pick<Session, 'exercises'> }).result;
      const [first] = exercises;
      // It already started: without the name of the first exercise, the answer only says less.
      const named = first && (await reading(services, context, (again) => exerciseOf(again, first, locale)));
      const { setIndex: _index, ...suggested } = first?.sets[0] ?? { setIndex: 0 };
      return {
        state: 'done',
        data: { workout: workout.name, ...(whose.target ? { of: whose.target.displayName } : {}), exercises: exercises.length, ...(named && !isRefusal(named) ? { first: { name: named.name, sets: first.sets.length, ...told(suggested, context) } } : {}) },
      };
    },
  };
};

/* ------------------------------------------------------------------------------------------------------- log a set */

/** One request never logs two sets (RN-IA-TREINO-007). The context is one for each request. */
const alreadyLogged = new WeakSet<ToolContext>();

const MISSING = rejected('Neither the person nor the panel says how many repetitions, or for how long. Nothing was logged: ask only that.');

const MISSING_LOAD = rejected('Neither the person nor the panel says the load. Nothing was logged: ask only that. If they say that there was none, log it with loadKg 0.');

const allDone = (sets: number): ToolOutcome => rejected(`Every set of this exercise is done, and nothing was logged. Ask whether it is one more (setIndex ${sets}), or of another exercise.`);

const doneBefore = (set: number): ToolOutcome => rejected(`Set ${set} of this exercise is already done, and the person did not say to change it. Nothing was logged: ask whether to correct it, or which set it was.`);

/** "Feito" says no value, and a load that nobody gave would be missing from what is logged. An exercise of repetitions alone has none (DEC-2952). */
const lacksLoad = (args: Args, { reps, loadKg }: SetValues, logType: string | undefined): boolean => args.reps === undefined && args.loadKg === undefined && reps !== undefined && loadKg === undefined && logType !== 'reps';

const said = (args: Args): SetValues => {
  const { reps, loadKg, durationSeconds, distanceMeters } = args as SetValues;
  return { ...(reps === undefined ? {} : { reps }), ...(loadKg === undefined ? {} : { loadKg }), ...(durationSeconds === undefined ? {} : { durationSeconds }), ...(distanceMeters === undefined ? {} : { distanceMeters }) };
};

const suggestedBy = ({ suggestedReps, suggestedWeightKg }: WorkoutContext): SetValues => ({
  ...(suggestedReps ? { reps: suggestedReps } : {}),
  ...(suggestedWeightKg === undefined ? {} : { loadKg: suggestedWeightKg }),
});

/** Only the values the exercise is logged by (RN-SAU-EXECUCAO-003). */
const valuesOf = ({ reps, loadKg, durationSeconds, distanceMeters }: SetValues, logType: string | undefined): SetValues | undefined => {
  const timed = logType === 'duration' || logType === 'distance_duration' || (logType === undefined && reps === undefined);
  if (timed) {
    const distance = logType === 'duration' || distanceMeters === undefined ? {} : { distanceMeters };
    if (durationSeconds === undefined && !('distanceMeters' in distance)) return undefined;
    return { ...(durationSeconds === undefined ? {} : { durationSeconds }), ...distance };
  }
  return reps === undefined ? undefined : { reps, ...(loadKg === undefined || logType === 'reps' ? {} : { loadKg }) };
};

/** For the model to say it as it is, in the unit of the person. */
const told = ({ loadKg, ...counted }: SetValues, reader: Reader) => ({ ...counted, ...(loadKg === undefined ? {} : { load: loadLabel(loadKg, reader) }) });

/** What the model says about the set: which values the person did not say. */
const usedValues = (values: SetValues, args: Args, reader: Reader) => {
  const fromPanel = Object.keys(values).flatMap((name) => (args[name] === undefined ? [name === 'loadKg' ? 'load' : name] : []));
  return { ...told(values, reader), ...(fromPanel.length > 0 ? { takenFromPanel: fromPanel } : {}) };
};

const sessionAction = (panel: WorkoutContext, action: 'log_set' | 'finish' | 'discard', titleKey: TextKey | 'assistant.workout.discard', more: object = {}): MessagePart => ({
  type: 'session_action',
  sessionId: panel.sessionId,
  sessionRevision: panel.revision,
  action,
  titleKey,
  state: 'proposed',
  ...more,
});

const logOnDevice = async (read: Read, panel: WorkoutContext, args: Args, context: ToolContext): Promise<Change> => {
  const { locale } = context;
  const setIndex = Number(args.setIndex ?? panel.setIndex);
  if (args.exerciseIndex !== undefined && args.exerciseIndex !== panel.exerciseIndex) return rejected('Only the exercise on the panel can be logged here. The person goes to the other one on the panel first.');
  if (args.distanceMeters !== undefined) return rejected('A distance is logged on the workout screen.');
  if (setIndex > panel.setCount) return rejected(`This exercise has ${panel.setCount} sets.`);
  const values = valuesOf({ ...suggestedBy(panel), ...said(args) }, args.durationSeconds === undefined ? undefined : 'duration');
  // With every set of the exercise done, the panel stays on the last one, and logging it again would replace what was done. An
  // app that does not say so leaves a doubt: a set to do comes with its repetitions, unless it is by time or they were cleared.
  const seemsDone = panel.setIndex === panel.setCount - 1 && panel.suggestedReps === undefined && values?.reps !== undefined;
  const isAllDone = panel.remainingSets === 0 || (panel.setDone ?? seemsDone);
  if (isAllDone && (args.setIndex === undefined || (setIndex === panel.setIndex && context.isOfSetDone === false))) return allDone(panel.setCount);
  // The panel is on the first set to do: every one before it is done.
  if (setIndex < panel.setIndex && context.isOfSetDone === false) return doneBefore(setIndex + 1);
  if (!values) return MISSING;
  if (lacksLoad(args, values, undefined)) {
    // The phone does not say how the exercise is logged, and the library does. Without an answer, the person is asked.
    const exercise = panel.exerciseId && (await read<Exercise>('health', 'GetExercise', { exerciseId: panel.exerciseId, locale }).catch(() => undefined));
    if (!exercise || lacksLoad(args, values, exercise.logType)) return MISSING_LOAD;
  }
  const { loadKg, ...counted } = values;
  const n = String(setIndex + 1);
  const meta = joined(panel.exerciseName, valuesLabel(values, context));
  const title = textOf('assistant.workout.setLogged', locale, { n });
  return {
    line: `${title}: ${meta}`,
    record: `${title}: ${panel.exerciseName}`,
    ...(panel.target ? { target: panel.target } : {}),
    make: () =>
      Promise.resolve({
        state: 'done',
        card: sessionAction(panel, 'log_set', 'assistant.workout.setLogged', { titleParams: { n }, meta: meta.slice(0, 120), set: { exerciseIndex: panel.exerciseIndex, setIndex, ...(loadKg === undefined ? {} : { weightKg: loadKg }), ...counted } }),
        data: { exercise: panel.exerciseName, set: setIndex + 1, ...usedValues(values, args, context) },
      }),
  };
};

const setToLog = ({ sets }: SessionExercise, args: Args, current: number | undefined): number | undefined => {
  if (args.setIndex !== undefined) return Number(args.setIndex);
  const open = sets.filter((set) => !isDone(set)).map(({ setIndex }) => setIndex);
  return current !== undefined && open.includes(current) ? current : open[0];
};

const logSet: Build = async (read, context, args, services) => {
  const { locale, caller, conversationId, member } = context;
  if (alreadyLogged.has(context)) return rejected('Only one set for each request. Say which one was logged, and ask the person to say the next one after doing it.');
  if (startingOnDevice.has(context)) return STARTING;
  alreadyLogged.add(context);
  const found = await findWorkout(read, context, args);
  if (found.at === 'nowhere') return noWorkout(found);
  if (found.at === 'service' && hasChanged(found, context)) return STALE;
  if (Number(args.loadKg ?? 0) > MAX_LOAD_KG) return { state: 'rejected', reason: 'The load is above the limit, and nothing was logged. The app already says it.', notices: [loadLimit(loadLabel(MAX_LOAD_KG, context))] };
  if (found.at === 'device') return logOnDevice(read, found.panel, args, context);

  const { session, panel, memberId } = found;
  if (session.stale) return rejected('This workout has had no activity for more than 6 hours, and nothing was logged. The person chooses: finish it with what was logged, or discard it.');
  const { exercises } = session;
  const exerciseIndex = Number(args.exerciseIndex ?? panel?.exerciseIndex ?? exercises.findIndex((each) => leftIn(each) > 0));
  const exercise = exercises[exerciseIndex];
  if (!exercise) return rejected('No exercise with sets left was found. Nothing was logged.');
  const current = exerciseIndex === panel?.exerciseIndex ? panel.setIndex : undefined;
  const setIndex = setToLog(exercise, args, current);
  if (setIndex === undefined) return allDone(exercise.sets.length);
  if (setIndex > exercise.sets.length) return rejected(`This exercise has ${exercise.sets.length} sets. Nothing was logged.`);

  const [whose, { name, logType }] = await Promise.all([targetOf(read, context, memberId), exerciseOf(read, exercise, locale)]);
  if (isRefusal(whose)) return outcomeOf(whose);
  const before = exercise.sets.find((set) => set.setIndex === setIndex);
  const isCorrection = before !== undefined && isDone(before);
  if (isCorrection && context.isOfSetDone === false) return leftIn(exercise) === 0 ? allDone(exercise.sets.length) : doneBefore(setIndex + 1);
  // As on the panel: the set has its values, or the load of the one done before it.
  const { loadKg: lastLoad } = exercise.sets.findLast((set) => set.setIndex < setIndex && isDone(set) && set.loadKg !== undefined) ?? {};
  const suggested = { ...(lastLoad === undefined ? {} : { loadKg: lastLoad }), ...said({ ...(before ?? exercise.sets.at(-1)) }), ...(panel && setIndex === current ? suggestedBy(panel) : {}) };
  const values = valuesOf({ ...suggested, ...said(args) }, logType);
  if (!values) return MISSING;
  if (lacksLoad(args, values, logType)) return MISSING_LOAD;

  const title = textOf('assistant.workout.setLogged', locale, { n: String(setIndex + 1) });
  const meta = joined(name, valuesLabel(values, context));
  const left = countSets(exercises.map((each, index) => (index === exerciseIndex ? { ...each, skipped: false } : each)), leftIn).sets - (before && !isCorrection ? 1 : 0);
  const undo: PendingCommand = { service: 'health', name: 'UndoWorkoutSet', body: { memberId, sessionId: session.sessionId, exerciseId: exercise.exerciseId, exerciseIndex, setIndex, added: before === undefined } };
  return {
    line: `${title}: ${meta}`,
    record: `${title}: ${name}`,
    ...whose,
    make: async (idempotencyKey) => {
      const answer = await services.send(caller, 'health', 'LogWorkoutSet', { body: { familyId: member.familyId, sessionId: session.sessionId, exerciseIndex, setIndex, ...values }, conversationId, idempotencyKey });
      // Finished or discarded on the screen meanwhile.
      if (answer.state === 'refused' && (answer.status === 404 || answer.status === 409)) return STALE;
      const outcome = outcomeOf(answer);
      if (outcome.state !== 'ok') return outcome;
      ownRevision.set(context, (outcome.result as { readonly result: Pick<Session, 'revision'> }).result.revision);
      return {
        state: 'done',
        card: { type: 'result_card', domain: 'health', title, meta, ...whose },
        data: { exercise: name, set: setIndex + 1, ...usedValues(values, args, context), setsLeftInWorkout: left },
        // What a correction replaced is a value of health, which the record of actions never holds.
        ...(isCorrection ? {} : { undo }),
      };
    },
  };
};

/* ------------------------------------------------------------------------------------------------ finish, discard */

interface Summary {
  readonly durationMinutes: number;
  readonly volumeKg: number;
  readonly setCount: number;
  readonly records: ReadonlyArray<{ readonly exerciseId: string; readonly exerciseName: string; readonly kind: string; readonly value: number; readonly unit: string }>;
}

const RECORDS: Readonly<Record<string, TextKey>> = {
  max_load: 'exercises.metricHeaviest',
  max_estimated_1rm: 'exercises.metric1rm',
  max_reps: 'exercises.recordMostReps',
  max_session_volume: 'exercises.recordVolume',
};

/** Limit of the contract for the lines of a card. */
const MAX_ROWS = 14;

type Sending = Pick<ToolContext, 'caller' | 'member' | 'conversationId' | 'now'> & { readonly idempotencyKey: string };

/** RN-IA-TREINO-013: only what the service answered. */
const summaryCard = async (read: Read, saved: Summary, { sessionId, title, subtitle, target }: { readonly sessionId: string; readonly title: string; readonly subtitle?: string; readonly target?: Target }, reader: Reader): Promise<MessagePart> => {
  const { locale } = reader;
  const records = saved.records.slice(0, MAX_ROWS);
  const names = await Promise.all(records.map(({ exerciseId, exerciseName }) => exerciseOf(read, { exerciseId, sets: [] }, locale).then(({ name }) => name, () => exerciseName)));
  return {
    type: 'view_card',
    kind: 'workout_summary',
    title,
    ...(subtitle ? { subtitle } : {}),
    ...(target ? { target } : {}),
    syncState: 'synced',
    stats: [
      { labelKey: 'assistant.view.stat.duration', value: textOf('health.durationMinutes', locale, { minutes: String(saved.durationMinutes) }) },
      { labelKey: 'assistant.view.stat.volume', value: loadLabel(saved.volumeKg, reader) },
      { labelKey: 'assistant.view.stat.sets', value: numberLabel(saved.setCount, locale) },
      ...(saved.records.length > 0 ? [{ labelKey: 'assistant.view.stat.records', value: String(saved.records.length), tone: 'record' }] : []),
    ],
    ...(records.length > 0
      ? {
          rows: records.map(({ kind, value, unit }, index) => {
            const label = RECORDS[kind];
            return { title: names[index] ?? '', detail: `${label ? `${textOf(label, locale)}: ` : ''}${unit === 'kg' ? loadLabel(value, reader) : `${numberLabel(value, locale)} ${unit}`}`, state: 'record' };
          }),
        }
      : {}),
    link: { destination: 'health.workoutSummary', entityId: sessionId },
  };
};

/** What was confirmed is to finish, not a list of sets: they are read now, with what was logged after the card. */
const finishNow = async (services: ServiceClient, sending: Sending, body: Args): Promise<ToolOutcome> => {
  const { caller, member, conversationId, idempotencyKey, now } = sending;
  const { memberId, sessionId, locale, title, target } = body as { memberId: string; sessionId: string; locale: Locale; title: string; target?: Target };
  const done = await reading<{ readonly card: MessagePart }>(services, sending, async (read) => {
    const session = await activeSession(read, memberId);
    const shown = { sessionId, title, ...(target ? { target } : {}) };
    // Saved already: a touch whose answer was lost, or the screen.
    if (session?.sessionId !== sessionId) return { card: await summaryCard(read, await read<Summary>('health', 'GetWorkoutSessionSummary', { sessionId }), shown, { member, locale }) };
    const { workoutId, startedAt, exercises, note } = session;
    const answer = await services.send(caller, 'health', 'FinishWorkoutSession', {
      body: { familyId: member.familyId, memberId, sessionId, workoutId, startedAt, finishedAt: now.toISOString(), exercises, ...(note ? { note } : {}) },
      conversationId,
      idempotencyKey,
    });
    if (answer.state !== 'ok') return answer;
    const saved = (answer.body as { readonly result: Summary }).result;
    const day = dateLabel(localDate(new Date(startedAt), caller.timeZone), { locale, today: localDate(now, caller.timeZone) });
    return { card: await summaryCard(read, saved, { ...shown, subtitle: joined(day, exercisesLabel(countSets(exercises, doneIn).exercises, locale)) }, { member, locale }) };
  });
  return isRefusal(done) ? outcomeOf(done) : { state: 'ok', result: null, card: done.card };
};

interface Ending {
  readonly tool: string;
  readonly command: PendingCommand;
  readonly line: string;
  readonly target?: Target;
  readonly titleKey: string;
  readonly details: ConfirmationSummary['details'];
  readonly confirmLabelKey: string;
}

const toConfirm = ({ tool, command, line, target, ...shown }: Ending): ToolOutcome => {
  const step: ActionStep = { tool, command, line, level: 'simple', ...(target ? { target } : {}) };
  return { state: 'to_confirm', draft: { step, summary: { level: 'simple', ...shown, ...(target ? { target } : {}) } } };
};

/** On the phone, only the app has the session: after the touch, it gets what to do with it. */
const onDevice = (card: MessagePart): PendingCommand => ({ service: 'health', name: 'ApplyOnDevice', body: { card } });

const finishing = async (read: Read, context: ToolContext, args: Args): Promise<{ readonly ending: Ending; readonly isWhole: boolean } | { readonly refused: ToolOutcome }> => {
  const { locale } = context;
  const found = await findWorkout(read, context, args);
  if (found.at === 'nowhere') return { refused: noWorkout(found) };
  const shared = { tool: 'finish_workout_session', titleKey: 'assistant.workout.confirm.finish', confirmLabelKey: 'assistant.workout.finish' };
  if (found.at === 'device') {
    const { panel } = found;
    const { remainingSets, remainingExercises, target, workoutName } = panel;
    const left = remainingSets === undefined ? workoutName : joined(setsLabel(remainingSets, locale), remainingExercises ? exercisesLabel(remainingExercises, locale) : undefined);
    return {
      // Without the count, the app may have sets left: the person decides.
      isWhole: remainingSets === 0,
      ending: { ...shared, command: onDevice(sessionAction(panel, 'finish', 'assistant.workout.finish')), line: `${textOf('assistant.workout.finish', locale)}: ${workoutName}`, ...(target ? { target } : {}), details: [{ labelKey: 'assistant.workout.confirm.left', value: left }] },
    };
  }
  const { session, memberId } = found;
  if (hasChanged(found, context)) return { refused: STALE };
  const done = countSets(session.exercises, doneIn);
  if (done.sets === 0) return { refused: rejected('No set was logged, so this workout cannot be saved. It can go on, or be discarded.') };
  const whose = await targetOf(read, context, memberId);
  if (isRefusal(whose)) return { refused: outcomeOf(whose) };
  const left = countSets(session.exercises, leftIn);
  const title = nameOf(session, locale);
  return {
    isWhole: left.sets === 0,
    ending: {
      ...shared,
      command: { service: 'health', name: 'FinishWorkoutSession', body: { memberId, sessionId: session.sessionId, locale, title, ...whose } },
      line: `${textOf('assistant.workout.finish', locale)}: ${title}`,
      ...whose,
      details: [
        { labelKey: 'assistant.workout.confirm.done', value: countLabel(done, locale) },
        ...(left.sets > 0 ? [{ labelKey: 'assistant.workout.confirm.left', value: countLabel(left, locale) }] : []),
      ],
    },
  };
};

const finish: Build = async (read, context, args, services) => {
  const found = await finishing(read, context, args);
  if ('refused' in found) return found.refused;
  const { ending, isWhole } = found;
  if (!isWhole) return toConfirm(ending);
  const { command, line, target } = ending;
  return {
    line,
    ...(target ? { target } : {}),
    make: async (idempotencyKey) => {
      const outcome = await sendWorkoutCommand(services, { ...context, idempotencyKey }, command);
      return outcome.state === 'ok' ? { state: 'done', ...(outcome.card ? { card: outcome.card } : {}) } : outcome;
    },
  };
};

const confirmFinish = async (...[read, context, args]: Parameters<Build>): Promise<ToolOutcome> => {
  const found = await finishing(read, context, args);
  return 'refused' in found ? found.refused : toConfirm(found.ending);
};

const discard = async (...[read, context, args]: Parameters<Build>): Promise<ToolOutcome> => {
  const { locale, member } = context;
  const found = await findWorkout(read, context, args);
  if (found.at === 'nowhere') return noWorkout(found);
  if (found.at === 'service' && hasChanged(found, context)) return STALE;
  const whose = found.at === 'service' ? await targetOf(read, context, found.memberId) : found.panel.target ? { target: found.panel.target } : {};
  if (isRefusal(whose)) return outcomeOf(whose);
  const name = found.at === 'service' ? nameOf(found.session, locale) : found.panel.workoutName;
  const data = found.at === 'service' ? joined(name, setsLabel(countSets(found.session.exercises, doneIn).sets, locale)) : name;
  return toConfirm({
    tool: 'discard_workout_session',
    command: found.at === 'service' ? { service: 'health', name: 'DiscardWorkoutSession', body: { familyId: member.familyId, sessionId: found.session.sessionId } } : onDevice(sessionAction(found.panel, 'discard', 'assistant.workout.discard')),
    line: `${textOf('assistant.workout.confirm.discard', locale).replace(/\?$/, '')}: ${name}`,
    ...whose,
    titleKey: 'assistant.workout.confirm.discard',
    details: [
      { labelKey: 'assistant.confirm.label.data', value: data },
      { labelKey: 'assistant.confirm.label.effect', value: textOf('assistant.workout.confirm.discardEffect', locale) },
    ],
    confirmLabelKey: 'assistant.workout.discard',
  });
};

/* ------------------------------------------------------------------------------------------------------- how it is */

/** With the names of the exercises, which the service leaves to whoever has the library. */
const progress = async (...[read, context, args]: Parameters<Build>): Promise<ToolOutcome> => {
  const found = await findWorkout(read, context, args);
  if (found.at === 'nowhere') return { state: 'ok', result: { session: null } };
  if (found.at === 'device') return { state: 'ok', result: { onThePhone: found.panel } };
  const { session, memberId } = found;
  const names = await Promise.all(session.exercises.map((each) => exerciseOf(read, each, context.locale)));
  return {
    state: 'ok',
    result: {
      memberId,
      session: { ...session, exercises: session.exercises.map((each, index) => ({ ...each, exerciseName: names[index]?.name, setsDone: doneIn(each), setsLeft: leftIn(each) })) },
      left: countSets(session.exercises, leftIn),
    },
  };
};

/* ------------------------------------------------------------------------------------------------------------ undo */

/** The set is to be done again; one that was added leaves. The screen may have changed anything else meanwhile: that stays. */
const undoSet = async (services: ServiceClient, sending: Sending, body: Args): Promise<ToolOutcome> => {
  const { caller, member, conversationId, idempotencyKey } = sending;
  const { memberId, sessionId, exerciseId, exerciseIndex, setIndex, added } = body as { memberId: string; sessionId: string; exerciseId: string; exerciseIndex: number; setIndex: number; added: boolean };
  const answer = await reading(services, sending, async (read) => ({ session: await activeSession(read, memberId) }));
  if (isRefusal(answer)) return outcomeOf(answer);
  const { session } = answer;
  const exercise = session?.exercises[exerciseIndex];
  if (session?.sessionId !== sessionId || exercise?.exerciseId !== exerciseId) return rejected('The workout is over, or this exercise is not there anymore.');
  const set = exercise.sets.find((each) => each.setIndex === setIndex);
  if (!set || !isDone(set)) return { state: 'ok', result: null };
  const { completedAt: _done, ...open } = set;
  // Another one came after it: taking it out would leave a gap.
  const leaves = added && exercise.sets.at(-1) === set;
  const sets = exercise.sets.flatMap((each) => (each === set ? (leaves ? [] : [open]) : [each]));
  const exercises = session.exercises.map((each) => (each === exercise ? { ...each, sets } : each));
  const draft = { familyId: member.familyId, sessionId, revision: session.revision + 1, exercises, ...(session.note ? { note: session.note } : {}) };
  return outcomeOf(await services.send(caller, 'health', 'UpdateWorkoutSessionDraft', { body: draft, conversationId, idempotencyKey }));
};

/** Commands that are completed with the session of now, when they go out. */
export const WORKOUT_COMMANDS: Readonly<Record<string, (services: ServiceClient, sending: Sending, body: Args) => Promise<ToolOutcome>>> = {
  ApplyOnDevice: (_services, _sending, { card }) => Promise.resolve({ state: 'ok', result: null, card: card as MessagePart }),
  FinishWorkoutSession: finishNow,
  UndoWorkoutSet: undoSet,
};

const sendWorkoutCommand = (services: ServiceClient, sending: Sending, { name, body }: PendingCommand): Promise<ToolOutcome> => (WORKOUT_COMMANDS[name] ?? finishNow)(services, sending, body);

/** By operation: the tools of the workout in progress, which depend on where its session lives (ADR-0065 §3). */
export const WORKOUT_TOOLS: Readonly<Record<string, (services: ServiceClient) => Pick<AssistantTool, 'run' | 'prepare' | 'change'>>> = {
  GetActiveWorkoutSession: (services) => ({ run: proposing(services, progress) }),
  StartWorkoutSession: (services) => ({ change: 'direct', prepare: building(services, start), run: () => Promise.resolve(ALONE) }),
  LogWorkoutSet: (services) => ({ change: 'direct', prepare: building(services, logSet), run: () => Promise.resolve(ALONE) }),
  FinishWorkoutSession: (services) => ({ change: 'direct', prepare: building(services, finish), run: proposing(services, confirmFinish) }),
  DiscardWorkoutSession: (services) => ({ change: 'confirmed', run: proposing(services, discard) }),
};
