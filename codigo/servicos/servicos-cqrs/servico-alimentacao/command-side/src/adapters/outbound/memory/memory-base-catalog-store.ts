import type { CloudEvent } from '@mfp/contracts';
import type { BaseItem, HistoryEntry, StoredBaseItem } from '../../../domain/base-catalog.ts';
import type { BaseCatalogStore, BaseItemWrite } from '../../../ports/base-catalog-store.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

/** In-memory adapter: tests and local runs, with the version and barcode checks of the table. */
export class MemoryBaseCatalogStore implements BaseCatalogStore {
  readonly items: Map<string, StoredBaseItem>;
  readonly history: HistoryEntry[] = [];
  readonly outbox: CloudEvent[] = [];

  constructor(items: ReadonlyArray<BaseItem>) {
    this.items = new Map(items.map((item) => [item.foodId, { item, version: 1 }]));
  }

  async find(foodId: string): Promise<StoredBaseItem | undefined> {
    return this.items.get(foodId);
  }

  async ownerOf(barcode: string): Promise<string | undefined> {
    return [...this.items.values()].find(({ item }) => item.barcode === barcode)?.item.foodId;
  }

  async write({ before, item, entry, event, meta }: BaseItemWrite): Promise<void> {
    const owner = item.barcode === null ? undefined : await this.ownerOf(item.barcode);
    if (this.items.get(item.foodId)?.version !== before.version || (owner !== undefined && owner !== item.foodId)) throw new ConcurrentUpdateError();
    this.items.set(item.foodId, { item, version: entry.version });
    this.history.push(entry);
    this.outbox.push(toCloudEvent(event, meta));
  }
}
