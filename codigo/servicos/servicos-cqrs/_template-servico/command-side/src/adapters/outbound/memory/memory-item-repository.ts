import type { CloudEvent } from '@mfp/contracts';
import { ConflictError } from '@mfp/service-kit/errors';
import type { Item } from '../../../domain/item.ts';
import type { CreateItemCommit, ItemRepository } from '../../../ports/item-repository.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

/** Adaptador em memória: testes e execução local. Estado + outbox no mesmo "commit". */
export class MemoryItemRepository implements ItemRepository {
  readonly items = new Map<string, Item>();
  readonly outbox: CloudEvent[] = [];

  create(commit: CreateItemCommit): Promise<void> {
    const key = `${commit.item.familyId}#${commit.item.itemId}`;
    if (this.items.has(key)) return Promise.reject(new ConflictError('O item já existe.', 'item-already-exists'));
    this.items.set(key, commit.item);
    for (const event of commit.events) this.outbox.push(toCloudEvent(event, commit.meta));
    return Promise.resolve();
  }
}
