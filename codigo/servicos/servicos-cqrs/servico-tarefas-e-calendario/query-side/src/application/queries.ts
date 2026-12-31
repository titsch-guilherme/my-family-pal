import {
  actingMember,
  addDays,
  addMonths,
  assertAdult,
  assertDate,
  assertToday,
  boardOf,
  detailsOf,
  holderOf,
  loadWindow,
  occurrenceOf,
  parseKey,
  showOn,
  type BoardDay,
  type DirectoryMember,
  type ExternalCopyReader,
  type FamilyDirectory,
  type OccurrenceView,
  type TaskSeries,
  type TaskTemplate,
} from '@mfp/servico-tarefas-e-calendario-shared';
import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import { entriesOf, eventOf, searchEvents, type CalendarEntries, type EventDetails, type FoundEntries } from './calendar.ts';
import { listConnections, type ConnectionList } from './connections.ts';
import { habitOf, type HabitProgress } from './habits.ts';
import type { Clock, ReadModelRepository } from '../ports/read-model.ts';
import { assertCaughtUp } from './read-your-writes.ts';
import { listRewards, statementOf, type RewardList, type StarsAnswer } from './stars.ts';
import { maySee, searchTasks, type FoundTasks } from './search.ts';

export interface QueryDeps {
  readonly read: ReadModelRepository;
  /** Copy of the events of the connected calendars. */
  readonly copy: ExternalCopyReader;
  readonly clock: Clock;
}

export interface Caller {
  readonly actor: Actor;
}

export interface TaskBoardParams {
  readonly familyId: string;
  readonly from: string;
  readonly days: number;
  readonly today: string;
  readonly versions?: string;
}

export interface TaskBoard {
  readonly days: ReadonlyArray<BoardDay>;
  /** Reward requests without an answer; `null` for a dependent (RN-TAR-ESTRELA-012). */
  readonly openRewardRequests: number | null;
}

export interface TaskParams {
  readonly familyId: string;
  readonly seriesId: string;
  readonly occurrenceKey?: string;
  readonly today: string;
  readonly minVersion?: number;
  readonly versions?: string;
}

export type TaskDetails = Pick<
  TaskSeries,
  'type' | 'title' | 'icon' | 'description' | 'assignment' | 'date' | 'time' | 'dayParts' | 'recurrence' | 'reminder' | 'stars' | 'durationMinutes' | 'createdBy' | 'updatedBy' | 'updatedAt' | 'version'
> & { readonly seriesId: string; readonly occurrence: OccurrenceView | null; readonly canEdit: boolean };

export interface SearchParams {
  readonly familyId: string;
  readonly text: string;
  readonly today: string;
  readonly nextToken?: string;
  readonly versions?: string;
}

export interface HabitParams {
  readonly familyId: string;
  readonly seriesId: string;
  readonly memberId: string;
  readonly month: string;
  readonly today: string;
  readonly versions?: string;
}

export interface CalendarParams {
  readonly familyId: string;
  readonly from: string;
  readonly to: string;
  readonly today: string;
  readonly includeChores?: boolean;
  readonly versions?: string;
}

export interface EventParams {
  readonly familyId: string;
  readonly eventId: string;
  readonly occurrenceDate?: string;
  readonly minVersion?: number;
  readonly versions?: string;
}

export type TemplateView = Pick<TaskTemplate, 'type' | 'title' | 'icon' | 'description' | 'recurrence' | 'dayParts' | 'localTime' | 'version'> & { readonly templateId: string };


/** After every declined request: only the ones without an answer are left. */
const NEVER = '9999-12-31';

/** The board goes 12 months back and forth (RN-TAR-QUADRO-005). */
const REACH_MONTHS = 12;

/** Whoever an edit "for one member only" took out is no longer in the task. */
const assignmentOf = ({ assignment, memberEnds }: TaskSeries): TaskSeries['assignment'] =>
  assignment.kind === 'members' ? { ...assignment, memberIds: assignment.memberIds.filter((id) => !memberEnds[id]) } : assignment;

