// What the ids that come from the service mean on this screen. An id this version does not know is never shown raw.

import { routes } from '@mfp/web-navigation';
import type { CardLink, NoticePart } from '../../../domain/conversation.ts';
import { t } from './texts.ts';

const locale = () => document.documentElement.lang || 'en-US';

/** "1º de janeiro" / "January 1". The date has no time: it is the same day everywhere. */
export const longDay = (date: string): string => day(date, 'long');
const day = (date: string, month: 'long' | '2-digit'): string =>
  new Intl.DateTimeFormat(locale(), { day: month === 'long' ? 'numeric' : '2-digit', month, timeZone: 'UTC' })
    .format(new Date(`${date.slice(0, 10)}T00:00:00Z`))
    .replace(/^1 de /, '1º de ');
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
    case 'assistant.attempts.title':
      return { title: t.assistant.attempts.title, body: t.assistant.attempts.body };
    case 'assistant.limit.title':
      return { title: t.assistant.limit.title, ...(date ? { body: t.assistant.limit.body(longDay(date)) } : {}) };
    case 'assistant.paused.title':
      return { title: t.assistant.paused.title, body: date ? t.assistant.paused.bodyUntil(shortDay(date)) : t.assistant.paused.body };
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
      return routes.family.root();
    case 'nutrition.menu':
      return routes.menu.root();
    case 'nutrition.diary':
      return routes.diary.root();
    case 'nutrition.recipe':
      return entityId ? routes.recipes.recipe(entityId) : routes.recipes.root();
    case 'health.workout':
      return entityId ? routes.workouts.workout(entityId) : routes.workouts.root();
    case 'health.plan':
      return routes.workouts.root();
    case 'health.progress':
      return routes.measurements.root();
    default:
      return undefined;
  }
}
