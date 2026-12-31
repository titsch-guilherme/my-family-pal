import type { Locale } from '../../../domain/message-request.ts';
import type { PendingCommand } from '../../../domain/pending-action.ts';
import { fitted, joined, textOf } from './labels.ts';
import { isNamed } from './named.ts';
import type { DescribeProposal, Proposed } from './proposals.ts';
import { isTimed, lineOf, problemOf, type AskedExercise, type LibraryExercise } from './exercise-targets.ts';
import { findMember, ifFound, invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import { WEEKDAYS, countOf, summaryOf, weekdayLabel } from './workouts.ts';

/** With its name, for the app to check the id: it is not saved. */
type NamedExercise = AskedExercise & { readonly name: string };

interface AskedWorkout {
  readonly name: string;
  readonly estimatedMinutes?: number;
  readonly exercises: readonly NamedExercise[];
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

interface Exercise extends LibraryExercise {
  /** Of the last session, by the position of the set; empty when there is none. */
  readonly loads: ReadonlyMap<number, number | undefined>;
}

/** Limits of the contract for the lines of the card. */
const MAX_LINE = 160;
const MAX_DETAIL = 200;

/** The loads are of the system: the ones of the last session of that exercise, and none without one (RN-IA-PLANOS-004). */
const readExercise = async (read: Read, memberId: string, exerciseId: string): Promise<Exercise> => {
  const [{ name, logType }, { items }] = await Promise.all([
    read<LibraryExercise>('health', 'GetExercise', { exerciseId }),
    read<{ items: ReadonlyArray<{ readonly sets: ReadonlyArray<{ readonly setIndex: number; readonly loadKg?: number }> }> }>('health', 'GetExerciseHistory', { memberId, exerciseId, limit: '1' }),
  ]);
  return { name, logType, loads: new Map((items[0]?.sets ?? []).map(({ setIndex, loadKg }) => [setIndex, loadKg])) };
};

const setsOf = ({ sets }: AskedExercise, exercise: Exercise): AskedExercise['sets'] => {
  const last = Math.max(...exercise.loads.keys());
  return sets.map(({ reps, durationSeconds }, index) => {
    if (isTimed(exercise)) return durationSeconds === undefined ? {} : { durationSeconds };
    // A set beyond the ones of that session goes on with the load of its last one.
    const loadKg = exercise.loads.get(Math.min(index, last));
    return { ...(reps === undefined ? {} : { reps }), ...(loadKg ? { loadKg } : {}) };
  });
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
  const found = await Promise.all(ids.map(async (id) => [id, await ifFound(readExercise(read, memberId, id))] as const));
  const madeUp = found.flatMap(([id, exercise]) => (exercise ? [] : [JSON.stringify(id)]));
  if (madeUp.length > 0) return invalid(`Not in the library: ${madeUp.join(', ')}. Use only ids that search_exercises returned, or leave these out.`);
  const known = new Map(found.flatMap(([id, exercise]) => (exercise ? [[id, exercise] as const] : [])));
  const swapped = workouts.flatMap(({ exercises }) => exercises).filter(({ exerciseId, name: said }) => !isNamed(known.get(exerciseId)?.name ?? '', said));
  if (swapped.length > 0) return invalid(`${swapped.map(({ exerciseId, name: said }) => `The id ${JSON.stringify(exerciseId)} is of ${JSON.stringify(known.get(exerciseId)?.name)}, not of ${JSON.stringify(said)}.`).join(' ')} Use the ids that came with those names.`);
  const problem = workouts.map((workout) => problemOf(workout, known)).find(Boolean);
  if (problem) return invalid(problem);

  const isForDependent = whose?.kind === 'dependent' || (!whose && member.role === 'dependent');
  const { plan, fills } = planCommandOf(asked);
  const savedAs = ({ name: _said, ...exercise }: NamedExercise) => ({ ...exercise, sets: setsOf(exercise, known.get(exercise.exerciseId) as Exercise) });
  const wholeLineOf = (exercise: NamedExercise) => lineOf(savedAs(exercise), known.get(exercise.exerciseId) as Exercise, context);
  const linesOf = ({ exercises }: AskedWorkout) => exercises.map((exercise) => fitted(wholeLineOf(exercise), MAX_LINE));
  // The note is saved whole, so it has to be seen whole (RN-IA-PLANOS-007).
  const hidden = workouts.flatMap(({ exercises }) => exercises).find((exercise) => exercise.note && wholeLineOf(exercise).length > MAX_LINE);
  if (hidden) return invalid(`The note of ${JSON.stringify(known.get(hidden.exerciseId)?.name)} does not fit in the card: make it shorter, or leave it out.`);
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
        body: { memberId, ...workout, exercises: exercises.map(savedAs) },
        line: `${textOf('workouts.newWorkout', locale)}: ${workout.name}`,
        undo: { name: 'DeleteWorkout', body: {}, fills: [{ path: ['workoutId'], step: index }] },
      })),
      { name: 'SetWorkoutPlan', body: { memberId, plan }, fills, line: `${textOf('workouts.createWorkoutPlan', locale)}: ${name}` },
    ],
    link: { destination: 'health.plan', entityId: memberId },
  };
};