/** Use cases of the query side (one per contract in `codigo/contratos/planner/queries`). */
export const createQueryHandlers = ({ read, copy, clock }: QueryDeps) => {
  /** The member who asks, on the service's own family projection, before anything else is read. */
  const authorize = async (actor: Actor, familyId: string, today?: string): Promise<{ readonly directory: FamilyDirectory; readonly member: DirectoryMember }> => {
    if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Operação permitida só a membros da família.', 'user-required');
    const stored = await read.getDirectory(familyId);
    const member = actingMember(stored?.directory, actor.userId);
    if (today !== undefined) assertToday(today, clock.now());
    return { directory: (stored as NonNullable<typeof stored>).directory, member };
  };

  return {
    /** RF-TAR-QUADRO-001, -002, -009. */
    getTaskBoard: async ({ actor }: Caller, { familyId, from, days, today, versions }: TaskBoardParams): Promise<TaskBoard> => {
      const { directory, member } = await authorize(actor, familyId, today);
      assertDate(from, '/from');
      const to = addDays(from, days - 1);
      if (from < addMonths(today, -REACH_MONTHS) || to > addMonths(today, REACH_MONTHS)) {
        throw new DomainError('period-out-of-range', 'O quadro vai até 12 meses para trás e para a frente.', 422, [{ pointer: '/from', detail: 'more than 12 months from today' }]);
      }
      await assertCaughtUp(read, familyId, versions);
      const window = await loadWindow(read, directory, { from, to, today });
      const openRewardRequests = member.kind === 'dependent' ? null : (await read.requests(familyId, NEVER)).length;
      return { days: boardOf(window, member), openRewardRequests };
    },

    /** RF-TAR-QUADRO-007: the fields to see and edit and, with a key, how that occurrence is. */
    getTask: async ({ actor }: Caller, { familyId, seriesId, occurrenceKey, today, minVersion, versions }: TaskParams): Promise<TaskDetails> => {
      const { directory, member } = await authorize(actor, familyId, today);
      await assertCaughtUp(read, familyId, [minVersion ? `task/${seriesId}:${minVersion}` : '', versions].filter(Boolean).join(','));
      const series = await read.get(familyId, 'TASK', seriesId);
      if (!series || series.deleted) throw new NotFoundError('Esta tarefa não existe mais.', 'task-not-found');
      const day = (occurrenceKey && parseKey(occurrenceKey)?.date) || today;
      const window = occurrenceKey ? await loadWindow(read, directory, { from: day, to: day, today }, [occurrenceKey]) : undefined;
      const o = occurrenceKey ? occurrenceOf(window?.tasks.get(seriesId) ?? series, directory, occurrenceKey, window?.marks.get(occurrenceKey)) : undefined;
      // Theirs only this time, or from before they left the series, is theirs too.
      const own = o && holderOf(o, window?.marks.get(o.key)) === member.memberId;
      if (!own && !maySee(series, member)) throw new ForbiddenError('O dependente só vê as próprias tarefas e as livres.', 'dependent-own-tasks-only');
      const { type, date, time, dayParts, recurrence, createdBy, updatedBy, updatedAt, version } = series;
      return {
        seriesId,
        type,
        ...(o ? detailsOf(o) : detailsOf({ series, change: null })),
        assignment: assignmentOf(series),
        date,
        time,
        dayParts,
        recurrence,
        occurrence: o && window ? showOn(o, day, window, member) : null,
        createdBy,
        updatedBy,
        updatedAt,
        canEdit: member.kind === 'adult',
        version,
      };
    },

    /** RF-TAR-QUADRO-004. */
    searchTasks: async ({ actor }: Caller, { familyId, text, today, nextToken, versions }: SearchParams): Promise<FoundTasks> => {
      const { directory, member } = await authorize(actor, familyId, today);
      await assertCaughtUp(read, familyId, versions);
      return searchTasks(read, directory, member, { text, today, nextToken });
    },

    /** RF-TAR-HABITO-001, -002. */
    getHabitProgress: async ({ actor }: Caller, { familyId, versions, ...asked }: HabitParams): Promise<HabitProgress> => {
      const { directory, member } = await authorize(actor, familyId, asked.today);
      await assertCaughtUp(read, familyId, versions);
      return habitOf(read, directory, member, asked);
    },

    /** RF-TAR-ESTRELA-003. */
    getStars: async ({ actor }: Caller, { familyId, versions, ...page }: { readonly familyId: string; readonly memberId?: string; readonly nextToken?: string; readonly versions?: string }): Promise<StarsAnswer> => {
      const { directory, member } = await authorize(actor, familyId);
      await assertCaughtUp(read, familyId, versions);
      return statementOf(read, directory, member, page);
    },

    /** RF-TAR-ESTRELA-004, -005. */
    listRewards: async ({ actor }: Caller, { familyId, versions }: { readonly familyId: string; readonly versions?: string }): Promise<RewardList> => {
      const { member } = await authorize(actor, familyId);
      await assertCaughtUp(read, familyId, versions);
      return listRewards(read, familyId, member, clock.now());
    },

    /** RF-TAR-CALENDARIO-001, -006, -007. */
    listCalendarEntries: async ({ actor }: Caller, { familyId, versions, ...period }: CalendarParams): Promise<CalendarEntries> => {
      const { directory, member } = await authorize(actor, familyId, period.today);
      await assertCaughtUp(read, familyId, versions);
      return entriesOf(read, copy, clock.now(), directory, member, period);
    },

    /** RF-TAR-CALENDARIO-001. */
    getEvent: async ({ actor }: Caller, { familyId, eventId, occurrenceDate, minVersion, versions }: EventParams): Promise<EventDetails> => {
      const { member } = await authorize(actor, familyId);
      await assertCaughtUp(read, familyId, [minVersion ? `calevent/${eventId}:${minVersion}` : '', versions].filter(Boolean).join(','));
      return eventOf(read, copy, familyId, member, eventId, occurrenceDate);
    },

    /** RF-TAR-CALENDARIO-005. */
    searchCalendar: async ({ actor }: Caller, { familyId, text, today, nextToken, versions }: SearchParams): Promise<FoundEntries> => {
      const { directory, member } = await authorize(actor, familyId, today);
      await assertCaughtUp(read, familyId, versions);
      return searchEvents(read, copy, directory.familyId, member, { text, today, nextToken });
    },

    /** RF-TAR-AGENDA-003, -004, -005. */
    listCalendarConnections: async ({ actor }: Caller, { familyId, versions }: { readonly familyId: string; readonly versions?: string }): Promise<ConnectionList> => {
      const { member } = await authorize(actor, familyId);
      assertAdult(member);
      await assertCaughtUp(read, familyId, versions);
      return listConnections(read, copy, familyId, member, clock.now());
    },

    /** RF-TAR-MODELO-002: the task box, the newest first. Only adults see it (RN-TAR-MODELO-004). */
    listTaskTemplates: async ({ actor }: Caller, { familyId, versions }: { readonly familyId: string; readonly versions?: string }): Promise<{ readonly templates: ReadonlyArray<TemplateView> }> => {
      const { member } = await authorize(actor, familyId);
      assertAdult(member);
      await assertCaughtUp(read, familyId, versions);
      const box = [...(await read.templates(familyId))].sort((a, b) => (a.createdAt === b.createdAt ? (a.id < b.id ? -1 : 1) : a.createdAt < b.createdAt ? 1 : -1));
      return {
        templates: box.map(({ id, type, title, icon, description, recurrence, dayParts, localTime, version }) => ({ templateId: id, type, title, icon, description, recurrence, dayParts, localTime, version })),
      };
    },
  };
};

export type QueryHandlers = ReturnType<typeof createQueryHandlers>;
