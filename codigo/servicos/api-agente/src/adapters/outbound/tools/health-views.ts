import type { ViewCard } from '../../../domain/conversation.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { EXERCISE_TRAITS, MEASURES } from './card-lines.generated.ts';
import { daysAfter } from './dates.ts';
import { dateLabel, joined, measureLabel, numberLabel, textOf } from './labels.ts';
import type { Read } from './reads.ts';
import { rounded, shownIn, unitsOf, withUnit, type Units } from './units.ts';
import { MAX_ROWS, clipped, ofMember, type BuildView } from './view-card.ts';

interface WorkoutPlan {
  readonly active: { readonly name: string; readonly model: 'weekly' | 'cycle'; readonly days?: ReadonlyArray<{ readonly weekday: string; readonly workoutId: string | null }> } | null;
  readonly next: { readonly weekday?: string | null; readonly position?: number | null; readonly workoutId: string } | null;
}

interface HomeHealth {
  readonly members: ReadonlyArray<{ readonly memberId: string; readonly today: { readonly state: 'no_plan' | 'rest' | 'scheduled' | 'in_progress' | 'done'; readonly workoutId: string | null } }>;
}

interface WorkoutSet {
  readonly reps?: number;
  readonly durationSeconds?: number;
  readonly loadKg?: number;
}

interface Workout {
  readonly name: string;
  readonly estimatedMinutes: number;
  readonly exercises: ReadonlyArray<{ readonly exerciseName: string; readonly logType: string; readonly sets: readonly WorkoutSet[] }>;
}

interface Exercise {
  readonly exerciseId: string;
  readonly name: string;
  readonly primaryMuscles: readonly string[];
  readonly secondaryMuscles: readonly string[];
  readonly equipment: string;
  readonly steps?: readonly string[];
}

