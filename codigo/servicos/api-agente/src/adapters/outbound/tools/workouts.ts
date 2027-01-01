import { normalizeVideoLink } from '@mfp/contracts/health/video-link.ts';
import { instantOf, localTime } from '../../../domain/local-date.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { EXERCISE_TRAITS } from './card-lines.generated.ts';
import { card, cardOfSomeone } from './confirmation-card.ts';
import { dateLabel, dayLabel, joined, textOf, type TextKey } from './labels.ts';
import { findMember, invalid, isRefusal, targetOf, type Member, type Read, type Refusal } from './reads.ts';
import type { DescribeDirect } from './results.ts';

interface Exercise {
  readonly exerciseId: string;
  readonly origin: 'base' | 'family';
  readonly name: string;
  readonly primaryMuscles: readonly string[];
  readonly equipment: string;
  readonly logType: string;
  readonly video?: { readonly url: string } | null;
}

interface Workout {
  readonly memberId: string;
  readonly name: string;
  readonly estimatedMinutes: number;
  readonly exercises: ReadonlyArray<{ readonly exerciseId: string }>;
}

interface Plan {
  readonly planId: string;
  readonly memberId: string;
  readonly name: string;
  readonly model: 'weekly' | 'cycle';
  readonly days: number;
  readonly workouts: number;
  readonly rests: number;
  readonly positions: ReadonlyArray<{ readonly weekday?: string; readonly workoutId: string | null; readonly workoutName?: string }>;
}

export const countOf = (count: number, one: TextKey, many: TextKey, locale: Locale): string => textOf(count === 1 ? one : many, locale, { count: String(count) });

const workoutsOf = (count: number, locale: Locale): string => countOf(count, 'workouts.countWorkoutsOne', 'workouts.countWorkouts', locale);

const traitOf = (kind: keyof typeof EXERCISE_TRAITS, id: string, locale: Locale): string => EXERCISE_TRAITS[kind][id]?.[locale] ?? id;

const traitsOf = ({ primaryMuscles, equipment, logType }: Pick<Exercise, 'primaryMuscles' | 'equipment' | 'logType'>, locale: Locale): string =>
  joined(primaryMuscles.map((id) => traitOf('muscles', id, locale)).join(', '), traitOf('equipment', equipment, locale), traitOf('logTypes', logType, locale));

export const createCustomExercise: DescribeDirect = (args, { locale }) => {
  const exercise = args as unknown as Exercise;
  const meta = traitsOf(exercise, locale);
  return {
    title: 'exercises.createTitle',
    value: joined(exercise.name, meta),
    result: { title: exercise.name, meta, link: { destination: 'health.exercise' } },
    createdId: (_made, aggregateId) => aggregateId,
  };
};

const familyExercise = async (read: Read, exerciseId: unknown): Promise<Exercise | Refusal> => {
  const exercise = await read<Exercise>('health', 'GetExercise', { exerciseId: String(exerciseId) });
  return exercise.origin === 'family' ? exercise : invalid('It is an exercise of the library, which nobody changes: a copy of it can be created for the family.');
};

export const updateCustomExercise: DescribeDirect = async ({ exerciseId, ...patch }, { locale }, read) => {
  if (Object.keys(patch).length === 0) return invalid('Nothing to change was given.');
  const exercise = await familyExercise(read, exerciseId);
  if (isRefusal(exercise)) return exercise;
  const next = { ...exercise, ...patch };
  const meta = traitsOf(next, locale);
  const name = next.name === exercise.name ? next.name : `${exercise.name} → ${next.name}`;
  return { title: 'exercises.editTitle', value: joined(name, meta), result: { title: next.name, meta, link: { destination: 'health.exercise', entityId: exercise.exerciseId } } };
};

/** The link goes back as it was kept: the assistant neither opens nor sums up the video (RN-SAU-EXERCICIO-009). */
export const setExerciseVideo: DescribeDirect = async ({ exerciseId, url }, { locale }, read) => {
  const link = url === null ? null : normalizeVideoLink(String(url));
  if (url !== null && link === null) return invalid('Only a link of a YouTube video is accepted: ask the person for one, and never look for one or make it up.');
  const { name, video } = await read<Exercise>('health', 'GetExercise', { exerciseId: String(exerciseId) });
  if (link === null && !video) return invalid('This exercise has no video of the family.');
  if (link !== null && link === video?.url) return invalid('This is already the video of the exercise.');
  const title = link === null ? 'exercises.removeVideo' : video ? 'exercises.changeVideo' : 'exercises.addVideo';
  const meta = link === null ? textOf('exercises.removeVideo', locale) : joined(textOf('exercises.familyVideo', locale), link);
  return { title, value: name, result: { title: name, meta, link: { destination: 'health.exercise', entityId: String(exerciseId) } } };
};

