import type { CloudEvent } from '@mfp/contracts';
import { createEventConsumer, type SqsBatchResponseLike, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { AccountErasure } from '../../../application/erase-account.ts';

/** EventBridge puts the CloudEvent in `detail`; a message sent again from the DLQ may be the event itself. */
const parse = (body: string): CloudEvent => {
  const message = JSON.parse(body) as { detail?: unknown };
  const event = (message.detail ?? message) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string') throw new Error('Message is not a valid CloudEvent 1.0.');
  return event as CloudEvent;
};

/** A message that fails goes back to the queue, and after the last attempt to the DLQ. Account events have no family. */
export const createAccountErasureHandler = (erase: AccountErasure, worker: Worker): ((event: SqsEventLike) => Promise<SqsBatchResponseLike>) =>
  createEventConsumer({ worker, projection: 'account-erasure', parse, noFamily: 'none' }, (event) => erase(event));
