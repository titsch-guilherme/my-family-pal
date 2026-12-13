import type { CloudEvent } from '@mfp/contracts';
import type { ItemViewRepository } from '../ports/item-view-repository.ts';
import { SERVICE_SLUG } from '../service-info.ts';

/** Consumed event type (published by the command-side of the same service in this sample). */
export const ITEM_CREATED_TYPE = `mfp.${SERVICE_SLUG}.ItemCreated.v1`;

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

interface ItemCreatedData {
  readonly itemId: string;
  readonly name: string;
  readonly quantity: number;
  readonly version: number;
}

const isItemCreatedData = (data: unknown): data is ItemCreatedData => {
  const d = data as Partial<ItemCreatedData> | null;
  return (
    !!d &&
    typeof d.itemId === 'string' &&
    typeof d.name === 'string' &&
    typeof d.quantity === 'number' &&
    typeof d.version === 'number'
  );
};

/**
 * Idempotent projector: applies `ItemCreated` to the projection. Redelivery or older event => `skipped`;
 * unknown type => `ignored` (acknowledges the message without error, avoiding a DLQ for an irrelevant event).
 * Invalid data of a known type throws (the message goes to retry/DLQ).
 */
export const projectItemCreated =
  (items: ItemViewRepository) =>
  async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (event.type !== ITEM_CREATED_TYPE) return 'ignored';
    if (!isItemCreatedData(event.data)) throw new Error(`Event ${event.id} has invalid data for ${event.type}.`);
    return items.upsertIfNewer({
      itemId: event.data.itemId,
      familyId: event.familyid,
      name: event.data.name,
      quantity: event.data.quantity,
      createdAt: event.time,
      version: event.data.version,
      lastEventId: event.id,
    });
  };

export type ItemCreatedProjector = ReturnType<typeof projectItemCreated>;
