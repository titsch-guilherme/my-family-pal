import type { ToolContext } from '../../../ports/tools.ts';
import type { Args } from './confirmation-card.ts';
import { lineOf, problemOf, type AskedExercise, type LibraryExercise } from './exercise-targets.ts';
import { joined, textOf } from './labels.ts';
import { invalid, isRefusal, targetOf, type Read, type Refusal } from './reads.ts';
import type { DescribeDirect, DirectCommand } from './results.ts';
import { WEEKDAYS, plansOf, summaryOf, weekdayLabel } from './workouts.ts';

interface AskedWorkout {
  readonly name: string;
  readonly estimatedMinutes?: number;
  readonly exercises: readonly AskedExercise[];
}

interface Workout extends AskedWorkout {
  readonly memberId: string;
  readonly estimatedMinutes: number;
  /** Given by the person, or counted from the sets. */
  readonly estimatedMinutesSource?: 'manual' | 'calculated';
  readonly exercises: ReadonlyArray<AskedExercise & { readonly exerciseName: string; readonly logType: LibraryExercise['logType'] }>;
}

interface Position {
  readonly weekday?: string;
  readonly workoutId: string | null;
  readonly time?: string | null;
}

/** The exercises of a workout that is about to be saved, or what is wrong with it. */
const exercisesOf = async (read: Read, workout: AskedWorkout): Promise<ReadonlyMap<string, LibraryExercise> | Refusal> => {
  const ids = [...new Set(workout.exercises.map(({ exerciseId }) => exerciseId))];
  const known = new Map(await Promise.all(ids.map(async (exerciseId) => [exerciseId, await read<LibraryExercise>('health', 'GetExercise', { exerciseId })] as const)));
  const problem = problemOf(workout, known);
  return problem ? invalid(problem) : known;
};

const minutesOf = (minutes: number | undefined, { locale }: ToolContext): string | undefined => (minutes ? textOf('health.durationMinutes', locale, { minutes: String(minutes) }) : undefined);

/** Where the new workout goes in the active plan, and the one that leaves that day (RN-SAU-TREINO-017). */
const placeOf = async (read: Read, memberId: string, placement: { readonly weekday?: string; readonly cycle?: 'end' }, { locale }: ToolContext): Promise<{ readonly place: string } | Refusal> => {
  const { active } = await plansOf(read, memberId);
  if (!active) return invalid('This person has no active workout plan: without a placement, the workout is a free one.');
  if (placement.weekday) {
    if (active.model !== 'weekly') return invalid('The active plan has no weekdays: the workout goes to the end of the cycle.');
    const replaced = active.positions.find(({ weekday }) => weekday === placement.weekday)?.workoutName;
    return { place: `${active.name}: ${weekdayLabel(placement.weekday, locale)}${replaced ? ` (${replaced} →)` : ''}` };
  }
  return active.model === 'cycle' ? { place: `${active.name}: ${textOf('workouts.dayN', locale, { n: String(active.positions.length + 1) })}` } : invalid('The active plan is by weekday: say which one.');
};

export const createWorkout: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const memberId = String(args.memberId);
  const workout = args as unknown as AskedWorkout;
  const [whose, known, placed] = await Promise.all([targetOf(read, context, memberId), exercisesOf(read, workout), args.placement ? placeOf(read, memberId, args.placement, context) : { place: undefined }]);
  if (isRefusal(whose)) return whose;
  if (isRefusal(known)) return known;
  if (isRefusal(placed)) return placed;
  const lines = workout.exercises.map((exercise) => lineOf(exercise, known.get(exercise.exerciseId) as LibraryExercise, context));
  const meta = joined(placed.place, minutesOf(workout.estimatedMinutes, context), lines.join('; '));
  return {
    title: 'workouts.newWorkout',
    value: joined(workout.name, meta),
    record: `${textOf('workouts.newWorkout', locale)}: ${workout.name}`,
    ...whose,
    result: { title: workout.name, meta, link: { destination: 'health.workout' } },
    createdId: (_made, aggregateId) => aggregateId,
  };
};

/** The lines that are left once each of the others takes one of them: a repeated exercise counts each time. */
const without = (lines: readonly string[], others: readonly string[]): string[] => {
  const left = [...others];
  return lines.filter((line) => {
    const at = left.indexOf(line);
    if (at >= 0) left.splice(at, 1);
    return at < 0;
  });
};

/** What comes in, what goes out and what changes: the command replaces the whole list, and nothing may be lost in silence. */
const changesOf = (before: readonly string[], after: readonly string[]): string[] => [...without(before, after).map((line) => `− ${line}`), ...without(after, before).map((line) => `+ ${line}`)];

/** As the command takes it: without what the query adds for the screen. */
const asAsked = ({ exerciseId, sets, restSeconds, supersetGroup, note }: AskedExercise): AskedExercise => ({
  exerciseId,
  sets,
  ...(restSeconds === undefined ? {} : { restSeconds }),
  ...(supersetGroup === undefined ? {} : { supersetGroup }),
  ...(note === undefined ? {} : { note }),
});