const workoutIdsOf = async (read: Read, memberId: string, nextToken?: string): Promise<string[]> => {
  const page = await read<{ items: ReadonlyArray<{ workoutId: string }>; nextToken?: string | null }>('health', 'ListWorkouts', { memberId, limit: '100', ...(nextToken ? { nextToken } : {}) });
  return [...page.items.map(({ workoutId }) => workoutId), ...(page.nextToken ? await workoutIdsOf(read, memberId, page.nextToken) : [])];
};

/** It leaves the workouts of everyone. One that has nothing else is solved first, which the service would only say after the touch. */
export const deleteCustomExercise = card(async (read, { exerciseId }) => {
  const exercise = await familyExercise(read, exerciseId);
  if (isRefusal(exercise)) return exercise;
  const { items } = await read<{ items: readonly Member[] }>('family', 'ListFamilyMembers');
  const ids = await Promise.all(items.filter(({ status }) => status !== 'removed').map(({ memberId }) => workoutIdsOf(read, memberId)));
  const workouts = await Promise.all(ids.flat().map((workoutId) => read<Workout>('health', 'GetWorkout', { workoutId })));
  const using = workouts.filter(({ exercises }) => exercises.some((each) => each.exerciseId === exercise.exerciseId));
  const emptied = using.find(({ exercises }) => exercises.every((each) => each.exerciseId === exercise.exerciseId));
  if (emptied) return invalid(`It is the only exercise of the workout ${JSON.stringify(emptied.name)}: that workout has to be changed or deleted first.`);
  const effect = using.length === 0 ? 'exercises.deleteBodyUnused' : using.length === 1 ? 'exercises.deleteBodyOne' : 'exercises.deleteBody';
  return { title: 'exercises.deleteTitle', params: { name: exercise.name }, details: [['effect', { text: effect, params: { count: String(using.length) } }]], confirm: 'common.delete', irreversible: true };
});

export const plansOf = (read: Read, memberId: unknown) => read<{ readonly active: Plan | null; readonly saved: readonly Plan[] }>('health', 'ListWorkoutPlans', { memberId: String(memberId) });

const NO_PLAN = invalid('It is not the active workout plan of this person.');

export const summaryOf = ({ model, days, workouts, rests }: Pick<Plan, 'model' | 'days' | 'workouts' | 'rests'>, locale: Locale): string =>
  model === 'weekly'
    ? joined(textOf('workouts.planByWeekday', locale), workoutsOf(workouts, locale))
    : textOf(days === 1 ? 'workouts.cycleSummaryOne' : 'workouts.cycleSummary', locale, { days: String(days), workouts: workoutsOf(workouts, locale), rests: countOf(rests, 'workouts.countRestsOne', 'workouts.countRests', locale) });

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** 2024-01-01 was a Monday. */
export const weekdayLabel = (weekday: unknown, locale: Locale): string =>
  new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(String(weekday)))));

export const removeWorkoutFromPlan = card(async (read, { planId, memberId, position, weekday }, context) => {
  const { locale } = context;
  const [whose, { active }] = await Promise.all([targetOf(read, context, String(memberId)), plansOf(read, memberId)]);
  if (isRefusal(whose)) return whose;
  if (!active || active.planId !== planId) return NO_PLAN;
  const isCycle = active.model === 'cycle';
  const day = isCycle ? active.positions[Number(position)] : active.positions.find((each) => each.weekday === weekday);
  if (!day?.workoutId) return invalid('There is no workout in that day of the plan.');
  if (active.workouts <= 1) return invalid('It is the only workout of the plan, which needs one: the plan can be archived instead.');
  const when = isCycle ? textOf('workouts.dayN', locale, { n: String(Number(position) + 1) }) : weekdayLabel(weekday, locale);
  const { note, ...shown } = cardOfSomeone(
    whose,
    ['data', joined(active.name, when)],
    ['effect', isCycle ? { text: active.days === 2 ? 'workouts.removeFromPlanCycleBodyOne' : 'workouts.removeFromPlanCycleBody', params: { days: String(active.days - 1) } } : { text: 'workouts.removeFromPlanWeeklyBody' }],
  );
  return { title: 'workouts.removeFromPlanTitle', params: { name: day.workoutName ?? '' }, ...shown, note: joined(note, active.name, when), confirm: 'workouts.removeFromPlan' };
});

export const archiveWorkoutPlan = card(async (read, { planId, memberId }, context) => {
  const [whose, { active }] = await Promise.all([targetOf(read, context, String(memberId)), plansOf(read, memberId)]);
  if (isRefusal(whose)) return whose;
  if (!active || active.planId !== planId) return NO_PLAN;
  return {
    title: 'workouts.archiveTitle',
    params: { name: active.name },
    ...cardOfSomeone(whose, ['effect', { text: 'workouts.archiveBody', params: { workouts: workoutsOf(active.workouts, context.locale) } }]),
    confirm: 'workouts.archive',
  };
});