interface Progress {
  readonly items: ReadonlyArray<{ readonly measureId?: string | null; readonly performanceName?: string | null; readonly value: number; readonly unit: string; readonly date: string; readonly createdAt: string }>;
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** What a list of sets asks for: "4 × 10 · 40 kg", "4 × 10, 8, 6 · 60 a 80 kg", "3 × 45 s". */
const targetLabel = (sets: readonly WorkoutSet[], logType: string, unit: Units['trainingLoad'], locale: Locale): string => {
  const isTimed = logType === 'duration' || logType === 'distance_duration';
  const asked = sets.flatMap(({ reps, durationSeconds }) => {
    const value = isTimed ? durationSeconds : reps;
    if (value === undefined) return [];
    return [isTimed ? new Intl.NumberFormat(locale, { style: 'unit', unit: 'second', unitDisplay: 'narrow' }).format(value) : String(value)];
  });
  const reps = new Set(asked).size === 1 ? (asked[0] ?? '') : asked.join(', ');
  const loads = sets.flatMap(({ loadKg }) => (loadKg ? [shownIn(loadKg, unit)] : []));
  const count = String(sets.length);
  if (loads.length === 0) return textOf('workouts.targetShort', locale, { sets: count, reps });
  const [min, max] = [Math.min(...loads), Math.max(...loads)];
  const weight = min === max ? withUnit(min, unit, locale) : textOf('workouts.weightRange', locale, { min: numberLabel(min, locale), max: numberLabel(max, locale), unit });
  return textOf('workouts.targetShortWeight', locale, { sets: count, reps, weight });
};

const durationLabel = (minutes: number, locale: Locale): string => {
  const params = { hours: String(Math.floor(minutes / 60)), minutes: String(minutes % 60) };
  if (minutes < 60) return textOf('health.durationMinutes', locale, params);
  return minutes % 60 === 0 ? textOf('health.durationHours', locale, params) : textOf('health.durationHoursMinutes', locale, { ...params, minutes: params.minutes.padStart(2, '0') });
};

/** The workout still to do today. The plan alone does not say it: a cycle has no dates, and the next one of a week can be the same day of the next. */
const workoutOfToday = async ({ next, active }: WorkoutPlan, memberId: string, { member, today }: ToolContext, read: Read): Promise<string | undefined> => {
  if (!next || !active) return undefined;
  if (member.role === 'dependent') {
    // The query of the home is only for adults.
    const isToday = next.weekday === WEEKDAYS[new Date(`${today}T00:00:00Z`).getUTCDay()];
    const hasOtherDays = active.days?.some(({ weekday, workoutId }) => workoutId && weekday !== next.weekday);
    return isToday && hasOtherDays ? next.workoutId : undefined;
  }
  const { members } = await read<HomeHealth>('health', 'GetHomeHealthSummary', { date: today, from: today });
  const day = members.find((each) => each.memberId === memberId)?.today;
  return (day?.state === 'scheduled' || day?.state === 'in_progress') && day.workoutId ? day.workoutId : undefined;
};

export const todaysWorkout: BuildView<WorkoutPlan> = async ({ result, params }, context, read) => {
  const { locale } = context;
  const memberId = String(params.memberId);
  const workoutId = await workoutOfToday(result, memberId, context, read);
  if (!workoutId) return undefined;
  const [{ name, estimatedMinutes, exercises }, { trainingLoad }] = await Promise.all([read<Workout>('health', 'GetWorkout', { workoutId }), unitsOf(read, locale)]);
  const { active, next } = result;
  const day = active?.model === 'cycle' && next?.workoutId === workoutId && typeof next.position === 'number' ? textOf('workouts.dayN', locale, { n: String(next.position + 1) }) : undefined;
  const card: ViewCard = {
    type: 'view_card',
    kind: 'todays_workout',
    title: name,
    subtitle: joined(active?.name, day),
    stats: [
      { labelKey: 'assistant.view.stat.exercises', value: String(exercises.length) },
      { labelKey: 'assistant.view.stat.estimated', value: durationLabel(estimatedMinutes, locale) },
    ],
    rows: exercises.slice(0, MAX_ROWS).map(({ exerciseName, logType, sets }) => ({ title: exerciseName, detail: targetLabel(sets, logType, trainingLoad, locale) })),
    link: { destination: 'health.workout', entityId: workoutId },
    action: { kind: 'start_workout', labelKey: 'assistant.view.startWorkout', entityId: workoutId, state: 'available' },
  };
  return await ofMember(card, memberId, context, read);
};

/** Limits of the contract: "Abrir exercício" shows the rest (DIV-1540). */
const MAX_STEPS = 8;
const MAX_STEP = 240;
const MAX_TAGS = 6;

export const exerciseGuide: BuildView<Exercise> = ({ result }, { locale }) => {
  const { exerciseId, name, primaryMuscles, secondaryMuscles, equipment, steps = [] } = result;
  if (steps.length === 0) return Promise.resolve(undefined);
  const muscles = (ids: readonly string[]): string[] => ids.flatMap((id) => EXERCISE_TRAITS.muscles[id]?.[locale] ?? []);
  const worked = muscles(primaryMuscles).join(', ');
  return Promise.resolve({
    type: 'view_card',
    kind: 'exercise_guide',
    title: name,
    ...(worked ? { subtitle: worked } : {}),
    tags: [...muscles(secondaryMuscles).slice(0, MAX_TAGS - 1), ...(EXERCISE_TRAITS.equipment[equipment] ? [EXERCISE_TRAITS.equipment[equipment][locale]] : [])],
    steps: steps.slice(0, MAX_STEPS).map((step) => clipped(step, MAX_STEP)),
    link: { destination: 'health.exercise', entityId: exerciseId },
  });
};

const TREND_DAYS = 30;

const shownUnit = (unit: string, units: Units): string => {
  if (unit === 'kg') return units.bodyWeight;
  return unit === 'cm' ? units.bodyMeasures : unit;
};

/** "−1,6 kg", "+0,4 kg", "0 kg". */
const changeLabel = (change: number, unit: string, locale: Locale): string => `${change > 0 ? '+' : ''}${withUnit(change, unit, locale)}`.replace('-', '−');

export const measureTrend: BuildView<Progress> = async ({ result, params }, context, read) => {
  const { locale, today } = context;
  const since = daysAfter(today, -TREND_DAYS);
  // The card is always of the last 30 days: another period is for the text.
  const { from, to } = params as { readonly from?: string; readonly to?: string };
  if ((from && from > since) || (to && to < today)) return undefined;
  const entries = result.items.filter(({ date }) => date <= today).toSorted((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
  const last = entries.at(-1);
  if (!last || new Set(entries.map(({ measureId, performanceName, unit }) => measureId ?? `${performanceName} ${unit}`)).size > 1) return undefined;

  // The unit of a performance is free text, even "lb": what was written stays (RN-SAU-PROGRESSO-012).
  const unit = last.measureId ? shownUnit(MEASURES[last.measureId]?.unit ?? last.unit, await unitsOf(read, locale)) : last.unit;
  const amount = (value: number): number => (last.measureId ? shownIn(value, unit) : rounded(value));
  // The last one of each day.
  const series = [...new Map(entries.filter(({ date }) => date >= since).map(({ date, value }) => [date, { date, value }])).values()];
  const [first] = series;
  const hasTrend = first !== undefined && series.length > 1;
  const latest = amount(last.value);
  const memberId = String(params.memberId);
  const card: ViewCard = {
    type: 'view_card',
    kind: 'measure_trend',
    title: measureLabel(last, locale),
    subtitle: hasTrend ? textOf('opsAudit.last30', locale) : dateLabel(last.date, context),
    stats: [
      { labelKey: 'assistant.view.stat.latest', value: withUnit(latest, unit, locale) },
      // Of the values as they are shown, so that the numbers add up.
      ...(hasTrend ? [{ labelKey: 'assistant.view.stat.change', value: changeLabel(rounded(latest - amount(first.value)), unit, locale) }] : []),
    ],
    ...(hasTrend ? { series } : {}),
    link: { destination: 'health.progress', entityId: memberId },
  };
  return await ofMember(card, memberId, context, read);
};
