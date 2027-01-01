// The task box of the family (RF-TAR-MODELO-001 to -003): a template has no date and no members, and what happens to it
// never changes a task (RN-TAR-MODELO-001, -003).
import { assertAdult, localTimeOf, type DayPart, type Recurrence, type TaskSeries, type TaskTemplate, type TaskType } from '@mfp/servico-tarefas-e-calendario-shared';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { invalid } from './tasks.ts';
import type { Work } from './work.ts';

/** RN-TAR-MODELO-004. */
export const MAX_TEMPLATES = 100;

export interface TemplateInput {
  readonly type: TaskType;
  readonly title: string;
  readonly icon?: string | null;
  readonly description?: string | null;
  readonly recurrence?: Recurrence | null;
  readonly dayParts?: ReadonlyArray<DayPart>;
  readonly localTime?: string | null;
}

export interface SaveTemplateInput {
  readonly seriesId?: string;
  readonly template?: TemplateInput;
  readonly replaceTemplateId?: string;
  readonly allowDuplicate?: boolean;
}

export interface UpdateTemplateInput {
  readonly templateId: string;
  readonly changes: Partial<TemplateInput>;
  readonly expectedVersion: number;
}

type Content = Pick<TaskTemplate, 'type' | 'title' | 'icon' | 'description' | 'recurrence' | 'dayParts' | 'localTime'>;

const find = (work: Work, id: string): TaskTemplate => {
  const template = work.get('TEMPLATE', id);
  if (!template || template.deleted) throw new NotFoundError('Este modelo não está mais na caixa de tarefas.', 'template-not-found');
  return template;
};

const contentOf = ({ type, title, icon, description, recurrence, dayParts, localTime }: TemplateInput): Content => ({
  type,
  title,
  icon: icon ?? null,
  description: description || null,
  recurrence: recurrence ?? null,
  dayParts: dayParts ?? [],
  localTime: localTime ?? null,
});

const check = ({ type, recurrence, dayParts, localTime }: Content): void => {
  if (type === 'routine') {
    if (localTime) throw invalid('/localTime', 'only in a chore', 'A rotina tem parte do dia, não hora.');
    if (recurrence && !(recurrence.mode === 'scheduled' && (recurrence.frequency === 'daily' || recurrence.frequency === 'weekly'))) {
      throw invalid('/recurrence', 'daily or weekly in a routine', 'A rotina se repete por dia ou por semana.');
    }
  } else if (dayParts.length > 0) throw invalid('/dayParts', 'only in a routine', 'A parte do dia só existe na rotina.');
  // Whoever creates the task chooses the end (TAR-P-26).
  if (recurrence?.mode === 'scheduled' && recurrence.until) throw invalid('/recurrence/until', 'not in a template', 'O modelo não guarda a data em que a repetição termina.');
};

/**
 * What a task leaves in the box: its repetition without the end, which is a date, and without the zone. The hour is
 * known only with the zone of the repetition; an instant alone does not say what the clock showed.
 */
export const contentOfTask = ({ type, title, icon, description, recurrence, dayParts, time }: Pick<TaskSeries, Exclude<keyof Content, 'localTime'> | 'time'>): Content => {
  if (recurrence?.mode !== 'scheduled') return { type, title, icon, description, recurrence, dayParts, localTime: null };
  const { until: _until, timeZone, ...rule } = recurrence;
  return { type, title, icon, description, recurrence: rule, dayParts, localTime: time && timeZone ? localTimeOf(time, timeZone) : null };
};

/** Writes a template: a new one, or over `before`. */
export const store = (work: Work, content: Content, before?: TaskTemplate): string => {
  const { now, actor } = work;
  const id = before?.id ?? work.ctx.newId();
  work.put({ kind: 'TEMPLATE', id, ...content, deleted: false, createdBy: before?.createdBy ?? actor.memberId, createdAt: before?.createdAt ?? now, updatedBy: actor.memberId, updatedAt: now });
  work.emit('TaskTemplateSaved', { templateId: id }, id);
  return id;
};

const sameTitle = (a: string, b: string) => a.toLocaleLowerCase('pt-BR') === b.toLocaleLowerCase('pt-BR');

/** RF-TAR-MODELO-001. @param box the templates of the family. */
export const saveTemplate = (work: Work, box: ReadonlyArray<TaskTemplate>, input: SaveTemplateInput): string => {
  assertAdult(work.actor);
  const { seriesId, template, replaceTemplateId, allowDuplicate } = input;
  const series = seriesId ? work.get('TASK', seriesId) : undefined;
  if (seriesId && (!series || series.deleted)) throw new NotFoundError('Esta tarefa não existe mais.', 'task-not-found');
  const content = series ? contentOfTask(series) : contentOf(template as TemplateInput);
  check(content);
  if (replaceTemplateId) return store(work, content, find(work, replaceTemplateId));
  if (!allowDuplicate && box.some((t) => t.type === content.type && sameTitle(t.title, content.title))) {
    throw new ConflictError('A caixa de tarefas já tem um modelo com este título.', 'template-exists');
  }
  if (box.length >= MAX_TEMPLATES) throw new DomainError('too-many-templates', `A caixa de tarefas já tem ${MAX_TEMPLATES} modelos.`, 422);
  return store(work, content);
};

const withoutEnd = (rule: Recurrence | null): Recurrence | null => {
  if (rule?.mode !== 'scheduled') return rule;
  const { until: _until, ...rest } = rule;
  return rest;
};

/** RF-TAR-MODELO-003. A template goes on being of the same type. */
export const updateTemplate = (work: Work, { templateId, changes, expectedVersion }: UpdateTemplateInput): void => {
  assertAdult(work.actor);
  const before = find(work, templateId);
  if (before.version !== expectedVersion) throw new ConflictError('O modelo mudou enquanto era editado. Abra de novo para ver como ficou.', 'version-conflict');
  if (changes.type && changes.type !== before.type) throw invalid('/changes/type', 'cannot change', 'O tipo de um modelo não muda.');
  // One kept with an end before that was refused is changed all the same, and loses it.
  const content = contentOf({ ...before, recurrence: withoutEnd(before.recurrence), ...changes });
  check(content);
  store(work, content, before);
};

/** RF-TAR-MODELO-003 C02: only the id and the version stay, so that a late copy does not bring it back. */
export const deleteTemplate = (work: Work, templateId: string): void => {
  assertAdult(work.actor);
  const before = find(work, templateId);
  work.put({ ...before, title: '', icon: null, description: null, recurrence: null, dayParts: [], localTime: null, deleted: true, updatedBy: work.actor.memberId, updatedAt: work.now });
  work.emit('TaskTemplateDeleted', { templateId }, templateId);
};
