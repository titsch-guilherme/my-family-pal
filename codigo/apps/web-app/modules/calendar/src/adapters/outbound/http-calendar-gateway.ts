// HTTP adapter of CalendarGateway: servico-tarefas-e-calendario (slug planner) for the events and the chores, and each
// owner for its own layer (nutrition, health); the family and its members come from the identity service. The calendar
// waits for what this session wrote (ADR-0078).

import { command, createCreationKeys, isHttpError, query, readMyContext, readYourWritesOf, versionsParam, type HttpClient, type QueryParams } from '@mfp/web-networking';
import type { CalendarItem, Meal, Member, When } from '../../domain/calendar.ts';
import { EventRefusedError, type CalendarGateway, type Call, type EventRefusal, type MenuMeal, type Period } from '../../domain/calendar-gateway.ts';
import type { EventDetail } from '../../domain/event.ts';
import { createHttpAgendasGateway } from './http-agendas-gateway.ts';
import { createHttpRemindersGateway } from './http-reminders-gateway.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly name: string; readonly memberId: string; readonly kind: string } | null;
}
interface MembersPage {
  readonly items: ReadonlyArray<{ readonly memberId: string; readonly displayName: string; readonly kind: string; readonly status?: string; readonly hasLinkedAccount?: boolean }>;
  readonly nextToken?: string | null;
}
interface Entry {
  readonly kind: 'event' | 'external' | 'chore';
  readonly eventId: string;
  readonly occurrenceDate: string | null;
  readonly occurrenceKey: string | null;
  readonly title: string | null;
  readonly when: When;
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly calendarId: string | null;
}
interface WeeklyMenu {
  readonly menu: {
    readonly status: 'draft' | 'approved';
    readonly meals: ReadonlyArray<{ readonly date: string; readonly meal: Meal; readonly recipeId: string; readonly recipeName?: string; readonly servings: ReadonlyArray<{ readonly memberId: string }> }>;
  } | null;
}
const PLAN_WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
interface PlanView {
  readonly active:
    | { readonly model: 'weekly'; readonly days?: ReadonlyArray<{ readonly weekday: (typeof PLAN_WEEK)[number]; readonly workoutId: string | null; readonly time?: string | null }> }
    | { readonly model: 'cycle' }
    | null;
  readonly next: { readonly workoutId: string; readonly workoutName: string; readonly restSuggestedBefore?: number } | null;
}

/** The creation, and the commands that change what it made (DIV-2084). */
const UNDONE_BY = { CreateEvent: ['UpdateEvent', 'DeleteEvent'] } as const;

const EVENT_KINDS = ['calevent/', 'connection/'];
const CHORE_KINDS = ['task/', 'mark/'];

const REFUSALS: Readonly<Record<string, EventRefusal>> = {
  'event-not-found': 'gone',
  'occurrence-not-found': 'gone',
  'version-conflict': 'changed',
  'recurrence-without-dates': 'noDates',
  'event-too-long': 'tooLong',
  'too-many-exceptions': 'tooManyChanges',
};
const refusalOf = (error: unknown): unknown => {
  const reason = isHttpError(error) && REFUSALS[String(error.problem?.code)];
  return reason ? new EventRefusedError(reason, error) : error;
};
const isForbidden = (error: unknown) => isHttpError(error) && error.kind === 'http' && error.status === 403;

const itemOf = ({ eventId, kind, occurrenceDate, occurrenceKey, title, when, memberIds, location, calendarId }: Entry): CalendarItem => ({ kind, id: eventId, occurrenceDate, occurrenceKey, title, when, memberIds, location, calendarId });

