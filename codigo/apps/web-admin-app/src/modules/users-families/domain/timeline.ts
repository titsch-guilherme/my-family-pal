// What happened to a family and to its accounts (RF-BKO-VISAO-006): the fact, who did it and when. Never a value.
import type { Reason } from './reason.ts';

export const EVENT_TYPES = ['account', 'family', 'nutrition', 'health', 'team'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type EventChannel = 'app' | 'web' | 'agent' | 'api' | 'mcp';

export interface TimelineEvent {
  readonly at: Date;
  /** Name of the domain event, or of the operation of the team. */
  readonly name: string;
  readonly who: { readonly kind: 'person' | 'assistant' | 'team' | 'system'; /** `null` for who is no longer in the family. */ readonly name: string | null };
  readonly channel: EventChannel | null;
  /** The member it is about, while in the family. */
  readonly memberName: string | null;
  /** Why the team did it. */
  readonly reason: string | null;
}

export interface TimelinePage {
  readonly events: readonly TimelineEvent[];
  readonly nextCursor: string | null;
}

/** A whole family, or one account. */
export type TimelineOwner = { readonly familyId: string } | { readonly userId: string };

/** Outbound port. Newest first, the last 12 months; the server writes each reading, with its reason, to the audit trail. */
export interface Timeline {
  read(owner: TimelineOwner, reason: Reason, options: { readonly type: EventType | null; readonly cursor?: string | undefined; readonly signal?: AbortSignal }): Promise<TimelinePage>;
}
