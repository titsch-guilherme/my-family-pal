import type { CloudEvent } from '@mfp/contracts';
import { NO_FAMILY, type DomainEvent } from '../../../domain/events.ts';
import type { EventMetadata } from '../../../ports/write-store.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Retention of the event in the outbox (ADR-0020 / 04-dados): 90 days, through the DynamoDB TTL. */
export const OUTBOX_TTL_SECONDS = 90 * 24 * 60 * 60;

/**
 * Domain event -> CloudEvents 1.0 envelope with the project extensions (ADR-0018). `subject` is
 * `<kind>/<id>`: the projector reads that record from the write table (thin events, RNF-PRIV-004).
 */
export const toCloudEvent = (event: DomainEvent, meta: EventMetadata): CloudEvent<DomainEvent['data']> => ({
  specversion: '1.0',
  id: event.eventId,
  source: `mfp/${SERVICE_NAME}`,
  type: `mfp.${SERVICE_SLUG}.${event.type}.v${event.major}`,
  time: event.occurredAt,
  datacontenttype: 'application/json',
  subject: `${event.kind}/${event.aggregateId}`,
  familyid: event.familyId,
  aggregateid: event.aggregateId,
  correlationid: meta.correlationId,
  causationid: meta.causationId,
  actortype: meta.actorType,
  // Which operator it was is for the audit trail only.
  ...(meta.actorId && meta.actorType !== 'admin' ? { actorid: meta.actorId } : {}),
  ...(meta.origin ? { actorvia: meta.origin.via, actorclient: meta.origin.client } : {}),
  traceparent: meta.traceparent,
  data: event.data,
});

/** Outbox item in the `-write` table: `PK=FAMILY#<familyId>` (`CATALOG#events` for the base catalog), `SK=EVENT#<ulid>`. */
export interface OutboxItem {
  readonly PK: string;
  readonly SK: string;
  readonly entity: 'Event';
  readonly detailType: string;
  readonly detail: CloudEvent;
  readonly expiresAt: number;
}

export const toOutboxItem = (cloudEvent: CloudEvent, now: Date): OutboxItem => ({
  PK: cloudEvent.familyid === NO_FAMILY ? 'CATALOG#events' : `FAMILY#${cloudEvent.familyid}`,
  SK: `EVENT#${cloudEvent.id}`,
  entity: 'Event',
  detailType: cloudEvent.type,
  detail: cloudEvent,
  expiresAt: Math.floor(now.getTime() / 1000) + OUTBOX_TTL_SECONDS,
});
