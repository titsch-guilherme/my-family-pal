import { createEventConsumer, type SqsBatchResponseLike, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { AccountErasure } from '../../../application/erase-account.ts';
import { parseCloudEvent } from './cloud-event.ts';

/** A message that fails goes back to the queue, and after the last attempt to the DLQ. Account events have no family. */
export const createAccountErasureHandler = (erase: AccountErasure, worker: Worker): ((event: SqsEventLike) => Promise<SqsBatchResponseLike>) =>
  createEventConsumer({ worker, projection: 'account-erasure', parse: parseCloudEvent, noFamily: 'none' }, (event) => erase(event));
