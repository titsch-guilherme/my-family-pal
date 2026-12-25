import type { CloudEvent } from '@mfp/contracts';
import type { RecordKind } from '../../../domain/events.ts';
import { ConcurrentUpdateError, type BaseCatalog, type BaseRecipes, type Commit, type StoredRecord, type WriteStore } from '../../../ports/write-store.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

const key = (familyId: string, kind: RecordKind, id: string) => `${familyId}#${kind}#${id}`;

/** In-memory adapter: tests and local runs. State + outbox in the same "commit", with the same version checks. */
export class MemoryWriteStore implements WriteStore {
  readonly records = new Map<string, StoredRecord>();
  readonly outbox: CloudEvent[] = [];

  get<T>(familyId: string, kind: RecordKind, id: string): Promise<StoredRecord<T> | undefined> {
    return Promise.resolve(structuredClone(this.records.get(key(familyId, kind, id))) as StoredRecord<T> | undefined);
  }

  list<T>(familyId: string, kind: RecordKind, idPrefix = ''): Promise<ReadonlyArray<StoredRecord<T>>> {
    const prefix = `${familyId}#${kind}#${idPrefix}`;
    return Promise.resolve([...this.records.entries()].filter(([k]) => k.startsWith(prefix)).map(([, r]) => structuredClone(r) as StoredRecord<T>));
  }

  commit(commit: Commit): Promise<void> {
    const versionOf = (k: string) => this.records.get(k)?.version ?? 0;
    for (const { record, expectedVersion } of commit.puts) {
      if (versionOf(key(record.familyId, record.kind, record.id)) !== expectedVersion) return Promise.reject(new ConcurrentUpdateError());
    }
    for (const d of commit.deletes) {
      if (versionOf(key(d.familyId, d.kind, d.id)) !== d.expectedVersion) return Promise.reject(new ConcurrentUpdateError());
    }
    for (const { record } of commit.puts) this.records.set(key(record.familyId, record.kind, record.id), structuredClone(record));
    for (const d of commit.deletes) this.records.delete(key(d.familyId, d.kind, d.id));
    for (const event of commit.events) this.outbox.push(toCloudEvent(event, commit.meta));
    return Promise.resolve();
  }
}

/** Base catalog from a list (seed of the local environment and of the tests). */
export class MemoryBaseRecipes<T extends { readonly recipeId: string }> implements BaseRecipes<T> {
  readonly #items: Map<string, T>;
  constructor(items: ReadonlyArray<T>) {
    this.#items = new Map(items.map((i) => [i.recipeId, i]));
  }
  get(recipeId: string): Promise<T | undefined> {
    return Promise.resolve(this.#items.get(recipeId));
  }
}

export class MemoryBaseCatalog<T extends { readonly foodId: string }> implements BaseCatalog<T> {
  readonly #items: Map<string, T>;
  constructor(items: ReadonlyArray<T>) {
    this.#items = new Map(items.map((i) => [i.foodId, i]));
  }
  get(foodId: string): Promise<T | undefined> {
    return Promise.resolve(this.#items.get(foodId));
  }
}
