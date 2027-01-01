// In-memory TasksGateway of the local build and the tests: the family of the canonical sample data
// (01-requisitos-funcionais/_artefatos/dados-de-exemplo/08-tarefas-e-calendario.json; "today" is Tuesday 8 Dec 2026).
// Synthetic data only.

import type { BoardContext, BoardDay, DayPart, Member, Occurrence, OccurrenceState } from '../../domain/board.ts';
import { findOccurrence, isCorrectable, marked, unmarked, withOccurrence } from '../../domain/board.ts';
import type { HabitDayState } from '../../domain/habit.ts';
import type { FoundTask } from '../../domain/search.ts';
import { emptyForm, firstDates, formOf } from '../../domain/task-form.ts';
import { createFakeStars, createFakeStarsState, type FakeStarsState } from './fake-stars.ts';
import { WEEKDAYS, type NewChore, type Recurrence, type TaskDetail } from '../../domain/task.ts';
import { isSameTemplate, type TaskTemplate, type TemplateContent } from '../../domain/template.ts';
import { TaskRefusedError, type TasksGateway } from '../../domain/tasks-gateway.ts';

export const FAKE_TODAY = '2026-12-08';
const YESTERDAY = '2026-12-07';
const TOMORROW = '2026-12-09';

/**
 * Cases of the sample data: `today`, nothing yet, Guilherme one task away from a complete day, a reward Theo asked for,
 * Marina below zero, somebody who takes a task first, a first load that goes on, the Friday of the same week (a new cycle
 * of the rubbish), what Marina does while the form is open (deletes or changes the task), a routine of two people, a box that
 * already has the task or no room, a habit that starts again after blank days, stars spent on another device, and Theo's own account: as it is, with a request that waits and with one that was declined.
 */
export type FakeCase = 'today' | 'empty' | 'almostDone' | 'allDone' | 'request' | 'negative' | 'taken' | 'loading' | 'newCycle' | 'deleted' | 'changed' | 'shared' | 'inBox' | 'fullBox' | 'restart' | 'spent' | 'dependent' | 'waiting' | 'declined';
const isTheo = (which: FakeCase) => which === 'dependent' || which === 'waiting' || which === 'declined';

const MEMBERS: ReadonlyArray<Member> = [
  { memberId: 'guilherme', displayName: 'Guilherme' },
  { memberId: 'marina', displayName: 'Marina' },
  { memberId: 'theo', displayName: 'Theo' },
  { memberId: 'lia', displayName: 'Lia' },
];

/** An hour of December 2026 where the device is: the example shows the same one in any time zone. */
const at = (day: number, time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(2026, 11, day, hours, minutes).toISOString();
};

type Extra = Partial<Pick<Occurrence, 'state' | 'stars' | 'durationMinutes' | 'time' | 'recurring' | 'date'>>;

const occurrence = (day: string, memberId: string | null, id: string, title: string, icon: string, dayPart: DayPart | null, extra: Extra = {}): Occurrence => {
  const date = extra.date === undefined ? day : extra.date;
  const state: OccurrenceState = extra.state ?? 'todo';
  return {
    occurrenceKey: `s-${id}:${date ?? 'no-date'}:${memberId ?? 'open'}${dayPart ? `:${dayPart}` : ''}`,
    seriesId: `s-${id}`,
    type: dayPart ? 'routine' : 'chore',
    title,
    icon,
    date,
    originalDate: date,
    time: null,
    dayPart,
    memberId,
    open: memberId === null,
    recurring: dayPart !== null,
    stars: 0,
    durationMinutes: null,
    ...extra,
    state,
    // Marina marks the coffee of Guilherme.
    completion: state === 'done' && memberId ? { countsFor: memberId, markedBy: id === 'cafe' ? 'marina' : memberId, completedAt: at(Number(day.slice(8)), '07:12'), date: day } : null,
    // A routine cannot be done before its day.
    canChange: !(dayPart && day > FAKE_TODAY),
  };
};

type Row = readonly [memberId: string | null, id: string, title: string, icon: string, part: DayPart | null, extra?: Extra];

