import type { Locale } from '../../../domain/message-request.ts';
import type { PendingCommand } from '../../../domain/pending-action.ts';
import { joined, numberLabel, textOf } from './labels.ts';
import type { DescribeProposal, Proposed } from './proposals.ts';
import { findMember, invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import { WEEKDAYS, countOf, summaryOf, weekdayLabel } from './workouts.ts';

interface Target {
  readonly reps?: number;
  readonly durationSeconds?: number;
}

interface AskedExercise {
  readonly exerciseId: string;
  readonly sets: readonly Target[];
  readonly restSeconds?: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
}

interface AskedWorkout {
  readonly name: string;
  readonly estimatedMinutes?: number;
  readonly exercises: readonly AskedExercise[];
}

/** One as the model says it: the days name the workouts of the proposal, which have no id yet. */
interface AskedPlan {
  readonly memberId: string;
  readonly name: string;
  readonly model: 'weekly' | 'cycle';
  readonly workouts: readonly AskedWorkout[];
  readonly days?: ReadonlyArray<{ readonly weekday: string; readonly workout: string; readonly time?: string }>;
  readonly cycle?: ReadonlyArray<string | null>;
}

interface Exercise {
  readonly name: string;
  readonly logType: 'weight_reps' | 'reps' | 'duration' | 'distance_duration';
  /** Of each set of the last session; empty when there is none, or it had no load. */
  readonly loads: readonly number[];
}

type Exercises = ReadonlyMap<string, Exercise>;

/** Rest between sets when nobody says another (RN-SAU-TREINO-015). */
const DEFAULT_REST_SECONDS = 90;

/** Limits of the contract for the lines of the card. */
const MAX_LINE = 160;
const MAX_DETAIL = 200;

const isTimed = ({ logType }: Exercise): boolean => logType === 'duration' || logType === 'distance_duration';

/** The loads are of the system: the ones of the last session of that exercise, and none without one (RN-IA-PLANOS-004). */
const readExercise = async (read: Read, memberId: string, exerciseId: string): Promise<Exercise> => {
  const [{ name, logType }, { items }] = await Promise.all([
    read<Pick<Exercise, 'name' | 'logType'>>('health', 'GetExercise', { exerciseId }),
    read<{ items: ReadonlyArray<{ readonly sets: ReadonlyArray<{ readonly loadKg?: number }> }> }>('health', 'GetExerciseHistory', { memberId, exerciseId, limit: '1' }),
  ]);
  return { name, logType, loads: (items[0]?.sets ?? []).flatMap(({ loadKg }) => (loadKg ? [loadKg] : [])) };
};

/** The rules of the service, which would only answer after the touch (RN-SAU-TREINO-003, -013). */
const problemOf = ({ name, exercises }: AskedWorkout, known: Exercises): string | undefined => {
  const groups = new Map<number, number[]>();
  for (const [index, { exerciseId, sets, supersetGroup }] of exercises.entries()) {
    const exercise = known.get(exerciseId);
    if (!exercise) return `There is no exercise ${JSON.stringify(exerciseId)}.`;
    const target = isTimed(exercise) ? 'durationSeconds' : 'reps';
    if (sets.some((set) => set[target] === undefined)) return `Each set of ${JSON.stringify(exercise.name)} needs ${target}.`;
    if (supersetGroup) groups.set(supersetGroup, [...(groups.get(supersetGroup) ?? []), index]);
  }
  for (const [group, places] of groups) {
    const isTogether = places.every((place, index) => place === (places[0] ?? 0) + index);
    if (!isTogether || places.length < 2 || places.length > 4) return `The superset ${group} of ${JSON.stringify(name)} needs 2 to 4 exercises in a row.`;
  }
  return undefined;
};

const setsOf = ({ sets }: AskedExercise, exercise: Exercise) =>
  sets.map(({ reps, durationSeconds }, index) => {
    if (isTimed(exercise)) return { durationSeconds };
    const loadKg = exercise.loads[index] ?? exercise.loads.at(-1);
    return { reps, ...(loadKg ? { loadKg } : {}) };
  });

/** One value when it is the same in every set; all of them otherwise. */
const eachOrAll = (labels: readonly string[]): string => (new Set(labels).size === 1 ? (labels[0] ?? '') : labels.join(', '));

/** "Supino reto com barra · 4 × 10 · 40 kg · 90 s", as in the prototype. */
const lineOf = (asked: AskedExercise, exercise: Exercise, locale: Locale): string => {
  const sets = setsOf(asked, exercise);
  const targets = sets.map((set) => ('reps' in set ? String(set.reps) : `${set.durationSeconds} s`));
  const loads = sets.flatMap((set) => ('loadKg' in set && set.loadKg ? [`${numberLabel(set.loadKg, locale)} kg`] : []));
  const isSame = new Set(targets).size === 1;
  return joined(
    asked.supersetGroup ? `${textOf('workouts.superset', locale)} ${asked.supersetGroup}` : undefined,
    exercise.name,
    isSame ? `${targets.length} × ${targets[0]}` : targets.join(', '),
    loads.length > 0 ? eachOrAll(loads) : undefined,
    `${asked.restSeconds ?? DEFAULT_REST_SECONDS} s`,
    asked.note,
  );
};

/** Which day each workout goes in, or why the plan does not hold together (RN-SAU-TREINO-010). */
const placesOf = ({ model, workouts, days, cycle }: AskedPlan, locale: Locale): ReadonlyMap<string, readonly string[]> | Refusal => {
  if (new Set(workouts.map(({ name }) => name)).size < workouts.length) return invalid('Each workout of the plan needs its own name.');
  const places = new Map<string, string[]>(workouts.map(({ name }) => [name, []]));
  if (model === 'weekly') {
    if (!days || cycle) return invalid('A weekly plan takes "days", and no "cycle".');
    if (new Set(days.map(({ weekday }) => weekday)).size < days.length) return invalid('Each weekday takes one workout.');
    for (const { weekday, workout, time } of days.toSorted((a, b) => WEEKDAYS.indexOf(a.weekday) - WEEKDAYS.indexOf(b.weekday))) places.get(workout)?.push([weekdayLabel(weekday, locale), ...(time ? [time] : [])].join(' '));
  } else {
    if (!cycle || days) return invalid('A plan by structure takes "cycle", and no "days".');
    for (const [index, workout] of cycle.entries()) if (workout) places.get(workout)?.push(textOf('workouts.dayN', locale, { n: String(index + 1) }));
  }
  const unknown = [...(days ?? []).map(({ workout }) => workout), ...(cycle ?? [])].find((name) => name && !places.has(name));
  if (unknown) return invalid(`${JSON.stringify(unknown)} is not the name of a workout of this proposal.`);
  const unused = [...places].find(([, taken]) => taken.length === 0);
  return unused ? invalid(`The workout ${JSON.stringify(unused[0])} is in no day of the plan.`) : places;
};

/** The plan with the days in the order of the contract, and where the id of each workout goes once it is created. */
const planCommandOf = ({ name, model, workouts, days, cycle }: AskedPlan) => {
  const stepOf = (workout: string | null | undefined): number => workouts.findIndex((each) => each.name === workout);
  const positions =
    model === 'weekly'
      ? WEEKDAYS.map((weekday) => {
          const day = days?.find((each) => each.weekday === weekday);
          return { step: stepOf(day?.workout), shown: { weekday, workoutId: null, ...(day?.time ? { time: day.time } : {}) } };
        })
      : (cycle ?? []).map((workout) => ({ step: stepOf(workout), shown: { workoutId: null } }));
  const field = model === 'weekly' ? 'days' : 'cycle';
  const fills: PendingCommand['fills'] = positions.flatMap(({ step }, index) => (step >= 0 ? [{ path: ['plan', field, index, 'workoutId'], step }] : []));
  return { plan: { name, model, [field]: positions.map(({ shown }) => shown) }, fills };
};

/** Workouts and a plan put together for someone, with only exercises of the library (RF-IA-PLANOS-001). */
export const proposeWorkoutPlan: DescribeProposal = async (args, context, read): Promise<Proposed | Refusal> => {
  const { locale, member } = context;
  const asked = args as unknown as AskedPlan;
  const { memberId, name, model, workouts, cycle } = asked;
  const places = placesOf(asked, locale);
  if (places instanceof Map === false) return places as Refusal;
  const whose = memberId === member.memberId ? undefined : await findMember(read, memberId);
  if (whose && isRefusal(whose)) return whose;
  const ids = [...new Set(workouts.flatMap(({ exercises }) => exercises.map(({ exerciseId }) => exerciseId)))];
  const known: Exercises = new Map(await Promise.all(ids.map(async (id) => [id, await readExercise(read, memberId, id)] as const)));
  const problem = workouts.map((workout) => problemOf(workout, known)).find(Boolean);
  if (problem) return invalid(problem);

  const isForDependent = whose?.kind === 'dependent' || (!whose && member.role === 'dependent');
  const { plan, fills } = planCommandOf(asked);
  const linesOf = ({ exercises }: AskedWorkout) => exercises.flatMap((exercise) => lineOf(exercise, known.get(exercise.exerciseId) as Exercise, locale).slice(0, MAX_LINE));
  return {
    content: {
      kind: 'workout_plan',
      title: name,
      subtitle: summaryOf({ model, days: cycle?.length ?? WEEKDAYS.length, workouts: workouts.length, rests: (cycle ?? []).filter((each) => !each).length }, locale),
      ...(whose ? { target: { memberId, displayName: whose.displayName } } : {}),
      items: workouts.map((workout) => ({
        title: workout.name,
        detail: joined(
          places.get(workout.name)?.join(', '),
          countOf(workout.exercises.length, 'workouts.countExercisesOne', 'workouts.countExercises', locale),
          workout.estimatedMinutes ? textOf('health.durationMinutes', locale, { minutes: String(workout.estimatedMinutes) }) : undefined,
        ).slice(0, MAX_DETAIL),
        lines: linesOf(workout),
      })),
      noticeKey: 'assistant.proposal.notice',
      ...(isForDependent ? { noticeEmphasis: true } : {}),
      saveEnabled: true,
    },
    commands: [
      ...workouts.map(({ exercises, ...workout }, index) => ({
        name: 'CreateWorkout',
        body: { memberId, ...workout, exercises: exercises.map((exercise) => ({ ...exercise, sets: setsOf(exercise, known.get(exercise.exerciseId) as Exercise) })) },
        line: `${textOf('workouts.newWorkout', locale)}: ${workout.name}`,
        undo: { name: 'DeleteWorkout', body: {}, fills: [{ path: ['workoutId'], step: index }] },
      })),
      { name: 'SetWorkoutPlan', body: { memberId, plan }, fills, line: `${textOf('workouts.createWorkoutPlan', locale)}: ${name}` },
    ],
    link: { destination: 'health.plan', entityId: memberId },
  };
};
