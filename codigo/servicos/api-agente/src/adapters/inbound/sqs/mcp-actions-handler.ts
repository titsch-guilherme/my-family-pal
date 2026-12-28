import { createEventConsumer, type SqsBatchResponseLike, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { RecordMcpAction } from '../../../application/record-mcp-action.ts';
import { parseCloudEvent } from './cloud-event.ts';

/** A message that fails goes back to the queue, and after the last attempt to the DLQ. */
export const createMcpActionsHandler = (record: RecordMcpAction, worker: Worker): ((event: SqsEventLike) => Promise<SqsBatchResponseLike>) =>
  createEventConsumer({ worker, projection: 'mcp-actions', parse: parseCloudEvent, noFamily: 'none' }, (event) => record(event));