const DAYS: Readonly<Record<string, ReadonlyArray<Row>>> = {
  [FAKE_TODAY]: [
    [null, 'regar', 'Regar as plantas', 'plant', null, { stars: 3, recurring: true }],
    [null, 'encomenda', 'Buscar a encomenda na portaria', 'package', null],
    ['guilherme', 'carro', 'Levar o carro à revisão', 'car', null, { state: 'pending', date: YESTERDAY }],
    ['guilherme', 'lixo', 'Levar o lixo', 'trash', null, { time: at(8, '18:30'), recurring: true }],
    ['guilherme', 'porta', 'Consertar a porta', 'repair', null, { date: null }],
    ['guilherme', 'cafe', 'Café', 'coffee', 'morning', { state: 'done' }],
    ['guilherme', 'treinar', 'Treinar', 'gym', 'morning', { durationMinutes: 45 }],
    ['guilherme', 'fio', 'Fio dental', 'tooth', 'evening'],
    ['marina', 'banheiro', 'Lavar o banheiro', 'cleaning', null, { recurring: true }],
    ['marina', 'devocional', 'Devocional', 'book', 'morning', { state: 'done' }],
    ['marina', 'racao', 'Colocar ração', 'pet', 'morning', { state: 'done' }],
    ['marina', 'racao', 'Colocar ração', 'pet', 'evening'],
    ['marina', 'ingles', 'Estudar inglês', 'speech', 'evening', { durationMinutes: 20 }],
    ['theo', 'quarto', 'Arrumar o quarto', 'bed', null, { stars: 2, recurring: true }],
    ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'morning', { state: 'done', durationMinutes: 2 }],
    ['theo', 'licao', 'Lição de casa', 'book', 'afternoon', { stars: 2, durationMinutes: 30 }],
    ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'evening', { durationMinutes: 2 }],
    ['lia', 'cama', 'Arrumar a cama', 'bed', 'morning', { state: 'done', stars: 2 }],
    ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'morning', { state: 'done', durationMinutes: 2 }],
    ['lia', 'brinquedos', 'Guardar os brinquedos', 'toys', 'afternoon', { stars: 1 }],
    ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'evening', { durationMinutes: 2 }],
  ],
  [TOMORROW]: [
    [null, 'frango', 'Descongelar o frango', 'food', null, { time: at(9, '08:00') }],
    ['guilherme', 'cafe', 'Café', 'coffee', 'morning'],
    ['guilherme', 'treinar', 'Treinar', 'gym', 'morning', { durationMinutes: 45 }],
    ['guilherme', 'fio', 'Fio dental', 'tooth', 'evening'],
    ['marina', 'louca', 'Lavar a louça', 'cleaning', null, { recurring: true }],
    ['marina', 'devocional', 'Devocional', 'book', 'morning'],
    ['marina', 'racao', 'Colocar ração', 'pet', 'morning'],
    ['marina', 'racao', 'Colocar ração', 'pet', 'evening'],
    ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'morning'],
    ['theo', 'licao', 'Lição de casa', 'book', 'afternoon', { stars: 2 }],
    ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'evening'],
    ['lia', 'cama', 'Arrumar a cama', 'bed', 'morning', { stars: 2 }],
    ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'morning'],
    ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'evening'],
  ],
  [YESTERDAY]: [
    ['guilherme', 'carro', 'Levar o carro à revisão', 'car', null],
    ['guilherme', 'luz', 'Pagar a conta de luz', 'note', null, { state: 'done' }],
    ['guilherme', 'cafe', 'Café', 'coffee', 'morning', { state: 'done' }],
    ['guilherme', 'treinar', 'Treinar', 'gym', 'morning', { state: 'done' }],
    ['guilherme', 'fio', 'Fio dental', 'tooth', 'evening', { state: 'blank' }],
    ['marina', 'devocional', 'Devocional', 'book', 'morning', { state: 'done' }],
    ['marina', 'racao', 'Colocar ração', 'pet', 'morning', { state: 'done' }],
    ['marina', 'racao', 'Colocar ração', 'pet', 'evening', { state: 'done' }],
    ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'morning', { state: 'done' }],
    ['theo', 'licao', 'Lição de casa', 'book', 'afternoon', { state: 'done', stars: 2 }],
    ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'evening', { state: 'done' }],
    ['lia', 'cama', 'Arrumar a cama', 'bed', 'morning', { state: 'done', stars: 2 }],
    ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'evening', { state: 'done' }],
  ],
};

