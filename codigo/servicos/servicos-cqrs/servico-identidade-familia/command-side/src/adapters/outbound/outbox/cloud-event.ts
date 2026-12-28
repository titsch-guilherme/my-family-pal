import type { CloudEvent } from '@mfp/contracts';
import type { AnyDomainEvent } from '../../../domain/events.ts';
import type { EventMetadata } from '../../../ports/identity-repository.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Outbox retention (ADR-0020 / 04-dados): 90 days, through the DynamoDB TTL. */
export const OUTBOX_TTL_SECONDS = 90 * 24 * 60 * 60;

/** Domain event -> CloudEvents 1.0 envelope with the project extensions (ADR-0018). */
export const toCloudEvent = (event: AnyDomainEvent, meta: EventMetadata): CloudEvent<AnyDomainEvent['data']> => ({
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
  actortype: event.actor ?? meta.actorType,
  // Which operator it was is for the audit trail only.
  ...(meta.actorId && !event.actor && meta.actorType !== 'admin' ? { actorid: meta.actorId } : {}),
  ...(meta.origin && !event.actor ? { actorvia: meta.origin.via, actorclient: meta.origin.client } : {}),
  traceparent: meta.traceparent,
  data: event.data,
});

/** Outbox item of the `-write` table: `PK=FAMILY#<familyId>` (`USER#<userId>` for account events), `SK=EVENT#<ulid>`. */
export interface OutboxItem {
  readonly PK: string;
  readonly SK: string;
  readonly entity: 'Event';
  readonly detailType: string;
  readonly detail: CloudEvent;
  readonly expiresAt: number;
}

export const toOutboxItem = (event: AnyDomainEvent, cloudEvent: CloudEvent, now: Date): OutboxItem => ({
  PK: event.subject.startsWith('user/') ? `USER#${event.aggregateId}` : `FAMILY#${cloudEvent.familyid}`,
  SK: `EVENT#${cloudEvent.id}`,
  entity: 'Event',
  detailType: cloudEvent.type,
  detail: cloudEvent,
  expiresAt: Math.floor(now.getTime() / 1000) + OUTBOX_TTL_SECONDS,
});
