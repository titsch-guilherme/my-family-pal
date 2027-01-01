import { traceFromMessage, traceLogFields, type SqsBatchResponseLike, type Worker } from '@mfp/service-kit';
import type { CatalogBatchWorker } from '../../../application/catalog-batch-worker.ts';
import type { BatchStep } from '../../../ports/catalog-batches.ts';

/** Times the queue delivers a message before the DLQ: the infrastructure uses this same number. */
export const MAX_RECEIVES = 5;

interface BatchQueueEvent {
  readonly Records: ReadonlyArray<{ readonly messageId: string; readonly body: string; readonly attributes?: { readonly ApproximateReceiveCount?: string } }>;
}

/** SQS input adapter of the batches: one slice per message. The logs never say what is in the lines. */
export const createCatalogBatchHandler =
  (batches: CatalogBatchWorker, { log: root, metrics, totals }: Worker) =>
  async ({ Records }: BatchQueueEvent): Promise<SqsBatchResponseLike> => {
    const batchItemFailures: { itemIdentifier: string }[] = [];
    for (const { messageId, body, attributes } of Records) {
      const step = JSON.parse(body) as BatchStep;
      const trace = traceFromMessage(step.traceparent);
      const log = root.child({ operation: 'catalog-batch', message_id: messageId, ...traceLogFields(trace), correlation_id: step.correlationId, batch_id: step.batchId, phase: step.phase, from: step.from });
      try {
        await batches.run({ ...step, traceparent: trace.traceparent });
        log.info({ outcome: 'ok' }, 'slice processed');
      } catch (error) {
        log.error({ outcome: 'error', error_code: error instanceof Error ? error.name : 'unknown' }, 'slice failed');
        metrics.count('CatalogBatchSliceFailed', { kind: step.phase });
        totals.count('EventFailed');
        if (Number(attributes?.ApproximateReceiveCount ?? 1) >= MAX_RECEIVES) await batches.giveUp(step);
        batchItemFailures.push({ itemIdentifier: messageId });
      }
    }
    return { batchItemFailures };
  };
