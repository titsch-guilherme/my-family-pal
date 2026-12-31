// Fake calendar for the local build and the tests: December 2026 of the example data
// (01-requisitos-funcionais/_artefatos/dados-de-exemplo/08-tarefas-e-calendario.json), with the hours of this device.
import { daysOf, isOver, type CalendarItem, type FamilyContext, type When } from '../../domain/calendar.ts';
import { EventRefusedError, type CalendarGateway, type Call, type MenuMeal, type WorkoutPlan } from '../../domain/calendar-gateway.ts';
import { addDays, dateOf, daysBetween, instantOf, localDate, WEEKDAYS, weekStartOf } from '../../domain/dates.ts';
import type { EventChanges, EventDetail, NewEvent, Recurrence, Reminder } from '../../domain/event.ts';
import type { ReminderChoices } from '../../domain/reminders.ts';
import { createFakeAgendas, createFakeAgendasGateway, type FakeAgendas, type FakeAgendasCase } from './fake-agendas.ts';

export type FakeCase = 'month' | 'empty' | 'dependent' | 'otherAdult' | 'mealsFailed' | 'loading' | 'freeDay' | Exclude<FakeAgendasCase, 'connected' | 'none'>;

export interface FakeEvent {
  readonly id: string;
  readonly kind: 'event' | 'external';
  readonly title: string | null;
  /** Of the first one, when it repeats. */
  readonly when: When;
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly notes: string | null;
  readonly recurrence: Recurrence | null;
  readonly reminders: ReadonlyArray<Reminder>;
  readonly createdBy: string | null;
  readonly calendar: EventDetail['calendar'];
  readonly version: number;
  /** Changed or deleted only once, by the original date. */
  readonly exceptions: Readonly<Record<string, EventChanges | null>>;
}

export interface FakeCalendarState {
  context: FamilyContext | null;
  events: FakeEvent[];
  chores: CalendarItem[];
  /** `null` when the menu does not answer. */
  meals: MenuMeal[] | null;
  /** The first reading goes on. */
  loading: boolean;
  plans: Record<string, WorkoutPlan>;
  agendas: FakeAgendas;
  reminders: ReminderChoices;
}

const timed = (day: string, start: string, end: string): When => ({ allDay: false, start: instantOf(day, start), end: instantOf(day, end) });
const whole = (startDate: string, endDate = startDate): When => ({ allDay: true, startDate, endDate });
const event = (id: string, title: string | null, when: When, memberIds: ReadonlyArray<string>, more: Partial<FakeEvent> = {}): FakeEvent => ({
  id,
  kind: 'event',
  title,
  when,
  memberIds,
  location: null,
  notes: null,
  recurrence: null,
  reminders: ['30min'],
  createdBy: 'guilherme',
  calendar: null,
  version: 1,
  exceptions: {},
  ...more,
});
const agenda = (calendarId: string, name: string): Partial<FakeEvent> => ({ kind: 'external', reminders: [], createdBy: null, calendar: { calendarId, name } });
const WORK = agenda('cal-trabalho', 'Trabalho');

