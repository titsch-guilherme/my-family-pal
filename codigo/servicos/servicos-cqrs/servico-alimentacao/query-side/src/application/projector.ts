import type { CloudEvent } from '@mfp/contracts';
import type { FoodReadModel, WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

const FOOD_EVENTS = new Set(['FoodCreated', 'FoodUpdated', 'FoodDeleted'].map((t) => `mfp.${SERVICE_SLUG}.${t}.v1`));

/**
 * Projector (SQS -> `-read`). The events are thin (ids only, RNF-PRIV-004), so it mirrors the CURRENT state of the
 * record the event points to: present in the write table -> upsert if newer; absent -> delete. That makes redelivery
 * and out-of-order delivery safe. Unknown types are acknowledged without error (no DLQ for irrelevant events).
 */
export const createProjector =
  (source: WriteModelSource, views: FoodReadModel) =>
  async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (!FOOD_EVENTS.has(event.type)) return 'ignored';
    const foodId = (event.data as { foodId?: unknown } | null)?.foodId;
    if (typeof foodId !== 'string') throw new Error(`Event ${event.id} has no foodId.`);
    const current = await source.getFamilyFood(event.familyid, foodId);
    if (!current) {
      await views.deleteFamilyFood(event.familyid, foodId);
      return 'applied';
    }
    return views.putFamilyFoodIfNewer(current);
  };

export type Projector = ReturnType<typeof createProjector>;
