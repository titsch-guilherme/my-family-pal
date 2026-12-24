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
/** "Hoje, 13:01", "Ontem, 09:01", "5 dez": in the time of the device. */
export function moment(instant: string, now = new Date()): string {
  const at = new Date(instant);
  const midnight = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const daysAgo = Math.round((midnight(now) - midnight(at)) / 86_400_000);
  if (daysAgo > 1) return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(at).replace(' de ', ' ').replace(/\.$/, '');
  const day = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(-Math.max(daysAgo, 0), 'day');
  const time = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(at);
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${time}`;
}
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

/** Text of a confirmation by its key in the catalog, or `undefined` when this version does not have it. */
export function cardText(key: string, params: Readonly<Record<string, string>> = {}): string | undefined {
  const name = params.name ?? '';
  switch (key) {
    case 'assistant.confirm.title.cancelInvite':
      return t.assistant.confirm.title.cancelInvite(name);
    case 'assistant.confirm.title.removeMember':
      return t.assistant.confirm.title.removeMember(name);
    case 'assistant.confirm.title.batch':
      return t.assistant.confirm.title.batch(params.count ?? '');
    case 'assistant.confirm.title.replaceMenu':
      return t.assistant.confirm.title.replaceMenu;
    case 'assistant.confirm.confirm':
      return t.assistant.confirm.confirm;
    case 'assistant.confirm.removeMember':
      return t.assistant.confirm.removeMember(name);
    case 'assistant.confirm.irreversible':
      return t.assistant.confirm.irreversible;
    case 'assistant.confirm.label.who':
      return t.assistant.confirm.label.who;
    case 'assistant.confirm.label.effect':
      return t.assistant.confirm.label.effect;
    case 'assistant.confirm.label.data':
      return t.assistant.confirm.label.data;
    case 'assistant.confirm.label.change':
      return t.assistant.confirm.label.change;
    // Titles of the dialogs of the screens that make the same change.
    case 'adult.promoteTitle':
      return t.adult.promoteTitle(name);
    case 'adult.demoteTitle':
      return t.adult.demoteTitle(name);
    case 'adult.demoteSelfTitle':
      return t.adult.demoteSelfTitle;
    case 'adult.leaveTitle':
      return t.adult.leaveTitle(params.family ?? '');
    case 'adult.leave':
      return t.adult.leave;
    case 'adult.editName':
      return t.adult.editName;
    case 'family.rename':
      return t.family.rename;
    case 'family.addDependent':
      return t.family.addDependent;
    case 'dependent.unlinkTitle':
      return t.dependent.unlinkTitle(name);
    case 'dependent.convertTitle':
      return t.dependent.convertTitle(name);
    case 'dependent.convertConfirm':
      return t.dependent.convertConfirm;
    case 'dependent.removeTitle':
      return t.dependent.removeTitle(name);
    case 'dependent.removeConfirm':
      return t.dependent.removeConfirm;
    case 'nutrition.deleteNamed':
      return t.nutrition.deleteNamed(name);
    case 'progress.deleteTitle':
      return t.progress.deleteTitle(params.date ?? '');
    case 'workouts.deleteTitle':
      return t.workouts.deleteTitle(name);
    default:
      return undefined;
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
    case 'family.settings':
      return routes.family.root();
    case 'assistant.actions':
      return routes.assistant.actions();
    case 'nutrition.menu':
      return routes.menu.root();
    case 'nutrition.diary':
      return routes.diary.root(entityId);
    case 'nutrition.recipe':
      return entityId ? routes.recipes.recipe(entityId) : routes.recipes.root();
    case 'health.workout':
      return entityId ? routes.workouts.workout(entityId) : routes.workouts.root();
    case 'health.plan':
      return routes.workouts.root();
    case 'health.progress':
      return entityId ? `${routes.measurements.root()}?member=${encodeURIComponent(entityId)}` : routes.measurements.root();
    default:
      return undefined;
  }
}
