// Domain events of the tasks and of the calendar. `data` follows `codigo/contratos/planner/events/<Name>.v1.json`: ids, dates and types only,
// never a title or a description (RNF-PRIV-019). The CloudEvent envelope is built by the outbox.
import type { CalendarDetail, CalendarProblem, StarKind, TaskType } from '@mfp/servico-tarefas-e-calendario-shared';

export type DisconnectReason = 'requested' | 'memberLeft' | 'memberRemoved' | 'accountDeleted' | 'familyDeleted';

/** What the notification opens. */
export type ReminderTarget =
  | { readonly kind: 'task'; readonly seriesId: string; readonly occurrenceKey: string }
  | { readonly kind: 'event'; readonly eventId: string; readonly occurrenceDate: string | null };

export interface EventDataMap {
  readonly TaskCreated: { readonly seriesId: string; readonly type: TaskType; readonly memberIds: ReadonlyArray<string>; readonly open: boolean };
  readonly TaskUpdated: { readonly seriesId: string; readonly scope: 'this' | 'thisAndFollowing'; readonly newSeriesId?: string };
  readonly TaskDeleted: { readonly seriesId: string; readonly scope: 'this' | 'thisAndFollowing' | 'all' };
  readonly TaskOccurrenceCompleted: { readonly occurrenceKey: string; readonly type: TaskType; readonly completedBy: string; readonly completedAt: string };
  readonly TaskOccurrenceReopened: { readonly occurrenceKey: string };
  readonly TaskOccurrenceSkipped: { readonly occurrenceKey: string };
  readonly TaskOccurrenceUnskipped: { readonly occurrenceKey: string };
  readonly TaskOccurrenceClaimed: { readonly occurrenceKey: string; readonly memberId: string | null };
  readonly TaskTemplateSaved: { readonly templateId: string };
  readonly TaskTemplateDeleted: { readonly templateId: string };
  /** Without the reason of an adjustment, which is text of the family. */
  readonly StarsChanged: { readonly memberId: string; readonly amount: number; readonly kind: StarKind };
  readonly RewardSaved: { readonly rewardId: string; readonly cost: number };
  readonly RewardDeleted: { readonly rewardId: string };
  readonly RewardRequested: { readonly requestId: string; readonly rewardId: string; readonly memberId: string };
  readonly RewardRedeemed: { readonly rewardId: string; readonly memberId: string; readonly cost: number };
  readonly RewardRequestDeclined: { readonly requestId: string; readonly memberId: string };
  readonly CalendarEventCreated: { readonly eventId: string; readonly memberIds: ReadonlyArray<string> };
  readonly CalendarEventUpdated: { readonly eventId: string; readonly scope: 'this' | 'thisAndFollowing' | 'all' };
  readonly CalendarEventDeleted: { readonly eventId: string; readonly scope: 'this' | 'thisAndFollowing' | 'all' };
  readonly CalendarAccountConnected: { readonly connectionId: string; readonly provider: 'google' };
  readonly CalendarAccountDisconnected: { readonly connectionId: string; readonly reason: DisconnectReason };
  /** An account or, by link, a calendar. */
  readonly CalendarConnectionBroken: ({ readonly connectionId: string } | { readonly calendarId: string }) & { readonly reason: CalendarProblem };
  readonly ExternalCalendarAdded: { readonly calendarId: string; readonly kind: 'link' };
  readonly ExternalCalendarUpdated: { readonly calendarId: string; readonly enabled: boolean; readonly detail: CalendarDetail };
  readonly ExternalCalendarRemoved: { readonly calendarId: string };
  /** Only how many events changed (RNF-PRIV-018). */
  readonly ExternalCalendarSynced: { readonly calendarId: string; readonly added: number; readonly updated: number; readonly removed: number };
  /** The title goes encrypted (RNF-PRIV-019). The same id replaces the one before. */
  readonly ReminderScheduled: {
    readonly reminderId: string;
    readonly fireAt: string;
    readonly itemAt: string | null;
    readonly recipientMemberIds: ReadonlyArray<string>;
    readonly category: 'chore' | 'event';
    readonly target: ReminderTarget;
    readonly encryptedTitle: string;
  };
  readonly ReminderCancelled: { readonly reminderId: string };
  readonly TaskDayCompleted: { readonly memberId: string; readonly date: string };
}

export type EventName = keyof EventDataMap;

export interface DomainEvent<N extends EventName = EventName> {
  readonly type: N;
  readonly major: 1;
  readonly eventId: string;
  /** `family/<familyId>`: the CloudEvent `subject`. */
  readonly subject: string;
  readonly aggregateId: string;
  readonly familyId: string;
  readonly occurredAt: string;
  readonly data: EventDataMap[N];
}

export type AnyDomainEvent = { [N in EventName]: DomainEvent<N> }[EventName];
