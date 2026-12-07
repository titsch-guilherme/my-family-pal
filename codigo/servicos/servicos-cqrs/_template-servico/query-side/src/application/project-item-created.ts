import type { CloudEvent } from '@mfp/contracts';
import type { ItemViewRepository } from '../ports/item-view-repository.ts';
import { SERVICE_SLUG } from '../service-info.ts';

/** Tipo do evento consumido (publicado pelo command-side do mesmo serviço neste exemplo). */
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
 * Projetor idempotente: aplica `ItemCreated` na projeção. Reentrega ou evento mais antigo => `skipped`;
 * tipo desconhecido => `ignored` (confirma a mensagem sem erro, evitando DLQ por evento irrelevante).
 * Dado inválido de um tipo conhecido lança (a mensagem vai para retentativa/DLQ).
 */
export const projectItemCreated =
  (items: ItemViewRepository) =>
  async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (event.type !== ITEM_CREATED_TYPE) return 'ignored';
    if (!isItemCreatedData(event.data)) throw new Error(`Evento ${event.id} com dados inválidos para ${event.type}.`);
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
