// In-memory TasksGateway of the local build and the tests: the family of the canonical sample data
// (01-requisitos-funcionais/_artefatos/dados-de-exemplo/08-tarefas-e-calendario.json; "today" is Tuesday 8 Dec 2026).
// Synthetic data only.

import type { BoardContext, BoardDay, DayPart, Member, Occurrence, OccurrenceState } from '../../domain/board.ts';
import { findOccurrence, isCorrectable, marked, unmarked, withOccurrence } from '../../domain/board.ts';
import type { FoundTask } from '../../domain/search.ts';
import { WEEKDAYS, type Recurrence, type TaskDetail } from '../../domain/task.ts';
import { TaskRefusedError, type TasksGateway } from '../../domain/tasks-gateway.ts';

export const FAKE_TODAY = '2026-12-08';
const YESTERDAY = '2026-12-07';
const TOMORROW = '2026-12-09';

/**
 * Cases of the sample data: `today`, nothing yet, Guilherme one task away from a complete day, somebody who takes a task
 * first, a first load that goes on, the Friday of the same week (a new cycle of the rubbish), and Theo's own
 * account.
 */
export type FakeCase = 'today' | 'empty' | 'almostDone' | 'allDone' | 'taken' | 'loading' | 'newCycle' | 'dependent';
const isTheo = (which: FakeCase) => which === 'dependent';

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
/** What SearchTasks says of the tasks of the example data, besides those on the board of today and tomorrow. */
const FOUND: ReadonlyArray<FoundTask> = [
  { seriesId: 's-louca', occurrenceKey: 's-louca:2026-12-09:marina', type: 'chore', title: 'Lavar a louça', icon: 'cleaning', assignment: { kind: 'rotation', memberIds: ['guilherme', 'marina'] }, nextDate: TOMORROW },
  { seriesId: 's-maos', occurrenceKey: 's-maos:2026-12-08:theo:afternoon', type: 'routine', title: 'Lavar as mãos antes de comer', icon: 'cleaning', assignment: { kind: 'members', memberIds: ['theo', 'lia'] }, nextDate: FAKE_TODAY },
];
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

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

export interface FakeTasksState {
  readonly context: BoardContext;
  readonly days: Map<string, BoardDay>;
  readonly which: FakeCase;
}

export const createFakeTasksState = (which: FakeCase = 'today'): FakeTasksState => ({
  context: { familyId: 'familia-guilherme', familyName: 'Família de Guilherme', memberId: isTheo(which) ? 'theo' : 'guilherme', isAdult: !isTheo(which), members: MEMBERS },
  days: new Map(),
  which,
});

export function createFakeTasksGateway(state: FakeTasksState = createFakeTasksState(), now: () => Date = () => new Date(2026, 11, 8, 9, 40), latencyMs = 0): TasksGateway {
  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, latencyMs));
  const dayAt = (date: string): BoardDay => {
    const day = state.days.get(date) ?? boardOf(date, state.which);
    state.days.set(date, day);
    return day;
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
  return {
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
        assignment: o.open ? { kind: 'open' } : { kind: 'members', memberIds: memberIds.length > 0 ? memberIds : [o.memberId ?? state.context.memberId] },
        date: o.date,
        time: o.time,
        dayParts: [...new Set(all.filter((x) => x.memberId === o.memberId).flatMap((x) => x.dayPart ?? []))],
        recurrence,
        reminder: o.time !== null,
        stars: o.stars,
        durationMinutes: o.durationMinutes,
        occurrence: !occurrenceKey ? null : { state: o.state, date: o.date, time: o.time, memberId: o.memberId },
        updatedBy: 'marina',
        version: 1,
      };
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
    async complete({ occurrenceKey, date, completedBy }) {
      await wait();
      // The first mark stands (RN-TAR-QUADRO-010), except to change who did an open chore.
      change(occurrenceKey, date, (o) => {
        if (o.state === 'done' && !(o.memberId === null && completedBy)) return o;
        const next = marked(o, state.context.memberId, date, now(), completedBy);
        return next;
      });
    },
    async reopen({ occurrenceKey, today }) {
      await wait();
      for (const [date, day] of state.days) if (findOccurrence(day, occurrenceKey)?.state === 'done') {
        change(occurrenceKey, date, (o) => {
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