const RULES: Readonly<Record<string, Recurrence>> = {
  's-lixo': { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU', 'FR'] },
  's-regar': { mode: 'scheduled', frequency: 'daily', interval: 3 },
  's-ingles': { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU', 'TH'] },
  's-banheiro': { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU'] },
};
/** Days left blank before the example week, and the record, by routine; the others were all done. */
const HABITS: Readonly<Record<string, { readonly blank: ReadonlyArray<string>; readonly record: number }>> = {
  's-devocional': { blank: ['2026-12-01', '2026-11-30', '2026-11-22', '2026-11-09', '2026-11-08'], record: 24 },
  's-treinar': { blank: ['2026-12-02'], record: 12 },
  's-ingles': { blank: ['2026-11-26'], record: 9 },
  's-dentes': { blank: ['2026-12-01', '2026-12-03'], record: 10 },
};
/** The case `restart`: the days before today of the same routines. */
const RESTART: Readonly<Record<string, HabitDayState>> = { '2026-12-01': 'done', '2026-12-04': 'skipped', '2026-12-05': 'blank', '2026-12-06': 'blank', '2026-12-07': 'blank' };
/** A task created on this page load. */
const isNew = (seriesId: string): boolean => /^s-n-\d+$/.test(seriesId);

/** What SearchTasks says of the tasks of the example data, besides those on the board of today and tomorrow. */
const FOUND: ReadonlyArray<FoundTask> = [
  { seriesId: 's-louca', occurrenceKey: 's-louca:2026-12-09:marina', type: 'chore', title: 'Lavar a louça', icon: 'cleaning', assignment: { kind: 'rotation', memberIds: ['guilherme', 'marina'] }, nextDate: TOMORROW },
  { seriesId: 's-maos', occurrenceKey: 's-maos:2026-12-08:theo:afternoon', type: 'routine', title: 'Lavar as mãos antes de comer', icon: 'cleaning', assignment: { kind: 'members', memberIds: ['theo', 'lia'] }, nextDate: FAKE_TODAY },
];
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const chore: TemplateContent = { type: 'chore', title: '', icon: null, description: null, recurrence: null, dayParts: [], localTime: null };
const routine: TemplateContent = { ...chore, type: 'routine', recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 } };
/** The task box of the prototype CaixaTarefas. */
const BOX: ReadonlyArray<TemplateContent> = [
  { ...chore, title: 'Preparar a mala da escola', icon: 'shopping', description: 'Conferir a agenda e a garrafa de água.', recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['SU', 'MO', 'TU', 'WE', 'TH'] }, localTime: '20:00' },
  { ...chore, title: 'Faxina de verão', icon: 'cleaning' },
  { ...chore, title: 'Limpar a geladeira', icon: 'cleaning', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'last', weekday: 'TU' } },
  { ...routine, title: 'Escovar os dentes', icon: 'tooth', dayParts: ['morning', 'evening'] },
  { ...chore, title: 'Dar banho no cachorro', icon: 'pet', recurrence: { mode: 'afterCompletion', delay: { unit: 'day', interval: 30 } } },
  { ...routine, title: 'Ler antes de dormir', icon: 'moon', dayParts: ['evening'] },
];
const TEMPLATES: ReadonlyArray<TaskTemplate> = BOX.map((template, i) => ({ ...template, templateId: `m-${i + 1}`, version: 1 }));
const MAX_TEMPLATES = 100;

const DONE: Extra = { state: 'done' };
/** The routines of a day like any other. */
const routines = (extra: Extra = {}): ReadonlyArray<Row> => [
  ['guilherme', 'cafe', 'Café', 'coffee', 'morning', extra],
  ['guilherme', 'treinar', 'Treinar', 'gym', 'morning', extra],
  ['marina', 'devocional', 'Devocional', 'book', 'morning', extra],
  ['marina', 'racao', 'Colocar ração', 'pet', 'morning', extra],
  ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'morning', extra],
  ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'evening', extra],
  ['lia', 'cama', 'Arrumar a cama', 'bed', 'morning', { ...extra, stars: 2 }],
  ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'evening', extra],
];
/** The other days of the example week. */
const REST_OF_WEEK: Readonly<Record<string, ReadonlyArray<Row>>> = {
  '2026-12-06': [...routines(DONE), ['marina', 'racao', 'Colocar ração', 'pet', 'evening', DONE]],
  '2026-12-10': [
    ['guilherme', 'louca', 'Lavar a louça', 'cleaning', null, { recurring: true }],
    ...routines(),
    ['marina', 'ingles', 'Estudar inglês', 'speech', 'evening'],
    ['theo', 'licao', 'Lição de casa', 'book', 'afternoon', { stars: 2 }],
  ],
  '2026-12-11': [
    [null, 'regar', 'Regar as plantas', 'plant', null, { stars: 3, recurring: true }],
    ['guilherme', 'lixo', 'Levar o lixo', 'trash', null, { time: at(11, '18:30'), recurring: true }],
    ['marina', 'louca', 'Lavar a louça', 'cleaning', null, { recurring: true }],
    ...routines(),
    ['theo', 'licao', 'Lição de casa', 'book', 'afternoon', { stars: 2 }],
  ],
  '2026-12-12': [['theo', 'quarto', 'Arrumar o quarto', 'bed', null, { stars: 2, recurring: true }], ...routines()],
};

