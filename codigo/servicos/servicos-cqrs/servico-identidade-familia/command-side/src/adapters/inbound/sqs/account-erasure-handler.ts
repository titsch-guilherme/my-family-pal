import type { CloudEvent } from '@mfp/contracts';
import { createEventConsumer, type SqsBatchResponseLike, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { AccountErasure } from '../../../application/account-erasure.ts';
import { NO_FAMILY } from '../../../domain/events.ts';

/**
 * EventBridge delivers the whole event through SQS, the CloudEvent in `detail` (03-cqrs-e-eventos §1); the raw
 * CloudEvent is accepted too (tests, DLQ redrive). Account events carry `familyid: none`.
 */
export const parseAccountEvent = (body: string): CloudEvent => {
  const parsed = JSON.parse(body) as { detail?: unknown };
  const event = (parsed.detail ?? parsed) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string') {
    throw new Error('Message is not a valid CloudEvent 1.0.');
  }
  return event as CloudEvent;
};

/** SQS input adapter of the account erasure: failed messages go back to the queue, then to the DLQ (alarm). */
export const createAccountErasureHandler = (
  erase: AccountErasure,
  worker: Worker,
): ((event: SqsEventLike) => Promise<SqsBatchResponseLike>) =>
  createEventConsumer({ worker, projection: 'account-erasure', parse: parseAccountEvent, noFamily: NO_FAMILY }, (event) => erase(event));
