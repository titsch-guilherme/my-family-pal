import type { CloudEvent } from '@mfp/contracts';
import type { DomainEvent } from '../../../domain/item.ts';
import type { EventMetadata } from '../../../ports/item-repository.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Retenção do evento no outbox (ADR-0020 / 04-dados): 90 dias, via TTL do DynamoDB. */
export const OUTBOX_TTL_SECONDS = 90 * 24 * 60 * 60;

/** Evento de domínio -> envelope CloudEvents 1.0 com as extensões do projeto (ADR-0018). */
export const toCloudEvent = (event: DomainEvent, meta: EventMetadata): CloudEvent<DomainEvent['data']> => ({
  specversion: '1.0',
  id: event.eventId,
  source: `mfp/${SERVICE_NAME}`,
  type: `mfp.${SERVICE_SLUG}.${event.type}.v${event.major}`,
  time: event.occurredAt,
  datacontenttype: 'application/json',
  subject: `item/${event.aggregateId}`,
  familyid: event.familyId,
  aggregateid: event.aggregateId,
  correlationid: meta.correlationId,
  causationid: meta.causationId,
  actortype: meta.actorType,
  traceparent: meta.traceparent,
  data: event.data,
});

/** Item do outbox na tabela `-write`: `PK=FAMILY#<familyId>`, `SK=EVENT#<ulid>`. */
export interface OutboxItem {
  readonly PK: string;
  readonly SK: string;
  readonly entity: 'Event';
  readonly detailType: string;
  readonly detail: CloudEvent;
  readonly expiresAt: number;
}

export const toOutboxItem = (cloudEvent: CloudEvent, now: Date): OutboxItem => ({
  PK: `FAMILY#${cloudEvent.familyid}`,
  SK: `EVENT#${cloudEvent.id}`,
  entity: 'Event',
  detailType: cloudEvent.type,
  detail: cloudEvent,
  expiresAt: Math.floor(now.getTime() / 1000) + OUTBOX_TTL_SECONDS,
});
