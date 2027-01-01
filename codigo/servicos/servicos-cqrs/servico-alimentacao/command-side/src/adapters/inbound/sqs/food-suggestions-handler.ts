import type { CloudEvent } from '@mfp/contracts';
import { traceFromMessage, traceLogFields, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { collectSuggestion } from '../../../application/food-suggestions.ts';

/** SQS input adapter of `EVT-FoodCreated`: one message at a time, and only the ones that fail come back. */
export const createFoodSuggestionsHandler =
  (collect: ReturnType<typeof collectSuggestion>, { log: root, totals }: Worker) =>
  async ({ Records }: SqsEventLike): Promise<{ batchItemFailures: { itemIdentifier: string }[] }> => {
    const batchItemFailures: { itemIdentifier: string }[] = [];
    for (const { messageId, body } of Records) {
      let log = root.child({ operation: 'food-suggestions' });
      try {
        const { correlationid, traceparent, familyid, data } = (JSON.parse(body) as { detail: CloudEvent<{ foodId: string }> }).detail;
        log = log.child({ ...traceLogFields(traceFromMessage(traceparent)), correlation_id: correlationid });
        const changed = await collect({ familyId: familyid, foodId: data.foodId });
        // The food would tell which family suggested the product.
        log.info({ outcome: 'ok', changed }, 'product looked at');
      } catch (error) {
        log.error({ outcome: 'error', error_code: error instanceof Error ? error.name : 'unknown' }, 'product not looked at');
        totals.count('EventFailed');
        batchItemFailures.push({ itemIdentifier: messageId });
      }
    }
    return { batchItemFailures };
  };