/** The Friday as it goes: Tuesday's rubbish is not here, because its next cycle started. */
const NEW_CYCLE = '2026-12-11';
const NEW_CYCLE_ROWS: ReadonlyArray<Row> = [
  ['guilherme', 'carro', 'Levar o carro à revisão', 'car', null, { state: 'pending', date: YESTERDAY }],
  ['guilherme', 'lixo', 'Levar o lixo', 'trash', null, { time: at(11, '18:30'), recurring: true }],
  ['guilherme', 'cafe', 'Café', 'coffee', 'morning', DONE],
  ['guilherme', 'treinar', 'Treinar', 'gym', 'morning', { durationMinutes: 45 }],
  ['marina', 'louca', 'Lavar a louça', 'cleaning', null, { recurring: true }],
  ['marina', 'devocional', 'Devocional', 'book', 'morning', DONE],
  ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'morning', { state: 'done', durationMinutes: 2 }],
  ['theo', 'licao', 'Lição de casa', 'book', 'afternoon', { stars: 2, durationMinutes: 30 }],
  ['theo', 'dentes', 'Escovar os dentes', 'tooth', 'evening', { durationMinutes: 2 }],
  ['lia', 'cama', 'Arrumar a cama', 'bed', 'morning', { state: 'done', stars: 2 }],
  ['lia', 'dentes', 'Escovar os dentes', 'tooth', 'evening', { durationMinutes: 2 }],
];

const boardOf = (date: string, which: FakeCase): BoardDay => {
  const rows = which === 'empty' ? [] : which === 'newCycle' && date === NEW_CYCLE ? NEW_CYCLE_ROWS : (DAYS[date] ?? REST_OF_WEEK[date] ?? []);
  const all = rows.map(([memberId, id, title, icon, part, extra]) => ({
    ...occurrence(date, memberId, id, title, icon, part, extra),
    ...(which === 'newCycle' && date <= NEW_CYCLE ? { canChange: true } : {}),
  }));
  const finished = which === 'allDone' || which === 'almostDone';
  const members = MEMBERS.filter((m) => !isTheo(which) || m.memberId === 'theo').map(({ memberId }) => ({
    memberId,
    progress: { done: 0, total: 0 },
    occurrences: all.filter((o) => o.memberId === memberId),
  }));
  let day: BoardDay = { date, open: all.filter((o) => o.memberId === null), members };
  for (const o of members.flatMap((m) => m.occurrences)) {
    const done = finished && date === FAKE_TODAY && o.memberId === 'guilherme' && !(which === 'almostDone' && o.seriesId === 's-fio');
    // Same counting as after a mark, so the progress is never written by hand.
    day = withOccurrence(day, done && o.state !== 'done' ? marked(o, 'guilherme', date, new Date(2026, 11, 8, 9, 40)) : o);
  }
  return day;
};

/** The day with the progress of every group counted again. */
const counted = (day: BoardDay): BoardDay => ({
  ...day,
  members: day.members.map((m) => {
    const [first] = m.occurrences;
    return first ? (withOccurrence(day, first).members.find((x) => x.memberId === m.memberId) ?? m) : { ...m, progress: { done: 0, total: 0 } };
  }),
});

export interface FakeTasksState {
  readonly context: BoardContext;
  readonly days: Map<string, BoardDay>;
  /** What was created, changed and deleted, applied to every day that is read. */
  readonly edits: Array<(day: BoardDay) => BoardDay>;
  /** Version of each task that was changed; the others are at 1. */
  readonly versions: Map<string, number>;
  readonly templates: Map<string, TaskTemplate>;
  readonly stars: FakeStarsState;
  readonly which: FakeCase;
}

