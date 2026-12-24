import {
  activeMember,
  addDays,
  assertAdult,
  assertDate,
  Cycles,
  firstLinks,
  isTimeZone,
  localDateOf,
  type Assignment,
  type DayPart,
  type Recurrence,
  type ScheduledRecurrence,
  type TaskSeries,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { DomainError, ValidationError } from '@mfp/service-kit/errors';
import type { Work } from './work.ts';

/** Active series of a family: what the board of a day can show (contract limit of a list; DEC-1256). */
export const MAX_ACTIVE_TASKS = 500;

interface CommonInput {
  readonly title: string;
  readonly icon?: string;
  readonly description?: string;
  readonly stars?: number;
  readonly durationMinutes?: number;
  readonly saveAsTemplate?: boolean;
}

export interface RoutineInput extends CommonInput {
  readonly memberIds: ReadonlyArray<string>;
  readonly recurrence: ScheduledRecurrence;
  readonly dayParts: ReadonlyArray<DayPart>;
  readonly startDate: string;
}

export interface ChoreInput extends CommonInput {
  readonly assignment: Assignment;
  readonly date?: string;
  readonly time?: string;
  readonly recurrence?: Recurrence;
  readonly reminder?: boolean;
}

export const invalid = (pointer: string, detail: string, message: string) => new ValidationError(message, [{ pointer, detail }]);

export const checkRule = (rule: ScheduledRecurrence, start: string): void => {
  if (rule.until) {
    assertDate(rule.until, '/recurrence/until');
    if (!new Cycles(rule, start).at(0)) {
      throw new DomainError('recurrence-without-dates', 'A repetição termina antes da primeira vez.', 422, [{ pointer: '/recurrence/until', detail: 'before the first date' }]);
    }
  }
};

const UTC_REACH_MS = 14 * 60 * 60 * 1000;

/** The instant has to fall on the date of the task in some zone or, in a repetition, in the zone it was created in. */
export const checkTime = (time: string, date: string, recurrence: Recurrence | null): void => {
  const zone = recurrence?.mode === 'scheduled' ? recurrence.timeZone : undefined;
  if (recurrence?.mode === 'scheduled' && !zone) throw invalid('/recurrence/timeZone', 'required with a time', 'A repetição com hora precisa do fuso do aparelho.');
  if (zone && !isTimeZone(zone)) throw invalid('/recurrence/timeZone', 'invalid time zone', 'Fuso inválido.');
  const instant = Date.parse(time);
  const day = Date.parse(`${date}T00:00:00Z`);
  const onDate = zone ? localDateOf(time, zone) === date : instant >= day - UTC_REACH_MS && instant < Date.parse(`${addDays(date, 1)}T00:00:00Z`) + UTC_REACH_MS;
  if (!onDate) throw new DomainError('time-not-on-date', 'A hora não é do dia da tarefa.', 422, [{ pointer: '/time', detail: 'not on the date' }]);
};

const create = (work: Work, active: number, input: CommonInput, fields: Pick<TaskSeries, 'type' | 'assignment' | 'date' | 'time' | 'dayParts' | 'recurrence' | 'reminder'>): string => {
  if (active >= MAX_ACTIVE_TASKS) throw new DomainError('too-many-tasks', `A família já tem ${MAX_ACTIVE_TASKS} tarefas ativas.`, 422);
  if (input.saveAsTemplate) throw new DomainError('templates-unavailable', 'A caixa de tarefas ainda não está disponível.', 422, [{ pointer: '/saveAsTemplate', detail: 'not available' }]);
  const id = work.ctx.newId();
  const { memberId } = work.actor;
  work.put({
    kind: 'TASK',
    id,
    ...fields,
    title: input.title,
    icon: input.icon ?? null,
    description: input.description || null,
    endsBefore: null,
    chain: fields.recurrence?.mode === 'afterCompletion' && fields.date ? firstLinks(fields, fields.date) : null,
    stars: input.stars ?? 0,
    durationMinutes: input.durationMinutes ?? null,
    finished: false,
    deleted: false,
    memberEnds: {},
    exceptions: {},
    createdBy: memberId,
    createdAt: work.now,
    updatedBy: memberId,
    updatedAt: work.now,
  });
  const { assignment, type } = fields;
  work.emit('TaskCreated', { seriesId: id, type, memberIds: assignment.kind === 'open' ? [] : assignment.memberIds, open: assignment.kind === 'open' }, id);
  return id;
};

/** RF-TAR-ROTINA-001, -003. @param active series the family already has. */
export const createRoutine = (work: Work, active: number, input: RoutineInput): string => {
  assertAdult(work.actor);
  for (const id of input.memberIds) activeMember(work.directory, id);
  assertDate(input.startDate, '/startDate');
  checkRule(input.recurrence, input.startDate);
  return create(work, active, input, {
    type: 'routine',
    assignment: { kind: 'members', memberIds: input.memberIds },
    date: input.startDate,
    time: null,
    dayParts: input.dayParts,
    recurrence: input.recurrence,
    reminder: false,
  });
};

type ChoreDates = {
  readonly assignment: Assignment;
  readonly date: string | null;
  readonly time: string | null;
  readonly recurrence: Recurrence | null;
  readonly reminder: boolean | undefined;
};

/** Rules between the fields of a chore, on a new one and on an edited one. */
export const checkChore = ({ assignment, date, time, recurrence, reminder }: ChoreDates): void => {
  // `dependentRequired` of the contract (draft 2020-12): the validator of the route is draft-07 and does not know it.
  if (!date && time) throw invalid('/date', 'required with a time', 'A hora só existe com data.');
  if (!date && recurrence) throw invalid('/date', 'required with a repetition', 'A tarefa que se repete precisa de data.');
  if (!time && reminder !== undefined) throw invalid('/time', 'required with a reminder', 'O lembrete só existe com hora.');
  if (assignment.kind === 'rotation' && !recurrence) throw invalid('/recurrence', 'required with a rotation', 'O revezamento só existe em tarefa que se repete.');
  if (date) assertDate(date, '/date');
  if (date && recurrence?.mode === 'scheduled') {
    if (!time && recurrence.timeZone) throw invalid('/recurrence/timeZone', 'only with a time', 'O fuso só existe na repetição com hora.');
    checkRule(recurrence, date);
  }
  if (date && time) checkTime(time, date, recurrence);
};

/** RF-TAR-CHORE-001, -004 to -007. @param active series the family already has. */
export const createChore = (work: Work, active: number, input: ChoreInput): string => {
  assertAdult(work.actor);
  const { assignment, reminder } = input;
  const [date, time, recurrence] = [input.date ?? null, input.time ?? null, input.recurrence ?? null];
  if (assignment.kind !== 'open') for (const id of assignment.memberIds) activeMember(work.directory, id);
  checkChore({ assignment, date, time, recurrence, reminder });
  return create(work, active, input, {
    type: 'chore',
    assignment,
    date,
    time: time ? new Date(time).toISOString() : null,
    dayParts: [],
    recurrence,
    reminder: time ? (reminder ?? true) : false,
  });
};
