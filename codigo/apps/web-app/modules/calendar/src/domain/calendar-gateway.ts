import type { AgendasGateway } from './agendas-gateway.ts';
import type { CalendarItem, FamilyContext, Meal } from './calendar.ts';
import type { EventDeletion, EventDetail, EventUpdate, NewEvent } from './event.ts';
import type { FoundEvents } from './search.ts';
import type { RemindersGateway } from './reminders.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

interface InFamily {
  readonly familyId: string;
}

export interface Period extends InFamily {
  readonly from: string;
  /** Last day, included. */
  readonly to: string;
  readonly today: string;
}

/** What one meal of the menu is: a recipe, or a food the family marked for it. */
export interface MenuMeal {
  readonly date: string;
  readonly meal: Meal;
  readonly name: string;
  readonly memberIds: ReadonlyArray<string>;
}

export interface PlannedWorkout {
  readonly workoutId: string;
  readonly name: string;
}
/** The active workout plan of a member: by weekday or, in a cycle, only the next one. */
export type WorkoutPlan =
  | { readonly model: 'weekly'; readonly days: ReadonlyArray<PlannedWorkout & { /** 0 is Sunday. */ readonly weekday: number; readonly time: string | null }> }
  | { readonly model: 'cycle'; readonly next: PlannedWorkout | null };

/**
 * Why the service refused; the adapters translate their own errors to it. `noDates`: the repetition ends before the
 * first time. `tooLong`: one that repeats lasts more than a year. `tooManyChanges`: changes to only one time.
 */
export type EventRefusal = 'gone' | 'changed' | 'noDates' | 'tooLong' | 'tooManyChanges';
export class EventRefusedError extends Error {
  readonly reason: EventRefusal;
  constructor(reason: EventRefusal, cause?: unknown) {
    super(reason, { cause });
    this.name = 'EventRefusedError';
    this.reason = reason;
  }
}

/** Port of the calendar: servico-tarefas-e-calendario and the owners of the layers, or the fake of the local build. */
export interface CalendarGateway extends AgendasGateway, RemindersGateway {
  /** `null` while the person has no family. */
  getContext(call?: Call): Promise<FamilyContext | null>;
  /** Events of the family and of the connected agendas; up to 42 days. */
  listEvents(period: Period, call?: Call): Promise<ReadonlyArray<CalendarItem>>;
  /** The layer of the chores with a date. */
  listChores(period: Period, call?: Call): Promise<ReadonlyArray<CalendarItem>>;
  /** The approved menu of the week that starts on this Monday; empty without one. */
  listMeals(input: InFamily & { readonly weekStart: string }, call?: Call): Promise<ReadonlyArray<MenuMeal>>;
  /** `null` without a plan, or when it is not for this person to see. */
  getWorkoutPlan(input: InFamily & { readonly memberId: string }, call?: Call): Promise<WorkoutPlan | null>;
  getEvent(input: InFamily & { readonly eventId: string; readonly occurrenceDate?: string }, call?: Call): Promise<EventDetail>;
  search(input: InFamily & { readonly text: string; readonly today: string }, call?: Call): Promise<FoundEvents>;
  createEvent(input: InFamily & NewEvent): Promise<void>;
  updateEvent(input: InFamily & EventUpdate): Promise<void>;
  deleteEvent(input: InFamily & EventDeletion): Promise<void>;
}
