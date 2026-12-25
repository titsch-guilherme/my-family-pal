import type { CloudEvent } from '@mfp/contracts';
import { traceFromMessage, traceLogFields, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { recomputeBaseFoodRecipes } from '../../../application/base-food-recipes.ts';

/**
 * SQS input adapter of `EVT-BaseFoodChanged`. The messages of one delivery are one piece of work: finding the recipes costs the
 * same for one item or for a thousand. A failure brings all of them back, which is safe.
 */
export const createBaseFoodRecipesHandler =
  (recompute: ReturnType<typeof recomputeBaseFoodRecipes>, { log: root }: Worker) =>
  async ({ Records }: SqsEventLike): Promise<void> => {
    const events = Records.map(({ body }) => (JSON.parse(body) as { detail: CloudEvent<{ baseFoodId: string }> }).detail);
    const [first] = events;
    if (!first) return;
    const trace = traceFromMessage(first.traceparent);
    const log = root.child({ operation: 'base-food-recipes', ...traceLogFields(trace), correlation_id: first.correlationid });
    const foodIds = new Set(events.map(({ data }) => data.baseFoodId));
    try {
      const recipes = await recompute(foodIds, { correlationId: first.correlationid, traceparent: trace.traceparent, causationId: first.id });
      log.info({ outcome: 'ok', items: foodIds.size, recipes }, 'recipes recomputed');
    } catch (error) {
      log.error({ outcome: 'error', error_code: error instanceof Error ? error.name : 'unknown' }, 'recipes not recomputed');
      throw error;
    }
  };