export const updateWorkout: DescribeDirect = async (args, context, read) => {
  const asked = args as unknown as Pick<AskedWorkout, 'name' | 'estimatedMinutes'> & Partial<Pick<AskedWorkout, 'exercises'>>;
  const workoutId = String(args.workoutId);
  const current = await read<Workout>('health', 'GetWorkout', { workoutId });
  // The service counts the time again when it is not given one.
  const minutesKept = asked.estimatedMinutes === undefined && current.estimatedMinutesSource === 'manual' ? { estimatedMinutes: current.estimatedMinutes } : {};
  const body = { familyId: context.member.familyId, ...args, ...minutesKept, ...(asked.exercises ? {} : { exercises: current.exercises.map(asAsked) }) };
  const described = await describeUpdate({ ...asked, exercises: asked.exercises ?? current.exercises }, current, asked.exercises !== undefined, workoutId, context, read);
  return isRefusal(described) ? described : { ...described, body };
};

const describeUpdate = async (workout: AskedWorkout, current: Workout, isNewList: boolean, workoutId: string, context: ToolContext, read: Read): Promise<DirectCommand | Refusal> => {
  const { locale } = context;
  // The ones that stay were checked when they came in, and one of the family may be gone since.
  const known: ReadonlyMap<string, LibraryExercise> | Refusal = isNewList ? await exercisesOf(read, workout) : new Map(current.exercises.map(({ exerciseId, exerciseName, logType }) => [exerciseId, { name: exerciseName, logType }]));
  if (isRefusal(known)) return known;
  const whose = await targetOf(read, context, current.memberId);
  if (isRefusal(whose)) return whose;
  const before = current.exercises.map((exercise) => lineOf(exercise, { name: exercise.exerciseName, logType: exercise.logType }, context));
  const after = workout.exercises.map((exercise) => lineOf(exercise, known.get(exercise.exerciseId) as LibraryExercise, context));
  const changes = changesOf(before, after);
  const isReordered = changes.length === 0 && before.join('\n') !== after.join('\n');
  const minutes = workout.estimatedMinutes && workout.estimatedMinutes !== current.estimatedMinutes ? minutesOf(workout.estimatedMinutes, context) : undefined;
  if (changes.length === 0 && !isReordered && !minutes && workout.name === current.name) return invalid('Nothing changes: the workout is already like this.');
  const meta = joined(minutes, isReordered ? workout.exercises.map(({ exerciseId }) => known.get(exerciseId)?.name).join(', ') : changes.join('; '));
  const title = workout.name === current.name ? current.name : `${current.name} → ${workout.name}`;
  return {
    title: 'workouts.editTitle',
    value: joined(title, meta),
    record: `${textOf('workouts.editTitle', locale)}: ${title}`,
    ...whose,
    result: { title: workout.name, meta: joined(workout.name === current.name ? undefined : title, meta), link: { destination: 'health.workout', entityId: workoutId } },
  };
};

const planned = (args: Args) => args.plan as { readonly name: string; readonly model: 'weekly' | 'cycle'; readonly days?: readonly Position[]; readonly cycle?: readonly Position[] };

/** Workouts that already exist, in the days of a plan, which becomes the active one. */
export const setWorkoutPlan: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const memberId = String(args.memberId);
  const { name, model, days, cycle } = planned(args);
  const positions = model === 'weekly' ? days : cycle;
  if (!positions || (model === 'weekly' ? cycle : days)) return invalid('A weekly plan takes "days", the 7 of them; one by structure takes "cycle".');
  if (model === 'weekly' && new Set(positions.map(({ weekday }) => weekday)).size < WEEKDAYS.length) return invalid('Each of the 7 weekdays goes once.');
  const ids = [...new Set(positions.flatMap(({ workoutId }) => workoutId ?? []))];
  if (ids.length === 0) return invalid('A plan needs at least one workout.');
  const [whose, { active, saved }, workouts] = await Promise.all([
    targetOf(read, context, memberId),
    plansOf(read, memberId),
    Promise.all(ids.map(async (workoutId) => [workoutId, await read<Workout>('health', 'GetWorkout', { workoutId })] as const)),
  ]);
  if (isRefusal(whose)) return whose;
  if (args.planId && ![active, ...saved].some((plan) => plan?.planId === args.planId && plan?.memberId === memberId)) return invalid('There is no such workout plan of this person.');
  const names = new Map(workouts.map(([workoutId, workout]) => [workoutId, workout.name]));
  if (workouts.some(([, workout]) => workout.memberId !== memberId)) return invalid('Every workout of the plan has to be of the same person: it can be copied first.');
  const dayOf = ({ weekday }: Position, index: number): string => (weekday ? weekdayLabel(weekday, locale) : textOf('workouts.dayN', locale, { n: String(index + 1) }));
  const shown = positions.flatMap((position, index) => (position.workoutId ? [`${[dayOf(position, index), ...(position.time ? [position.time] : [])].join(' ')}: ${names.get(position.workoutId)}`] : []));
  const replaces = active && active.planId !== args.planId ? `${active.name} → ${name}` : undefined;
  const rests = positions.length - shown.length;
  const meta = joined(replaces, summaryOf({ model, days: positions.length, workouts: ids.length, rests }, locale), shown.join(', '));
  const title = args.planId ? 'workouts.activeWorkoutPlan' : 'workouts.createWorkoutPlan';
  return { title, value: joined(name, meta), record: `${textOf(title, locale)}: ${name}`, ...whose, result: { title: name, meta, link: { destination: 'health.plan', entityId: memberId } } };
};