const boxOf = (which: FakeCase): ReadonlyArray<TaskTemplate> => {
  if (which === 'empty') return [];
  if (which === 'inBox') return [...TEMPLATES, { ...chore, title: 'Levar o lixo', icon: 'trash', templateId: 'm-lixo', version: 1 }];
  if (which === 'fullBox') return Array.from({ length: MAX_TEMPLATES }, (_, i) => ({ ...chore, title: `Modelo ${i + 1}`, icon: 'cleaning', templateId: `m-${i + 1}`, version: 1 }));
  return TEMPLATES;
};

export const createFakeTasksState = (which: FakeCase = 'today'): FakeTasksState => ({
  context: { familyId: 'familia-guilherme', familyName: 'Família de Guilherme', memberId: isTheo(which) ? 'theo' : 'guilherme', isAdult: !isTheo(which), members: MEMBERS },
  days: new Map(),
  edits: [],
  versions: new Map(),
  templates: new Map(boxOf(which).map((template) => [template.templateId, template])),
  stars: createFakeStarsState({ empty: which === 'empty', negative: which === 'negative', spent: which === 'spent', request: which === 'request' || which === 'waiting' ? 'waiting' : which === 'declined' ? 'declined' : null }),
  which,
});

export function createFakeTasksGateway(state: FakeTasksState = createFakeTasksState(), now: () => Date = () => new Date(2026, 11, 8, 9, 40), latencyMs = 0): TasksGateway {
  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, latencyMs));
  const dayAt = (date: string): BoardDay => {
    const day = state.days.get(date) ?? state.edits.reduce((d, edit) => edit(d), boardOf(date, state.which));
    state.days.set(date, day);
    return day;
  };
  const edit = (to: (day: BoardDay) => BoardDay) => {
    state.edits.push(to);
    for (const [date, day] of state.days) state.days.set(date, to(day));
  };
  /** Every occurrence through `to`; `null` takes it out of the day. */
  const eachOccurrence = (to: (o: Occurrence, date: string) => Occurrence | null) =>
    edit((day) => {
      const through = (list: ReadonlyArray<Occurrence>) => list.flatMap((o) => to(o, day.date) ?? []);
      return counted({ ...day, open: through(day.open), members: day.members.map((m) => ({ ...m, occurrences: through(m.occurrences) })) });
    });
  let created = 0;
  /** The case `changed`: what Marina saved while the form was open. */
  let hers = false;
  const create = (task: Omit<NewChore, 'date'> & { readonly date?: string; readonly dayParts?: ReadonlyArray<DayPart> }) => {
    created += 1;
    const { assignment, recurrence, dayParts = [], date } = task;
    const detail: TaskDetail = {
      seriesId: `n-${created}`,
      type: dayParts.length > 0 ? 'routine' : 'chore',
      title: task.title,
      icon: task.icon ?? null,
      description: task.description ?? null,
      assignment,
      date: date ?? null,
      time: task.time ?? null,
      dayParts,
      recurrence: recurrence ?? null,
      reminder: task.reminder ?? false,
      stars: task.stars ?? 0,
      durationMinutes: task.durationMinutes ?? null,
      occurrence: null,
      updatedBy: state.context.memberId,
      version: 1,
    };
    const form = date ? { ...formOf(detail, date), until: '' } : emptyForm('chore', FAKE_TODAY, '');
    edit((day) => {
      const dates = !date ? [day.date] : recurrence?.mode === 'scheduled' ? firstDates({ ...form, until: day.date }, 400) : [date];
      const turn = dates.indexOf(day.date);
      if (turn < 0) return day;
      const who = assignment.kind === 'open' ? [null] : assignment.kind === 'rotation' ? [assignment.memberIds[turn % assignment.memberIds.length] ?? null] : assignment.memberIds;
      const added = who.flatMap((memberId) =>
        (dayParts.length > 0 ? dayParts : [null]).map((part) =>
          occurrence(day.date, memberId, detail.seriesId.replace(/^s-/, ''), detail.title, detail.icon ?? '', part, {
            date: date ? day.date : null,
            stars: detail.stars,
            durationMinutes: detail.durationMinutes,
            time: detail.time,
            recurring: recurrence !== undefined,
          }),
        ),
      );
      return counted({
        ...day,
        open: [...day.open, ...added.filter((o) => o.memberId === null)],
        members: day.members.map((m) => ({ ...m, occurrences: [...m.occurrences, ...added.filter((o) => o.memberId === m.memberId)] })),
      });
    });
  };
  const change = (key: string, date: string, to: (o: Occurrence) => Occurrence) => {
    const day = dayAt(date);
    const o = findOccurrence(day, key);
    if (o) state.days.set(date, withOccurrence(day, to(o)));
  };
  /** Changes an occurrence of today, whose group may change with it. */
  const changeToday = (key: string, today: string, to: (o: Occurrence) => Occurrence): Occurrence => {
    const day = dayAt(today);
    const o = findOccurrence(day, key);
    if (!o) throw new Error('occurrence-not-found');
    const next = to(o);
    if (next.memberId === o.memberId) state.days.set(today, withOccurrence(day, next));
    else {
      const without = (list: ReadonlyArray<Occurrence>) => list.filter((x) => x.occurrenceKey !== key);
      const members = day.members.map((m) => ({ ...m, occurrences: m.memberId === next.memberId ? [...without(m.occurrences), next] : without(m.occurrences) }));
      let moved: BoardDay = { ...day, open: next.memberId === null ? [...without(day.open), next] : without(day.open), members };
      // Counts the progress of the two groups again.
      for (const m of members) if (m.occurrences[0]) moved = withOccurrence(moved, m.occurrences[0]);
      state.days.set(today, moved);
    }
    return next;
  };
  const stars = createFakeStars(state.stars, state.context, now);
  return {
    ...stars.gateway(wait),
    async getContext() {
      await wait();
      return state.context;
    },
    async getBoard({ from, days, today }) {
      await (state.which === 'loading' ? new Promise<never>(() => {}) : wait());
      return Array.from({ length: days }, (_, i) => {
        const date = new Date(`${from}T00:00:00Z`);
        date.setUTCDate(date.getUTCDate() + i);
        const day = dayAt(date.toISOString().slice(0, 10));
        // Older than the days that can be corrected: read only (RN-TAR-QUADRO-011).
        return day.date < today && !isCorrectable(day.date, today)
          ? { ...day, members: day.members.map((m) => ({ ...m, occurrences: m.occurrences.map((o) => ({ ...o, canChange: false })) })) }
          : day;
      });
    },
    async getTask({ seriesId, occurrenceKey, today }) {
      await wait();
      const planned = occurrenceKey?.split(':')[1] ?? '';
      // The page can open straight on the form, with no day read yet; a pending one is on the day of today.
      const inDay = (day: BoardDay) => (occurrenceKey ? findOccurrence(day, occurrenceKey) : [...day.open, ...day.members.flatMap((m) => m.occurrences)].find((x) => x.seriesId === seriesId));
      const o = [dayAt(today), ...(/^\d/.test(planned) ? [dayAt(planned)] : [])].map(inDay).find(Boolean);
      if (!o) throw new TaskRefusedError('gone');
      const recurrence = RULES[seriesId] ?? (o.type === 'routine' ? ({ mode: 'scheduled', frequency: 'daily', interval: 1 } as const) : null);
      const family = dayAt(o.date && o.date > today ? o.date : today);
      const all = [...family.open, ...family.members.flatMap((m) => m.occurrences)].filter((x) => x.seriesId === seriesId);
      const memberIds = [...new Set(all.flatMap((x) => x.memberId ?? []))];
      return {
        seriesId,
        type: o.type,
        title: o.title,
        icon: o.icon,
        description: null,
        assignment: o.open ? { kind: 'open' } : { kind: 'members', memberIds: state.which === 'shared' ? ['guilherme', 'marina'] : memberIds.length > 0 ? memberIds : [o.memberId ?? state.context.memberId] },
        date: o.date,
        time: hers ? at(8, '19:00') : o.time,
        dayParts: state.which === 'shared' ? ['morning'] : [...new Set(all.filter((x) => x.memberId === o.memberId).flatMap((x) => x.dayPart ?? []))],
        recurrence,
        reminder: o.time !== null,
        stars: o.stars,
        durationMinutes: o.durationMinutes,
        occurrence: !occurrenceKey ? null : { state: o.state, date: o.date, time: hers ? at(8, '19:00') : o.time, memberId: o.memberId },
        updatedBy: 'marina',
        version: state.versions.get(seriesId) ?? 1,
      };
    },
    async getHabit({ seriesId, memberId, month, today }) {
      await wait();
      const ofDay = (date: string) => (dayAt(date).members.find((m) => m.memberId === memberId)?.occurrences ?? []).filter((o) => o.seriesId === seriesId);
      const [example] = [today, TOMORROW, YESTERDAY].flatMap(ofDay);
      if (!example) throw new TaskRefusedError('gone');
      const rule = RULES[seriesId];
      const { blank, record } = HABITS[seriesId] ?? { blank: ['2026-12-01'], record: 0 };
      const stateOn = (date: string): HabitDayState | null => {
        const earlier = state.which === 'restart' ? RESTART[date] : undefined;
        if (earlier) return earlier;
        const states = ofDay(date).map((o) => o.state);
        const done = states.filter((s) => s === 'done').length;
        if (states.length > 0) return done === states.length ? 'done' : done > 0 ? 'partial' : states.includes('skipped') ? 'skipped' : date >= today ? 'planned' : 'blank';
        const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
        // One created here has no past to make up.
        if ((isNew(seriesId) && date < today) || (rule?.mode === 'scheduled' && rule.frequency === 'weekly' && weekday && !rule.weekdays.includes(weekday))) return null;
        return date > today ? 'planned' : blank.includes(date) ? 'blank' : 'done';
      };
      const dates = Array.from({ length: 31 }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).filter((date) => new Date(`${date}T00:00:00Z`).getUTCDate() === Number(date.slice(8)));
      const days = dates.flatMap((date) => {
        const state = stateOn(date);
        return state ? [{ date, state }] : [];
      });
      let streak = 0;
      for (let at = new Date(`${today}T00:00:00Z`); streak < 366; at.setUTCDate(at.getUTCDate() - 1)) {
        const date = at.toISOString().slice(0, 10);
        const state = stateOn(date);
        if (state === 'done') streak += 1;
        else if (state === 'blank' || (state === 'partial' && date < today) || (isNew(seriesId) && date < today)) break;
      }
      return { title: example.title, icon: example.icon, days, doneDays: days.filter((d) => d.state === 'done').length, streak, record: Math.max(streak, record) };
    },
    async createRoutine({ memberIds, startDate, ...input }) {
      await wait();
      create({ ...input, assignment: { kind: 'members', memberIds }, date: startDate });
    },
    async createChore(input) {
      await wait();
      create(input);
    },
    async updateTask({ seriesId, occurrenceKey, scope, memberScope, changes, expectedVersion, today }) {
      await wait();
      const version = state.versions.get(seriesId) ?? 1;
      if (state.which === 'deleted') throw new TaskRefusedError('gone');
      if (state.which === 'changed' && !hers) {
        hers = true;
        state.versions.set(seriesId, version + 1);
      }
      if ((state.versions.get(seriesId) ?? 1) !== expectedVersion) throw new TaskRefusedError('changed');
      state.versions.set(seriesId, version + 1);
      const owner = occurrenceKey?.split(':')[2];
      const { title, icon, stars, durationMinutes, time, assignment, date: movedTo } = changes;
      if (scope === 'this' && occurrenceKey && (assignment?.kind === 'members' || movedTo !== undefined)) {
        const o = findOccurrence(dayAt(today), occurrenceKey);
        if (!o) throw new TaskRefusedError('gone');
        const memberId = assignment?.kind === 'members' ? (assignment.memberIds[0] ?? o.memberId) : o.memberId;
        const next: Occurrence = { ...o, memberId, date: movedTo === undefined ? o.date : movedTo, state: movedTo === undefined ? o.state : 'todo' };
        const day = next.state === 'pending' || !next.date ? today : next.date;
        eachOccurrence((x) => (x.occurrenceKey === occurrenceKey ? null : x));
        edit((d) => (d.date === day ? counted({ ...d, members: d.members.map((m) => (m.memberId === memberId ? { ...m, occurrences: [...m.occurrences, next] } : m)) }) : d));
        return;
      }
      // The simple fields only: dates, repetition and people are the service's to calculate again.
      eachOccurrence((o, date) =>
        o.seriesId === seriesId && (scope === 'this' ? o.occurrenceKey === occurrenceKey : date >= today) && (memberScope !== 'one' || o.memberId === owner)
          ? { ...o, title: title ?? o.title, icon: icon === undefined ? o.icon : icon, stars: stars ?? o.stars, durationMinutes: durationMinutes === undefined ? o.durationMinutes : durationMinutes, time: time === undefined ? o.time : time }
          : o,
      );
    },
    async deleteTask({ seriesId, occurrenceKey, scope, today }) {
      await wait();
      eachOccurrence((o, date) => (o.seriesId === seriesId && (scope === 'all' || (scope === 'this' ? o.occurrenceKey === occurrenceKey : date >= today)) ? null : o));
    },
    async search({ text, today }) {
      await wait();
      const found = new Map<string, FoundTask>();
      const day = dayAt(today);
      for (const o of [...day.open, ...day.members.flatMap((m) => m.occurrences)]) {
        const before = found.get(o.seriesId);
        const who = before?.assignment.kind === 'members' ? before.assignment.memberIds : [];
        const assignment = o.memberId ? { kind: 'members' as const, memberIds: [...new Set([...who, o.memberId])] } : { kind: 'open' as const };
        found.set(o.seriesId, { seriesId: o.seriesId, occurrenceKey: before?.occurrenceKey ?? o.occurrenceKey, type: o.type, title: o.title, icon: o.icon, assignment, nextDate: before?.nextDate ?? o.date });
      }
      if (state.which !== 'empty') for (const task of FOUND) found.set(task.seriesId, task);
      return [...found.values()].filter((task) => plain(task.title).includes(plain(text.trim())));
    },
    async listTemplates() {
      await wait();
      return [...state.templates.values()];
    },
    async saveTemplate({ template, replaceTemplateId, allowDuplicate }) {
      await wait();
      const all = [...state.templates.values()];
      if (!replaceTemplateId && !allowDuplicate && all.some((other) => isSameTemplate(other, template))) throw new TaskRefusedError('templateExists');
      if (!replaceTemplateId && all.length >= MAX_TEMPLATES) throw new TaskRefusedError('boxFull');
      const templateId = replaceTemplateId ?? `m-new-${all.length + 1}`;
      const saved = { ...template, templateId, version: (state.templates.get(templateId)?.version ?? 0) + 1 };
      state.templates.set(templateId, saved);
      if (replaceTemplateId) return;
      // The newest comes first.
      state.templates.clear();
      for (const each of [saved, ...all]) state.templates.set(each.templateId, each);
    },
    async updateTemplate({ templateId, changes, expectedVersion }) {
      await wait();
      const template = state.templates.get(templateId);
      if (!template) throw new TaskRefusedError('gone');
      if (template.version !== expectedVersion) throw new TaskRefusedError('changed');
      state.templates.set(templateId, { ...template, ...changes, version: template.version + 1 });
    },
    async deleteTemplate({ templateId }) {
      await wait();
      if (!state.templates.delete(templateId)) throw new TaskRefusedError('gone');
    },
    async complete({ occurrenceKey, date, completedBy }) {
      await wait();
      // The first mark stands (RN-TAR-QUADRO-010), except to change who did an open chore.
      change(occurrenceKey, date, (o) => {
        if (o.state === 'done' && !(o.memberId === null && completedBy)) return o;
        const next = marked(o, state.context.memberId, date, now(), completedBy);
        if (o.completion) stars.move(o.completion.countsFor, 'reversed', -o.stars, o.title);
        if (next.completion) stars.move(next.completion.countsFor, 'earned', o.stars, o.title);
        return next;
      });
    },
    async reopen({ occurrenceKey, today }) {
      await wait();
      for (const [date, day] of state.days) if (findOccurrence(day, occurrenceKey)?.state === 'done') {
        change(occurrenceKey, date, (o) => {
          if (o.completion) stars.move(o.completion.countsFor, 'reversed', -o.stars, o.title);
          return unmarked(o, date, today);
        });
      }
    },
    async skip({ occurrenceKey, today }) {
      await wait();
      changeToday(occurrenceKey, today, (o) => ({ ...o, state: 'skipped' }));
    },
    async unskip({ occurrenceKey, today }) {
      await wait();
      changeToday(occurrenceKey, today, (o) => unmarked(o, today, today));
    },
    async claim({ occurrenceKey, today, release }) {
      await wait();
      // Whoever took it first keeps it (RF-TAR-CHORE-005 C04).
      return changeToday(occurrenceKey, today, (o) => ({ ...o, memberId: release ? null : (o.memberId ?? (state.which === 'taken' ? 'marina' : state.context.memberId)) }));
    },
  };
}
