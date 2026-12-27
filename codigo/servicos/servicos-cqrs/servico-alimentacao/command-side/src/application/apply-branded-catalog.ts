// Applies a version of the branded product artifact (RF-ALI-ALIMENTO-017 and -020, ADR-0074 items 3 and 4), with the same
// rules as the base catalog (`apply-base-catalog.ts`): only new or changed items are written, what left the artifact is
// marked inactive and never deleted, and an operator's correction stays. There are hundreds of thousands of items, so it
// goes shard by shard: each one records the version when it is done, and an interrupted load goes on from the next.
import { shardOf } from '../domain/branded-food.ts';
import type { BrandedCatalogLoadStore, BrandedItem, HashedItem } from '../ports/branded-catalog-load.ts';
import { itemHash } from './apply-base-catalog.ts';

export interface BrandedLoadReport {
  readonly version: string;
  /** False when the time ran out: the next run does the shards that are left. */
  readonly finished: boolean;
  readonly shards: number;
  readonly written: number;
  readonly unchanged: number;
  readonly deactivated: number;
  readonly conflicts: number;
}

const SHARDS_AT_ONCE = 8;

type Counts = { written: number; unchanged: number; deactivated: number; conflicts: number };

async function applyShard(store: BrandedCatalogLoadStore, version: string, shard: string, items: ReadonlyArray<BrandedItem>): Promise<Counts> {
  const counts: Counts = { written: 0, unchanged: 0, deactivated: 0, conflicts: 0 };
  const stored = new Map((await store.listStored(shard)).map((s) => [s.itemId, s]));
  const fresh: HashedItem[] = [];
  for (const item of items) {
    const current = stored.get(item.foodId);
    stored.delete(item.foodId);
    const hashed = { item, itemHash: itemHash(item).slice(0, 16) };
    if (!current) fresh.push(hashed);
    else if (current.origin === 'backoffice') counts.conflicts++;
    else if (current.active && current.itemHash === hashed.itemHash) counts.unchanged++;
    else if ((await store.replace(hashed, version)) === 'backoffice') counts.conflicts++;
    else counts.written++;
  }
  await store.create(fresh, version);
  counts.written += fresh.length;
  // What is left in `stored` is not in the artifact any more.
  for (const s of stored.values()) {
    if (!s.active || s.origin === 'backoffice') continue;
    await store.deactivate(s.itemId, version);
    counts.deactivated++;
  }
  await store.setAppliedVersion(shard, version, counts);
  return counts;
}

/** `items` come grouped by shard, as the generator writes them. `hasTime` is asked before each shard. */
export async function applyBrandedCatalog(
  store: BrandedCatalogLoadStore,
  version: string,
  items: AsyncIterable<BrandedItem>,
  hasTime: () => boolean = () => true,
): Promise<BrandedLoadReport> {
  const total = { shards: 0, written: 0, unchanged: 0, deactivated: 0, conflicts: 0 };
  const running = new Set<Promise<void>>();
  const seen = new Set<string>();
  let failure: unknown;
  let finished = true;

  const start = async (shard: string, group: BrandedItem[]) => {
    if (seen.has(shard)) throw new Error(`the artifact is not grouped by shard: ${shard} appears twice`);
    seen.add(shard);
    if (running.size >= SHARDS_AT_ONCE) await Promise.race(running);
    if (failure) throw failure;
    if (!hasTime()) { finished = false; return; }
    const run: Promise<void> = (async () => {
      if ((await store.appliedVersion(shard)) === version) return;
      const counts = await applyShard(store, version, shard, group);
      total.shards++;
      for (const k of ['written', 'unchanged', 'deactivated', 'conflicts'] as const) total[k] += counts[k];
    })().catch((error: unknown) => { failure ??= error; }).finally(() => running.delete(run));
    running.add(run);
  };

  let shard: string | undefined;
  let group: BrandedItem[] = [];
  try {
    for await (const item of items) {
      const of = shardOf(item.foodId);
      if (shard !== undefined && of !== shard) {
        await start(shard, group);
        group = [];
        if (!finished) break;
      }
      shard = of;
      group.push(item);
    }
    if (finished && shard !== undefined) await start(shard, group);
  } finally {
    await Promise.all(running);
  }
  if (failure) throw failure;
  return { version, finished, ...total };
}
