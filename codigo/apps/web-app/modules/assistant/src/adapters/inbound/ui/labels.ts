// What the ids that come from the service mean on this screen. An id this version does not know is never shown raw.

import { routes } from '@mfp/web-navigation';
import type { CardLink, NoticePart } from '../../../domain/conversation.ts';
import { EN_US, type Texts } from './texts.generated.ts';
import { t } from './texts.ts';

const locale = () => document.documentElement.lang || 'en-US';

/** "1º de janeiro" / "January 1". The date has no time: it is the same day everywhere. */
export const longDay = (date: string): string => day(date, 'long');
const day = (date: string, month: 'long' | '2-digit'): string =>
  new Intl.DateTimeFormat(locale(), { day: month === 'long' ? 'numeric' : '2-digit', month, timeZone: 'UTC' })
    .format(new Date(`${date.slice(0, 10)}T00:00:00Z`))
    .replace(/^1 de /, '1º de ');
/** "Hoje, 13:01", "Ontem, 09:01", "5 dez": in the time of the device. */
export const moment = (instant: string, now = new Date()): string => momentWith(relativeDay, instant, now);
/** The same in the middle of a sentence: "hoje, 13:01", "yesterday, 9:01 AM", "5 dez". */
export const momentInline = (instant: string, now = new Date()): string => momentWith(relativeWord, instant, now);
/** When something ends, also in the middle of a sentence: "amanhã, 12:38". Only here a day may be ahead: a moment of the past seen ahead is a clock that differs. */
export const deadlineInline = (instant: string, now = new Date()): string => momentWith(relativeWord, instant, now, -1);
function momentWith(relative: (daysAgo: number) => string, instant: string, now: Date, furthest = 0): string {
  const at = new Date(instant);
  const midnight = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const daysAgo = Math.round((midnight(now) - midnight(at)) / 86_400_000);
  if (daysAgo > 1 || (furthest < 0 && daysAgo < furthest)) return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(at).replace(' de ', ' ').replace(/\.$/, '');
  const day = relative(Math.max(daysAgo, furthest));
  const time = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(at);
  return `${day}, ${time}`;
}
const relativeWord = (daysAgo: number): string => new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(-daysAgo, 'day');
function relativeDay(daysAgo: number): string {
  const day = relativeWord(daysAgo);
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}`;
}
/** "Hoje" / "Today". */
export const today = (): string => relativeDay(0);
/** "05/12/2026" / "12/05/2026": the day of an instant, in the time of the device. */
export const fullDate = (instant: string): string => new Intl.DateTimeFormat(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(instant));
/** "20/12" / "12/20". */
export const shortDay = (date: string): string => day(date, '2-digit');

export const count = (value: number): string => new Intl.NumberFormat(locale()).format(value);

export function suggestionText(id: string): string | undefined {
  const texts: Readonly<Record<string, string>> = t.assistant.suggestion;
  return Object.hasOwn(texts, id) ? texts[id] : undefined;
}

export function statusText(key: string): string {
  switch (key) {
    case 'assistant.status.reading':
      return t.assistant.status.reading;
    case 'assistant.status.saving':
      return t.assistant.status.saving;
    default:
      return t.assistant.status.thinking;
  }
}

/**
 * Text of a card by its key in the catalog, or `undefined` when this version does not have it. The texts of the cards take one
 * value at most: the name, the date or the period in the title.
 */
export function cardText(key: string, params: Readonly<Record<string, string>> = {}): string | undefined {
  const [group = '', ...steps] = key.split('.');
  let found: unknown = Object.hasOwn(EN_US, group) ? t[group as keyof Texts] : undefined;
  for (const step of steps) {
    if (typeof found !== 'object' || found === null || !Object.hasOwn(found, step)) return undefined;
    found = (found as Readonly<Record<string, unknown>>)[step];
  }
  if (typeof found === 'string') return found;
  return typeof found === 'function' ? (found as (value: string) => string)(Object.values(params)[0] ?? '') : undefined;
}

export interface NoticeText {
  readonly title: string;
  readonly body?: string;
}

export function noticeText({ messageKey, params }: NoticePart): NoticeText {
  const date = params?.date;
  switch (messageKey) {
    case 'assistant.error.failed':
      return { title: t.assistant.error.failed };
    case 'assistant.error.partial':
      return { title: t.assistant.error.partial(params?.item ?? '') };
    case 'assistant.error.permission':
      return { title: t.assistant.error.permission };
    case 'assistant.error.rate':
      return { title: t.assistant.error.rate };
    case 'assistant.attachment.invalid':
      return { title: t.assistant.attachment.invalid };
    case 'assistant.photo.unreadable':
      return { title: t.assistant.photo.unreadable };
    case 'assistant.photo.health':
      return { title: t.assistant.photo.health };
    case 'assistant.attempts.title':
      return { title: t.assistant.attempts.title, body: t.assistant.attempts.body };
    case 'assistant.limit.title':
      return { title: t.assistant.limit.title, ...(date ? { body: t.assistant.limit.body(longDay(date)) } : {}) };
    case 'assistant.paused.title':
      return { title: t.assistant.paused.title, body: date ? t.assistant.paused.bodyUntil(shortDay(date)) : t.assistant.paused.body };
    case 'assistant.attempts.proposal':
      return { title: t.assistant.attempts.proposal };
    case 'assistant.menu.notApplied':
      return { title: t.assistant.menu.notApplied(params?.detail ?? '') };
    case 'assistant.proposal.logFailed':
      return { title: t.assistant.proposal.logFailed };
    case 'assistant.proposal.saveFailedPlan':
      return { title: t.assistant.proposal.saveFailedPlan };
    case 'assistant.workout.stale':
      return { title: t.assistant.workout.stale };
    case 'assistant.workout.limit':
      return { title: t.assistant.workout.limit(params?.max ?? '') };
    case 'assistant.workout.pain':
      return { title: t.assistant.workout.pain };
    case 'assistant.safety.emergency':
      return { title: t.assistant.safety.emergency };
    default:
      return { title: t.assistant.unavailable.title, body: t.assistant.unavailable.body };
  }
}

/** Screen of a destination of the catalog, or `undefined` when the web-app has none: the card then has no "Abrir". */
export function pathOf({ destination, entityId }: CardLink): string | undefined {
  switch (destination) {
    case 'family':
    case 'family.members':
    case 'family.settings':
      return routes.family.root();
    // The preferences of another person are on their profile.
    case 'family.preferences':
      return entityId ? routes.family.member(entityId) : routes.family.preferences();
    case 'family.navigation':
      return routes.navigation.customize();
    case 'assistant.actions':
      return routes.assistant.actions();
    case 'nutrition.menu':
      return entityId ? routes.menu.week(entityId) : routes.menu.root();
    case 'nutrition.shopping':
      return routes.menu.shopping();
    case 'nutrition.diary':
      return routes.diary.root(entityId);
    case 'nutrition.targets':
      return routes.diary.targets(entityId);
    case 'nutrition.food':
      return entityId ? routes.foods.food(entityId) : routes.foods.root();
    case 'nutrition.recipe':
      return entityId ? routes.recipes.recipe(entityId) : routes.recipes.root();
    case 'health.workout':
      return entityId ? routes.workouts.workout(entityId) : routes.workouts.root();
    case 'health.workoutSummary':
      return routes.workouts.summary(entityId);
    case 'health.plan':
      return routes.workouts.root(entityId);
    case 'health.exercise':
      return entityId ? routes.workouts.exercise(entityId) : routes.workouts.exercises();
    case 'health.goal':
      return entityId ? routes.goals.goal(entityId) : routes.goals.root();
    case 'health.progress':
      return entityId ? `${routes.measurements.root()}?member=${encodeURIComponent(entityId)}` : routes.measurements.root();
    default:
      return undefined;
  }
}
