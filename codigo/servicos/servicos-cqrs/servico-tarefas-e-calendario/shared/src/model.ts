import type { MonthWeek, Weekday } from './dates.ts';

// Documents of the tasks part of servico-tarefas-e-calendario (ADR-0086, ADR-0087). What is stored is the series and what
// somebody did with an occurrence; the days in between are calculated on every read.

export type TaskType = 'routine' | 'chore';
export type DayPart = 'morning' | 'afternoon' | 'evening';
export const DAY_PARTS: ReadonlyArray<DayPart> = ['morning', 'afternoon', 'evening'];

interface ScheduledBase {
  readonly mode: 'scheduled';
  readonly interval: number;
  readonly until?: string;
  /** Only in a repetition with a time (TAR-P-19). */
  readonly timeZone?: string;
}

export type ScheduledRecurrence =
  | (ScheduledBase & { readonly frequency: 'daily' | 'yearly' })
  | (ScheduledBase & { readonly frequency: 'weekly'; readonly weekdays: ReadonlyArray<Weekday> })
  | (ScheduledBase & { readonly frequency: 'monthly'; readonly monthDay: number })
  | (ScheduledBase & { readonly frequency: 'monthly'; readonly week: MonthWeek; readonly weekday: Weekday });

export interface Delay {
  readonly unit: 'day' | 'week' | 'month' | 'year';
  readonly interval: number;
}

/** The next one exists only when this one is done or skipped (RN-TAR-CHORE-011); `null` creates it right away. */
export interface AfterCompletion {
  readonly mode: 'afterCompletion';
  readonly delay: Delay | null;
}

export type Recurrence = ScheduledRecurrence | AfterCompletion;

export type Assignment =
  | { readonly kind: 'members'; readonly memberIds: ReadonlyArray<string> }
  | { readonly kind: 'rotation'; readonly memberIds: ReadonlyArray<string> }
  | { readonly kind: 'open' };

/** The open occurrence of an after-completion chain: its position and date. */
export interface ChainLink {
  readonly n: number;
  readonly date: string;
}

/** A change to one occurrence only (RN-TAR-QUADRO-015, -016). A field that is absent follows the series. */
export interface OneTimeChange {
  /** Deleted, only this time. */
  readonly deleted?: true;
  /** The series alone does not give this occurrence: somebody was added to the day, or it stayed here after a cut. */
  readonly added?: true;
  /** Does it instead of the owner in the key. */
  readonly memberId?: string | null;
  readonly date?: string;
  readonly time?: string | null;
  readonly title?: string;
  readonly icon?: string | null;
  readonly description?: string | null;
  readonly reminder?: boolean;
  readonly stars?: number;
  readonly durationMinutes?: number | null;
}

interface Doc {
  readonly id: string;
  readonly familyId: string;
  /** Optimistic concurrency; also what the client waits for on its next read (ADR-0078). */
  readonly version: number;
}

export interface LastOccurrence {
  readonly key: string;
  /** Its cycle ends on this date: from then on it does not hold back the next one. */
  readonly closesOn: string;
}