export function createHttpCalendarGateway(http: HttpClient): CalendarGateway {
  const written = readYourWritesOf(http);
  const keys = createCreationKeys(UNDONE_BY);
  const signal = (call?: Call) => (call?.signal ? { signal: call.signal } : {});
  const getFamily = <T>(aggregateId: string | undefined, name: string, params: QueryParams, call?: Call) =>
    written.read(
      aggregateId,
      (minVersion) => query<T>(http, { service: 'family', name, params: { ...params, ...(minVersion === undefined ? {} : { minVersion }) }, ...signal(call) }),
      call?.signal,
    );
  /** A planner query that waits for what this session wrote of the kinds of document it reads. */
  const read = async <T>(name: string, params: object, kinds: ReadonlyArray<string>, call?: Call): Promise<T> => {
    try {
      return await written.readMany(
        (aggregateId) => kinds.some((kind) => aggregateId.startsWith(kind)),
        (pending) => query<T>(http, { service: 'planner', name, params: { ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) }, ...signal(call) }),
        call?.signal,
      );
    } catch (error) {
      throw refusalOf(error);
    }
  };
  const change = async (name: string, body: object, idempotencyKey?: string): Promise<void> => {
    try {
      const accepted = await command(http, { service: 'planner', name, body, ...(idempotencyKey ? { idempotencyKey } : {}) });
      written.record(accepted.versions);
      keys.answered(name);
    } catch (error) {
      throw refusalOf(error);
    }
  };
  const entries = async (period: Period & { readonly includeChores?: true }, kinds: ReadonlyArray<string>, call?: Call) =>
    (await read<{ readonly entries: ReadonlyArray<Entry> }>('ListCalendarEntries', period, kinds, call)).entries.map(itemOf);
  const workoutNames = async (familyId: string, memberId: string, call?: Call): Promise<Map<string, string>> => {
    const names = new Map<string, string>();
    let nextToken: string | null | undefined;
    do {
      const page: { readonly items: ReadonlyArray<{ readonly workoutId: string; readonly name: string }>; readonly nextToken?: string | null } = await query(http, {
        service: 'health',
        name: 'ListWorkouts',
        params: { familyId, memberId, ...(nextToken ? { nextToken } : {}) },
        ...signal(call),
      });
      for (const { workoutId, name } of page.items) names.set(workoutId, name);
      nextToken = page.nextToken;
    } while (nextToken);
    return names;
  };
  return {
    ...createHttpAgendasGateway(http, written),
    ...createHttpRemindersGateway(http),
    async getContext(call) {
      const context = await readMyContext<MyContext>(http, call?.signal);
      if (!context.family) return null;
      const { familyId, name, memberId, kind } = context.family;
      const members: Member[] = [];
      let nextToken: string | null | undefined;
      do {
        const page: MembersPage = await getFamily(familyId, 'ListFamilyMembers', { familyId, limit: 100, ...(nextToken ? { nextToken } : {}) }, call);
        members.push(
          ...page.items.filter((m) => (m.status ?? 'active') === 'active').map((m) => ({ memberId: m.memberId, displayName: m.displayName, isAdult: m.kind === 'adult', hasAccount: m.hasLinkedAccount })),
        );
        nextToken = page.nextToken;
      } while (nextToken);
      return { familyId, familyName: name, memberId, isAdult: kind === 'adult', members };
    },
    listEvents: (period, call) => entries(period, EVENT_KINDS, call),
    listChores: async (period, call) => (await entries({ ...period, includeChores: true }, CHORE_KINDS, call)).filter((item) => item.kind === 'chore'),
    async listMeals(input, call): Promise<ReadonlyArray<MenuMeal>> {
      const { menu } = await query<WeeklyMenu>(http, { service: 'nutrition', name: 'GetWeeklyMenu', params: { ...input }, ...signal(call) });
      if (menu?.status !== 'approved') return [];
      return menu.meals.map(({ date, meal, recipeName, servings }) => ({ date, meal, name: recipeName ?? '', memberIds: servings.map((s) => s.memberId) }));
    },
    async getWorkoutPlan({ familyId, memberId }, call) {
      try {
        const { active, next } = await query<PlanView>(http, { service: 'health', name: 'GetWorkoutPlan', params: { familyId, memberId }, ...signal(call) });
        if (!active) return null;
        // With rest days suggested before it, the next workout of a cycle is not for today.
        if (active.model === 'cycle') return { model: 'cycle', next: next && !next.restSuggestedBefore ? { workoutId: next.workoutId, name: next.workoutName } : null };
        const names = await workoutNames(familyId, memberId, call);
        return {
          model: 'weekly',
          days: (active.days ?? []).flatMap(({ weekday, workoutId, time }) => (workoutId ? [{ workoutId, name: names.get(workoutId) ?? '', weekday: PLAN_WEEK.indexOf(weekday), time: time ?? null }] : [])),
        };
      } catch (error) {
        // The health module says who sees whose workouts (RN-TAR-CALENDARIO-011).
        if (isForbidden(error)) return null;
        throw error;
      }
    },
    getEvent: (input, call) => read<EventDetail>('GetEvent', input, EVENT_KINDS, call),
    async search(input, call) {
      const found: CalendarItem[] = [];
      let nextToken: string | null = null;
      do {
        const page: { readonly entries: ReadonlyArray<Entry>; readonly nextToken: string | null } = await read('SearchCalendar', { ...input, ...(nextToken ? { nextToken } : {}) }, EVENT_KINDS, call);
        found.push(...page.entries.map(itemOf));
        nextToken = page.nextToken;
      } while (nextToken);
      return found;
    },
    // Trying again after a lost answer does not make a second one (DIV-2084).
    createEvent: (input) => keys.creating('CreateEvent', input, (key) => change('CreateEvent', input, key)),
    updateEvent: (input) => change('UpdateEvent', input),
    deleteEvent: (input) => change('DeleteEvent', input),
  };
}
