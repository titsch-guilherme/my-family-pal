import type { CloudEvent } from '@mfp/contracts';
import type { DomainEvent } from '../../../domain/events.ts';
import type { EventMetadata } from '../../../ports/account-store.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Outbox retention (ADR-0020 / 04-dados): 90 days, through the DynamoDB TTL. */
export const OUTBOX_TTL_SECONDS = 90 * 24 * 60 * 60;

/** Domain event -> CloudEvents 1.0 envelope with the project extensions (ADR-0018). */
export const toCloudEvent = (event: DomainEvent, meta: EventMetadata): CloudEvent => ({
  specversion: '1.0',
  id: event.eventId,
  source: `mfp/${SERVICE_NAME}`,
  type: `mfp.${SERVICE_SLUG}.${event.type}.v${event.major}`,
  time: event.occurredAt,
  datacontenttype: 'application/json',
  subject: event.subject,
  familyid: event.familyId,
  aggregateid: event.aggregateId,
  correlationid: meta.correlationId,
  causationid: meta.causationId,
  actortype: meta.actorType,
  traceparent: meta.traceparent,
  data: event.data,
});

/** Outbox item: `PK=FAMILY#<familyId>`, `SK=EVENT#<ulid>`. */
export const toOutboxItem = (cloudEvent: CloudEvent) => ({
  PK: `FAMILY#${cloudEvent.familyid}`,
  SK: `EVENT#${cloudEvent.id}`,
  entity: 'Event',
  detailType: cloudEvent.type,
  detail: cloudEvent,
  expiresAt: Math.floor(Date.parse(cloudEvent.time) / 1000) + OUTBOX_TTL_SECONDS,
});
