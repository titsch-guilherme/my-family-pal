// Domain events of the tasks and of the calendar. `data` follows `codigo/contratos/planner/events/<Name>.v1.json`: ids, dates and types only,
// never a title or a description (RNF-PRIV-019). The CloudEvent envelope is built by the outbox.
import type { StarKind, TaskType } from '@mfp/servico-tarefas-e-calendario-shared';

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
