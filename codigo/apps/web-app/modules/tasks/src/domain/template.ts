// A template of the task box (RF-TAR-MODELO-001 to -003): what comes back now and then, without a date and without members.
import type { DayPart } from './board.ts';
import { commonOf, emptyForm, partsOf, recurrenceOf, ruleFields, validate, type FormField, type TaskForm } from './task-form.ts';
import type { Recurrence } from './task.ts';

export interface TemplateContent {
  readonly type: TaskForm['type'];
  readonly title: string;
  readonly icon: string | null;
  readonly description: string | null;
  readonly recurrence: Recurrence | null;
  readonly dayParts: ReadonlyArray<DayPart>;
  /** `HH:MM` that the form suggests, not an instant. */
  readonly localTime: string | null;
}

export interface TaskTemplate extends TemplateContent {
  readonly templateId: string;
  readonly version: number;
}

export type TemplateChanges = Partial<Omit<TemplateContent, 'type'>>;

/** What stays of a form: the end of the repetition is a date, and goes away with it. */
export const templateOf = (form: TaskForm): TemplateContent => {
  const { title, icon = null, description = null } = commonOf(form);
  return { type: form.type, title, icon, description, recurrence: recurrenceOf({ ...form, until: '' }), dayParts: partsOf(form), localTime: form.time || null };
};

/** The form a template fills in: for today, and with nobody chosen. */
export const formOfTemplate = ({ type, title, icon, description, recurrence, dayParts, localTime }: TemplateContent, today: string): TaskForm => ({
  ...emptyForm(type, today, ''),
  memberIds: [],
  title,
  icon,
  description: description ?? '',
  time: localTime ?? '',
  repeats: type === 'routine' || recurrence !== null,
  ...(type === 'routine' && dayParts.length === 0 ? {} : { dayParts }),
  ...ruleFields(recurrence),
});

/** The screen of a template shows neither the members nor the end, which one kept by the assistant may have. */
const NOT_IN_TEMPLATE: ReadonlyArray<FormField> = ['members', 'until'];
export const validateTemplate = (form: TaskForm): ReadonlyArray<FormField> => validate(form).filter((field) => !NOT_IN_TEMPLATE.includes(field));

/** Only what the person changed, so that it goes over what somebody else changed in the meantime. */
export const templateChanges = (before: TaskForm, after: TaskForm): TemplateChanges => {
  const { type: _type, ...old } = templateOf(before);
  const { type: _same, ...now } = templateOf(after);
  return Object.fromEntries(Object.entries(now).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(old[key as keyof typeof old])));
};

/** Two templates may have one title, but the app asks first (RN-TAR-MODELO-002). */
export const isSameTemplate = (a: Pick<TemplateContent, 'type' | 'title'>, b: Pick<TemplateContent, 'type' | 'title'>): boolean => a.type === b.type && a.title.toLowerCase() === b.title.toLowerCase();