export interface TaskSeries extends Doc {
  readonly kind: 'TASK';
  readonly type: TaskType;
  readonly title: string;
  readonly icon: string | null;
  readonly description: string | null;
  readonly assignment: Assignment;
  /** Start of a routine or of a repetition, or the only date of a chore; `null` in a chore without a date. */
  readonly date: string | null;
  /** UTC instant of the first occurrence. */
  readonly time: string | null;
  readonly dayParts: ReadonlyArray<DayPart>;
  readonly recurrence: Recurrence | null;
  /** The series was cut by "this and the next ones": no occurrence on or after this date. */
  readonly endsBefore: string | null;
  /** The series this one goes on from, after "this and the next ones": the history of a habit crosses the cut. */
  readonly follows: string | null;
  /** Members who left the series by an edit "for one member only": no occurrence for them on or after the date. */
  readonly memberEnds: Readonly<Record<string, string>>;
  /** A chore that goes on from another series: the last occurrence there of each slot (member, `open` or `rotation`). */
  readonly continues?: Readonly<Record<string, LastOccurrence>>;
  /** Changes to one occurrence only, by its key without the series id (`slotOf`). */
  readonly exceptions: Readonly<Record<string, OneTimeChange>>;
  /** After completion only: the open occurrence of each slot (member, `open` or `rotation`). */
  readonly chain: Readonly<Record<string, ChainLink>> | null;
  readonly reminder: boolean;
  readonly stars: number;
  readonly durationMinutes: number | null;
  /** A chore that does not repeat and has nothing left to do: out of the list the board reads every time. */
  readonly finished: boolean;
  /** Deleted with its history: only the id and the version stay, so that a late copy does not bring it back. */
  readonly deleted: boolean;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

export interface Completion {
  /** Member the occurrence counts for. */
  readonly countsFor: string;
  readonly markedBy: string;
  readonly completedAt: string;
  /** Date the mark counts on (RN-TAR-QUADRO-011). */
  readonly date: string;
}

/** What somebody did with one occurrence. The id is the occurrence key, so two marks of the same one always meet. */
export interface TaskMark extends Doc {
  readonly kind: 'MARK';
  readonly seriesId: string;
  readonly completion: Completion | null;
  readonly skip: { readonly by: string; readonly on: string } | null;
  /** Who took an open chore, only this time (RN-TAR-CHORE-013). */
  readonly claimedBy: string | null;
  /** Chain link this mark moved forward, to undo it. */
  readonly previousLink: ChainLink | null;
  /** Stars this mark gave, to take back the same (RN-TAR-ESTRELA-004); absent when none. */
  readonly starsEarned?: number;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

/** The member finished everything of the day: the event goes out once (RN-TAR-QUADRO-018). Id: `<date>~<memberId>`. */
export interface DayCompleted extends Doc {
  readonly kind: 'DAYDONE';
  readonly completedAt: string;
}

/** A task kept to be created again (RN-TAR-MODELO-001): no date, no members. */
export interface TaskTemplate extends Doc {
  readonly kind: 'TEMPLATE';
  readonly type: TaskType;
  readonly title: string;
  readonly icon: string | null;
  readonly description: string | null;
  readonly recurrence: Recurrence | null;
  readonly dayParts: ReadonlyArray<DayPart>;
  /** `HH:MM` to suggest, not an instant. */
  readonly localTime: string | null;
  /** Out of the box: only the id and the version stay. */
  readonly deleted: boolean;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

/** Stars of a member; the id is the member's. `total - reserved` is what can be used (ADR-0090). */
export interface StarBalance extends Doc {
  readonly kind: 'BALANCE';
  /** Sum of the statement. */
  readonly total: number;
  /** Held by requests without an answer. */
  readonly reserved: number;
}

export type StarKind = 'earned' | 'reversed' | 'redeemed' | 'adjusted';

/** A line of the statement, never changed nor deleted. Id: `<memberId>~<id of its event>`, in the order of time. */
export interface StarEntry extends Doc {
  readonly kind: 'STAR';
  readonly memberId: string;
  readonly at: string;
  readonly movement: StarKind;
  readonly amount: number;
  readonly label: string;
  readonly actorMemberId: string;
}

export interface Reward extends Doc {
  readonly kind: 'REWARD';
  readonly title: string;
  readonly icon: string | null;
  readonly description: string | null;
  readonly cost: number;
  /** `null`: for everybody, also for whoever joins later. */
  readonly memberIds: ReadonlyArray<string> | null;
  /** Only the id, the version and what follows stay. */
  readonly deleted: boolean;
  /** Requests that were waiting when it was deleted. */
  readonly cancelled: ReadonlyArray<{ readonly requestId: string; readonly memberId: string }>;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

/** A dependent asked for a reward, with its title and cost at that moment. */
export interface RewardRequest extends Doc {
  readonly kind: 'REQUEST';
  readonly rewardId: string;
  readonly title: string;
  readonly cost: number;
  readonly memberId: string;
  readonly requestedAt: string;
  readonly status: 'waiting' | 'accepted' | 'declined' | 'cancelled';
  readonly decidedBy: string | null;
  readonly decidedAt: string | null;
}

export type EventWhen =
  | { readonly allDay: false; readonly start: string; readonly end: string | null }
  /** Dates only, the same in every zone (DEC-1244); the last day is included. */
  | { readonly allDay: true; readonly startDate: string; readonly endDate: string };

export type EventReminder = 'atStart' | '10min' | '30min' | '1hour' | '1day' | 'dayBeforeAt9';

/** A change to one occurrence only (RN-TAR-CALENDARIO-007). A field that is absent follows the event. */
export interface EventChange {
  readonly deleted?: true;
  readonly title?: string;
  readonly when?: EventWhen;
  readonly memberIds?: ReadonlyArray<string>;
  readonly location?: string | null;
  readonly notes?: string | null;
  readonly reminders?: ReadonlyArray<EventReminder>;
  readonly timeZone?: string | null;
}

/** An event of the family calendar. `EVENT#` is the outbox, so the kind is another word. */
export interface CalendarEvent extends Doc {
  readonly kind: 'CALEVENT';
  readonly title: string;
  /** The first occurrence. */
  readonly when: EventWhen;
  /** Empty: the whole family (RN-TAR-CALENDARIO-006). */
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly notes: string | null;
  /** "This and the next ones" ends it on the day before (`until`) and starts another event. */
  readonly recurrence: ScheduledRecurrence | null;
  readonly reminders: ReadonlyArray<EventReminder>;
  /** Zone of the device that created it; a reminder at 9 o'clock needs it (PQ-1265). */
  readonly timeZone: string | null;
  /** Changes to one occurrence only, by its original date. */
  readonly exceptions: Readonly<Record<string, EventChange>>;
  /** Only the id and the version stay. */
  readonly deleted: boolean;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

export type CalendarDetail = 'full' | 'busyOnly';

/** A calendar from outside the app and what the person who connected it chose to show (RN-TAR-AGENDA-006). */
export interface ConnectedCalendar {
  /** The id of the connection in a link; in an account, also the position of the calendar (`connections.ts`). */
  readonly calendarId: string;
  /** Id in the provider; `null` in a link. */
  readonly providerId: string | null;
  readonly name: string;
  readonly enabled: boolean;
  readonly detail: CalendarDetail;
  /** `null`: the whole family. */
  readonly ownerMemberId: string | null;
}

/** A Google account with its calendars, or a link, which is one calendar (ADR-0088). Never the token nor the link. */
export interface CalendarConnection extends Doc {
  readonly kind: 'CONNECTION';
  readonly provider: 'google' | 'link';
  readonly connectedBy: string;
  /** E-mail of the account, only for who connected it; `null` in a link. */
  readonly accountLabel: string | null;
  readonly calendars: ReadonlyArray<ConnectedCalendar>;
  /** The problem already announced, once for the whole account, and the credential that had it. */
  readonly broken?: { readonly reason: 'reauthRequired' | 'notUpdating'; readonly credential: number } | null;
  readonly deleted: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Token or link of a connection, encrypted. It stays in the write table: the projector never copies it (RNF-SEG-021). */
export interface ConnectionCredential extends Doc {
  readonly kind: 'CREDENTIAL';
  /** `null`: erased. */
  readonly cipher: string | null;
}

/** A connection the person started and has not finished in the browser (ADR-0088). It works once and for a few minutes. */
export interface PendingConnection extends Doc {
  readonly kind: 'PENDING';
  /** The `state` that goes to the provider and comes back. */
  readonly id: string;
  readonly startedBy: string;
  readonly platform: Platform;
  /** The account to connect again; `null`: a new one. */
  readonly connectionId: string | null;
  /** PKCE: useless without the code, which only the person who authorizes receives. */
  readonly verifier: string;
  readonly used: boolean;
  /** In seconds, for the TTL of the table. */
  readonly expiresAt: number;
}

/** A reminder asked for and not cancelled, and what was asked, to know when it has to be asked again. */
export interface PlannedReminder {
  readonly reminderId: string;
  readonly fireAt: string;
  readonly fingerprint: string;
}

/** Reminders of a task or of an event that are waiting (ADR-0089, item 4). It stays in the write table. Id: `task~<id>` or `event~<id>`. */
export interface ReminderPlan extends Doc {
  readonly kind: 'REMINDERS';
  readonly waiting: ReadonlyArray<PlannedReminder>;
  /** When the first one goes off and the next one has to be asked for; `null`: nothing is waiting. */
  readonly nextAt: string | null;
  /** In seconds, for the TTL of the table: only in a plan with nothing waiting. */
  readonly expiresAt?: number;
}

export type Platform = 'web' | 'android' | 'ios';

export interface DocMap {
  readonly TASK: TaskSeries;
  readonly MARK: TaskMark;
  readonly DAYDONE: DayCompleted;
  readonly TEMPLATE: TaskTemplate;
  readonly BALANCE: StarBalance;
  readonly STAR: StarEntry;
  readonly REWARD: Reward;
  readonly REQUEST: RewardRequest;
  readonly CALEVENT: CalendarEvent;
  readonly CONNECTION: CalendarConnection;
  readonly CREDENTIAL: ConnectionCredential;
  readonly PENDING: PendingConnection;
  readonly REMINDERS: ReminderPlan;
}
export type DocKind = keyof DocMap;
export type AnyDoc = DocMap[DocKind];

/** Whether an operator blocked an account or a family (RN-BKO-ACAO-003), with a delivery guard of its own. */
export interface AccessState {
  readonly blocked: boolean;
  readonly updatedAt: string;
}

/** A member as this service knows it, from the identity events (ADR-0086, item 3). */
export interface DirectoryMember {
  readonly memberId: string;
  readonly kind: 'adult' | 'dependent';
  readonly role: 'admin' | 'member' | null;
  readonly userId: string | null;
  readonly status: 'active' | 'removed';
  /** Date the member left the family: from then on the rotation goes on without them (RN-TAR-CHORE-015). */
  readonly removedOn?: string;
  readonly updatedAt: string;
  /** The parts of the member that changed before `updatedAt`. */
  readonly partsAt?: Readonly<Partial<Record<'account' | 'role' | 'status', string>>> | undefined;
  /** State of the linked account. */
  readonly access?: AccessState | undefined;
}

/** Members in the order they joined, which is the order of the family. */
export interface FamilyDirectory {
  readonly familyId: string;
  readonly members: ReadonlyArray<DirectoryMember>;
  readonly access?: AccessState | undefined;
}
