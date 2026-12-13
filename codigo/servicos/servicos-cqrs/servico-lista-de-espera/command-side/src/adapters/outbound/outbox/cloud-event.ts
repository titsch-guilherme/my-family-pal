import type { CloudEvent } from '@mfp/contracts';
import type { DomainEvent } from '../../../domain/waitlist-entry.ts';
import type { EventMetadata } from '../../../ports/waitlist.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Event retention in the outbox (ADR-0020 / 04-dados): 90 days, via DynamoDB TTL. */
export const OUTBOX_TTL_SECONDS = 90 * 24 * 60 * 60;

/**
 * CloudEvents 1.0 envelope without `familyid`: the waitlist belongs to no family (ADR-0037, consequences). The core
 * type still requires it, so the service uses this narrower one until `@mfp/contracts` makes it optional.
 */
export type WaitlistCloudEvent = Omit<CloudEvent, 'familyid'>;

/** Domain event -> CloudEvent (ADR-0018). Never carries the email (ADR-0037 §1). */
export const toCloudEvent = (event: DomainEvent, meta: EventMetadata): WaitlistCloudEvent => ({
  specversion: '1.0',
  id: event.eventId,
  source: `mfp/${SERVICE_NAME}`,
  type: `mfp.${SERVICE_SLUG}.${event.type}.v${event.major}`,
  time: event.occurredAt,
  datacontenttype: 'application/json',
  subject: `entry/${event.aggregateId}`,
  aggregateid: event.aggregateId,
  correlationid: meta.correlationId,
  ...(meta.causationId ? { causationid: meta.causationId } : {}),
  actortype: meta.actorType,
  ...(meta.traceparent ? { traceparent: meta.traceparent } : {}),
  data: event.data,
});

/** Outbox item in the `-write` table: `PK=ENTRY#<entryId>`, `SK=EVENT#<ulid>`. */
export interface OutboxItem {
  readonly PK: string;
  readonly SK: string;
  readonly entity: 'Event';
  readonly detailType: string;
  readonly detail: WaitlistCloudEvent;
  readonly expiresAt: number;
}

export const toOutboxItem = (cloudEvent: WaitlistCloudEvent, now: Date): OutboxItem => ({
  PK: `ENTRY#${cloudEvent.aggregateid}`,
  SK: `EVENT#${cloudEvent.id}`,
  entity: 'Event',
  detailType: cloudEvent.type,
  detail: cloudEvent,
  expiresAt: Math.floor(now.getTime() / 1000) + OUTBOX_TTL_SECONDS,
});
