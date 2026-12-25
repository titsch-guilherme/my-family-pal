import type { CloudEvent } from '@mfp/contracts';
import type { BaseItem, HistoryEntry, StoredBaseItem } from '../../../domain/base-catalog.ts';
import { nameKey } from '../../../domain/catalog-batch.ts';
import type { BaseCatalogStore, BaseItemWrite } from '../../../ports/base-catalog-store.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import type { MemoryFoodSuggestions } from './memory-food-suggestions.ts';
import type { MemoryCatalogBatchStore } from './memory-catalog-batch-store.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

/** In-memory adapter: tests and local runs, with the version and barcode checks of the table. */
export class MemoryBaseCatalogStore implements BaseCatalogStore {
  readonly items: Map<string, StoredBaseItem>;
  readonly history: HistoryEntry[] = [];
  readonly outbox: CloudEvent[] = [];

  /** Where the lines of the batches are settled with the item. */
  readonly #batches: MemoryCatalogBatchStore | undefined;

  readonly #suggestions: MemoryFoodSuggestions | undefined;

  constructor(items: ReadonlyArray<BaseItem>, batches?: MemoryCatalogBatchStore, suggestions?: MemoryFoodSuggestions) {
    this.#batches = batches;
    this.#suggestions = suggestions;
    this.items = new Map(items.map((item) => [item.foodId, { item, version: 1 }]));
  }

  async find(foodId: string): Promise<StoredBaseItem | undefined> {
    return this.items.get(foodId);
  }

  async ownerOf(barcode: string): Promise<string | undefined> {
    return [...this.items.values()].find(({ item }) => item.barcode === barcode)?.item.foodId;
  }

  async findMany(foodIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, StoredBaseItem>> {
    return new Map(foodIds.flatMap((id) => (this.items.has(id) ? [[id, this.items.get(id)!] as const] : [])));
  }

  async ownersOf(barcodes: ReadonlyArray<string>): Promise<ReadonlyMap<string, string>> {
    return new Map([...this.items.values()].flatMap(({ item }) => (item.barcode !== null && barcodes.includes(item.barcode) ? [[item.barcode, item.foodId] as const] : [])));
  }

  async names(): Promise<ReadonlyMap<string, string>> {
    return new Map([...this.items.values()].map(({ item }) => [nameKey(item), item.foodId]));
  }

  async all(): Promise<ReadonlyArray<BaseItem>> {
    return [...this.items.values()].map(({ item }) => item);
  }

  async entries(keys: ReadonlyArray<Pick<HistoryEntry, 'foodId' | 'version'>>): Promise<ReadonlyMap<string, HistoryEntry>> {
    return new Map(this.history.filter((entry) => keys.some(({ foodId, version }) => entry.foodId === foodId && entry.version === version)).map((entry) => [entry.foodId, entry]));
  }

  async write({ before, item, entry, event, meta, line, suggestion }: BaseItemWrite): Promise<void> {
    const owner = item.barcode === null ? undefined : await this.ownerOf(item.barcode);
    if (this.items.get(item.foodId)?.version !== before?.version || (owner !== undefined && owner !== item.foodId)) throw new ConcurrentUpdateError();
    if (suggestion && !(await this.#suggestions?.settle(suggestion))) throw new ConcurrentUpdateError();
    if (line) this.#batches?.settle(line.batchId, { index: line.index, line: line.settled });
    this.items.set(item.foodId, { item, version: entry.version });
    this.history.push(entry);
    this.outbox.push(toCloudEvent(event, meta));
  }
}