const EVENTS = (): FakeEvent[] => [
  event('e-natacao', 'Natação', timed('2026-12-01', '18:00', '19:00'), ['theo'], { recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU'], until: '2027-06-29' } }),
  event('e-reuniao', 'Reunião da escola', timed('2026-12-02', '19:00', '20:00'), ['guilherme', 'marina'], { location: 'Escola' }),
  event('e-vovo', 'Aniversário da vovó', whole('2026-12-05'), []),
  event('e-dentista', 'Dentista do Theo', timed('2026-12-08', '08:00', '08:45'), ['theo', 'guilherme'], { location: 'Rua das Flores, 120' }),
  event('e-consulta', 'Consulta da Lia', timed('2026-12-08', '14:00', '15:00'), ['lia', 'marina'], { location: 'Clínica Girassol', notes: 'Levar a carteira de vacinação.', reminders: ['1hour'], createdBy: 'marina' }),
  event('x-ocupado-1', null, timed('2026-12-08', '15:00', '16:30'), ['guilherme'], WORK),
  event('x-uniforme', 'Dia de uniforme livre', whole('2026-12-10'), ['lia'], agenda('cal-escola', 'Escola da Lia')),
  event('e-ioga', 'Ioga', timed('2026-12-10', '07:00', '08:00'), ['marina']),
  event('x-ocupado-2', null, timed('2026-12-10', '10:00', '11:00'), ['guilherme'], WORK),
  event('e-apresentacao', 'Apresentação de Natal', timed('2026-12-10', '19:00', '20:30'), [], { location: 'Escola' }),
  event('e-feira', 'Feira de ciências', timed('2026-12-12', '09:00', '12:00'), ['theo', 'marina'], { location: 'Escola' }),
  event('e-viagem', 'Viagem à praia', whole('2026-12-18', '2026-12-20'), []),
  event('e-ceia', 'Ceia de Natal', timed('2026-12-24', '20:00', '23:00'), [], { location: 'Casa da vovó' }),
  event('x-natal', 'Natal', whole('2026-12-25'), [], agenda('cal-feriados', 'Feriados')),
  event('e-consulta-marina', 'Consulta da Marina', timed('2027-01-12', '10:00', '11:00'), ['marina'], { location: 'Clínica Girassol' }),
  event('e-consulta-theo', 'Consulta do Theo', timed('2026-11-13', '16:00', '17:00'), ['theo', 'guilherme'], { location: 'Clínica Girassol' }),
];

const chore = (id: string, title: string, day: string, memberId: string, time?: string): CalendarItem => ({
  kind: 'chore',
  id,
  occurrenceDate: day,
  occurrenceKey: `${id}:${day}`,
  title,
  when: time ? { allDay: false, start: instantOf(day, time), end: null } : whole(day),
  memberIds: [memberId],
  location: null,
});
const EVERYBODY = ['guilherme', 'marina', 'theo', 'lia'];

export function createFakeCalendarState(which: FakeCase = 'month'): FakeCalendarState {
  const dependent = which === 'dependent';
  return {
    context: {
      familyId: 'familia-guilherme',
      familyName: 'Família de Guilherme',
      memberId: dependent ? 'theo' : which === 'otherAdult' ? 'marina' : 'guilherme',
      isAdult: !dependent,
      members: [
        { memberId: 'guilherme', displayName: 'Guilherme', isAdult: true, hasAccount: true },
        { memberId: 'marina', displayName: 'Marina', isAdult: true, hasAccount: true },
        { memberId: 'theo', displayName: 'Theo', isAdult: false, hasAccount: true },
        { memberId: 'lia', displayName: 'Lia', isAdult: false, hasAccount: false },
      ],
    },
    // `freeDay`: before the events of the 8th were created.
    events: which === 'empty' ? [] : EVENTS().filter((e) => which !== 'freeDay' || !['e-consulta', 'e-natacao'].includes(e.id)),
    chores: [
      chore('s-banheiro', 'Lavar o banheiro', '2026-12-08', 'marina'),
      chore('s-lixo', 'Levar o lixo', '2026-12-08', 'guilherme', '18:30'),
      chore('s-lixo', 'Levar o lixo', '2026-12-11', 'guilherme', '18:30'),
    ],
    meals: which === 'mealsFailed' ? null : [{ date: '2026-12-08', meal: 'lunch', name: 'Frango com legumes', memberIds: EVERYBODY }],
    plans: { guilherme: { model: 'cycle', next: { workoutId: 'w-pull-1', name: 'Puxar 1' } } },
    loading: which === 'loading',
    agendas: createFakeAgendas(which === 'empty' ? 'none' : which === 'reauth' || which === 'stale' || which === 'limit' ? which : 'connected'),
    reminders: { chores: true, events: true, hideDetails: false },
  };
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const shifted = (when: When, days: number): When => {
  if (when.allDay) return whole(addDays(when.startDate, days), addDays(when.endDate, days));
  const move = (iso: string) => {
    const at = new Date(iso);
    at.setDate(at.getDate() + days);
    return at.toISOString();
  };
  return { allDay: false, start: move(when.start), end: when.end && move(when.end) };
};
const firstDay = ({ when }: Pick<FakeEvent, 'when'>) => daysOf(when)[0];

const isPlanned = ({ recurrence: r, ...e }: FakeEvent, day: string): boolean => {
  const first = firstDay(e);
  if (!r || day < first || (r.until && day > r.until)) return false;
  const [a, b] = [dateOf(first), dateOf(day)];
  const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  switch (r.frequency) {
    case 'daily':
      return daysBetween(first, day) % r.interval === 0;
    case 'weekly':
      return r.weekdays.includes(WEEKDAYS[b.getDay()]!) && (daysBetween(weekStartOf(first), weekStartOf(day)) / 7) % r.interval === 0;
    case 'monthly':
      return months % r.interval === 0 && b.getDate() === Math.min(r.monthDay, new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate());
    case 'yearly':
      return months % (12 * r.interval) === 0 && b.getDate() === a.getDate();
  }
};

const applied = <T extends Pick<FakeEvent, 'title' | 'when' | 'memberIds' | 'location' | 'notes' | 'reminders'>>(e: T, { timeZone: _zone, recurrence: _rule, ...changes }: EventChanges): T => ({ ...e, ...changes });

/** The occurrence of a day, or the event itself when it does not repeat. */
const occurrence = (e: FakeEvent, day: string | null): FakeEvent | undefined => {
  if (!e.recurrence) return e;
  if (!day || !isPlanned(e, day) || e.exceptions[day] === null) return undefined;
  return applied({ ...e, when: shifted(e.when, daysBetween(firstDay(e), day)) }, e.exceptions[day] ?? {});
};

const itemOf = (e: FakeEvent, day: string | null): CalendarItem => ({ kind: e.kind, id: e.id, occurrenceDate: e.recurrence ? day : null, occurrenceKey: null, title: e.title, when: e.when, memberIds: e.memberIds, location: e.location, calendarId: e.calendar?.calendarId ?? null });

const itemsOf = (e: FakeEvent, from: string, to: string): CalendarItem[] => {
  const days = e.recurrence ? Array.from({ length: Math.max(0, daysBetween(from, to) + 1) }, (_, i) => addDays(from, i)) : [null];
  return days.flatMap((day) => {
    const o = occurrence(e, day);
    return o ? [itemOf(o, day)] : [];
  });
};
const inPeriod = (item: CalendarItem, from: string, to: string) => daysOf(item.when)[0] <= to && daysOf(item.when)[1] >= from;

export function createFakeCalendarGateway(state: FakeCalendarState, now: () => Date, delayMs = 0): CalendarGateway {
  let created = 0;
  const answer = async <T>(value: () => T, call?: Call): Promise<T> => {
    if (delayMs) await new Promise((done) => setTimeout(done, delayMs));
    call?.signal?.throwIfAborted();
    return value();
  };
  const me = () => state.context?.memberId ?? '';
  const mine = (item: Pick<CalendarItem, 'memberIds'>) => state.context?.isAdult !== false || item.memberIds.length === 0 || item.memberIds.includes(me());
  const find = (eventId: string): FakeEvent => {
    const e = state.events.find((x) => x.id === eventId);
    if (!e) throw new EventRefusedError('gone');
    return e;
  };
  const put = (...events: FakeEvent[]) => {
    const ids = events.map((e) => e.id);
    state.events = [...state.events.filter((e) => !ids.includes(e.id)), ...events];
  };
  const add = ({ title, when, memberIds, location, notes, recurrence, reminders }: NewEvent) =>
    put(event(`e-novo-${++created}`, title, when, memberIds, { location: location ?? null, notes: notes ?? null, recurrence: recurrence ?? null, reminders, createdBy: me() }));
  const endBefore = (e: FakeEvent, day: string): FakeEvent => ({ ...e, version: e.version + 1, recurrence: { ...(e.recurrence as Recurrence), until: addDays(day, -1) } });
  /** Every one of them follows by the days the person moved the one on screen. */
  const allChanged = (e: FakeEvent, day: string | undefined, changes: EventChanges): FakeEvent => {
    const back = e.recurrence && day ? daysBetween(day, firstDay(e)) : 0;
    const { when } = changes;
    const days = when && day ? daysBetween(day, daysOf(when)[0]) : 0;
    const turned = e.recurrence?.frequency === 'weekly' && days ? { ...e.recurrence, weekdays: e.recurrence.weekdays.map((d) => WEEKDAYS[(((WEEKDAYS.indexOf(d) + days) % 7) + 7) % 7]!) } : e.recurrence;
    return { ...applied(e, { ...changes, ...(when ? { when: shifted(when, back) as NonNullable<EventChanges['when']> } : {}) }), recurrence: changes.recurrence === undefined ? turned : changes.recurrence, version: e.version + 1 };
  };

  /** The events of a calendar are here while it is on. */
  const shown = () => {
    const on = new Set([...state.agendas.accounts.flatMap((a) => a.calendars), ...state.agendas.links].filter((a) => a.enabled).map((a) => a.calendarId));
    return state.events.filter((e) => !e.calendar || on.has(e.calendar.calendarId));
  };

  return {
    ...createFakeAgendasGateway(state.agendas, me, now, answer),
    getReminders: (_input, call) => answer(() => state.reminders, call),
    updateReminders: ({ familyId: _family, ...changes }) => answer(() => void (state.reminders = { ...state.reminders, ...changes })),
    getContext: (call) => answer(() => state.context, call),
    listEvents: ({ from, to }, call) => state.loading ? new Promise(() => {}) : answer(() => shown().flatMap((e) => itemsOf(e, from, to)).filter((item) => inPeriod(item, from, to) && mine(item)), call),
    listChores: ({ from, to }, call) => answer(() => state.chores.filter((item) => inPeriod(item, from, to) && mine(item)), call),
    listMeals: ({ weekStart }, call) => answer(() => {
        if (!state.meals) throw new Error('menu-down');
        return state.meals.filter(({ date }) => date >= weekStart && date < addDays(weekStart, 7));
      }, call),
    getWorkoutPlan: ({ memberId }, call) => answer(() => state.plans[memberId] ?? null, call),
    getEvent: ({ eventId, occurrenceDate }, call) =>
      answer(() => {
        const e = occurrence(find(eventId), occurrenceDate ?? firstDay(find(eventId)));
        if (!e) throw new EventRefusedError('gone');
        const { id, exceptions: _exceptions, ...detail } = e;
        return { ...detail, eventId: id, occurrenceDate: e.recurrence ? (occurrenceDate ?? null) : null, canEdit: e.kind === 'event' && state.context?.isAdult === true };
      }, call),
    search: ({ text, today }, call) =>
      answer(() => {
        const found = shown().flatMap((e) => {
          if (!mine(e) || !plain([e.title, e.location, e.notes].join('\n')).includes(plain(text)) || !e.title) return [];
          const next = itemsOf(e, today, addDays(today, 365))[0];
          return next ? [next] : [];
        });
        const start = ({ when }: CalendarItem) => (when.allDay ? when.startDate : localDate(new Date(when.start)) + when.start);
        const over = found.filter((item) => isOver(item, now()));
        return [...found.filter((item) => !over.includes(item)).sort((a, b) => (start(a) < start(b) ? -1 : 1)), ...over.sort((a, b) => (start(a) > start(b) ? -1 : 1))];
      }, call),
    createEvent: (input) => answer(() => add(input)),
    updateEvent: ({ eventId, occurrenceDate: day, scope, changes, expectedVersion }) =>
      answer(() => {
        const e = find(eventId);
        if (e.version !== expectedVersion) throw new EventRefusedError('changed');
        if (!e.recurrence || scope === 'all' || !day || (scope === 'thisAndFollowing' && day === firstDay(e))) return put(allChanged(e, day, changes));
        if (scope === 'this') return put({ ...e, version: e.version + 1, exceptions: { ...e.exceptions, [day]: { ...e.exceptions[day], ...changes } } });
        const next = allChanged({ ...e, when: shifted(e.when, daysBetween(firstDay(e), day)) }, day, changes);
        return put(endBefore(e, day), { ...next, id: `${eventId}-${++created}`, version: 1 });
      }),
    deleteEvent: ({ eventId, occurrenceDate: day, scope }) =>
      answer(() => {
        const e = find(eventId);
        if (e.recurrence && scope === 'this' && day) return put({ ...e, version: e.version + 1, exceptions: { ...e.exceptions, [day]: null } });
        if (e.recurrence && scope === 'thisAndFollowing' && day && day > firstDay(e)) return put(endBefore(e, day));
        state.events = state.events.filter((x) => x !== e);
        return undefined;
      }),
  };
}