/** The saved plans of the family are the same list for whoever asks. */
export const deleteWorkoutPlan = card(async (read, { planId }, context) => {
  const { active, saved } = await plansOf(read, context.member.memberId);
  const plan = saved.find((each) => each.planId === planId);
  if (!plan) return invalid(active?.planId === planId ? 'It is the active plan: it has to be archived first.' : 'There is no such saved plan.');
  const whose = await targetOf(read, context, plan.memberId);
  if (isRefusal(whose)) return whose;
  return {
    title: 'workouts.deleteTitle',
    params: { name: plan.name },
    ...cardOfSomeone(whose, ['effect', { text: 'workouts.deletePlanBody', params: { workouts: workoutsOf(plan.workouts, context.locale) } }]),
    confirm: 'common.delete',
    irreversible: true,
  };
});

export const chooseWorkoutPlan = card(async (read, { planId, memberId }, context) => {
  const [whose, { active, saved }] = await Promise.all([targetOf(read, context, String(memberId)), plansOf(read, memberId)]);
  if (isRefusal(whose)) return whose;
  const plan = saved.find((each) => each.planId === planId);
  if (!plan) return invalid(active?.planId === planId ? 'This person already follows this plan.' : 'There is no such saved plan.');
  const isOwn = plan.memberId === memberId;
  const owner = isOwn ? undefined : await findMember(read, plan.memberId);
  if (owner && isRefusal(owner)) return owner;
  // The text of a copy speaks to who will follow it.
  const effect = owner ? (whose.target ? ({ text: 'workouts.copyBody' } as const) : ({ text: 'workouts.chooseOtherHelp', params: { name: owner.displayName } } as const)) : ({ text: 'workouts.chooseOwnHelp' } as const);
  const { note, ...shown } = cardOfSomeone(whose, ['data', joined(plan.name, summaryOf(plan, context.locale))], ['effect', effect]);
  return { title: 'workouts.useThisPlan', ...shown, note: joined(plan.name, note) };
});

const sourceOf = async (read: Read, scope: unknown, sourceId: unknown, sourceMemberId: unknown): Promise<{ readonly name: string } | Refusal> => {
  if (scope === 'workout') return read<Workout>('health', 'GetWorkout', { workoutId: String(sourceId) });
  const { active, saved } = await plansOf(read, sourceMemberId);
  return [active, ...saved].find((each) => each?.planId === sourceId) ?? invalid('There is no such workout plan of this person.');
};

export const copyWorkout = card(async (read, { scope, sourceId, sourceMemberId, targetMemberId }, { locale }) => {
  const [source, receiver] = await Promise.all([sourceOf(read, scope, sourceId, sourceMemberId), findMember(read, targetMemberId)]);
  if (isRefusal(source)) return source;
  if (isRefusal(receiver)) return receiver;
  const replaces = scope === 'plan' && (await plansOf(read, targetMemberId)).active;
  const change = joined(receiver.displayName, replaces ? textOf('workouts.copyReplacesPlan', locale) : undefined, receiver.kind === 'dependent' ? textOf('workouts.copyBlankWeights', locale) : undefined);
  return {
    title: 'workouts.copyTitle',
    params: { plan: source.name },
    details: [['change', change], ['effect', { text: 'workouts.copyBody' }]],
    note: receiver.displayName,
    confirm: 'workouts.copy',
    target: { memberId: receiver.memberId, displayName: receiver.displayName },
  };
});

const timeLabel = (at: Date, { caller, locale }: ToolContext): string => new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone: caller.timeZone }).format(at);

/** The plan moves on with it and does not come back when it is deleted, so it is not a simple record to undo. */
export const logWorkoutSession: DescribeDirect = async (args, context, read) => {
  const { locale, caller, now } = context;
  const memberId = String(args.memberId);
  const [whose, workout] = await Promise.all([targetOf(read, context, memberId), read<Workout>('health', 'GetWorkout', { workoutId: String(args.workoutId) })]);
  if (isRefusal(whose)) return whose;
  if (workout.memberId !== memberId) return invalid('It is a workout of someone else.');
  const date = String(args.date);
  const isNow = date === context.today && !args.time;
  const performedAt = isNow ? now : instantOf(date, String(args.time ?? localTime(now, caller.timeZone)), caller.timeZone);
  if (performedAt > now) return invalid('It has not happened yet: the workout has to be of a time up to now.');
  const durationMinutes = Number(args.durationMinutes ?? workout.estimatedMinutes);
  const minutes = textOf('health.durationMinutes', locale, { minutes: String(durationMinutes) });
  const meta = joined(dateLabel(date, context), timeLabel(performedAt, context), minutes);
  return {
    title: 'workouts.logDoneTitle',
    value: joined(workout.name, meta),
    record: `${textOf('workouts.logDoneTitle', locale)}: ${joined(workout.name, dayLabel(date, context))}`,
    ...whose,
    added: { performedAt: performedAt.toISOString(), durationMinutes },
    result: { title: workout.name, meta, link: { destination: 'health.workout', entityId: String(args.workoutId) } },
  };
};
