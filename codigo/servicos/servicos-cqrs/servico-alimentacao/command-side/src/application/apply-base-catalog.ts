// Applies a version of the base food catalog artifact to the service (RF-ALI-ALIMENTO-017 C03 to C06, RN-ALI-ALIMENTO-019,
// ADR-0074 items 3 and 4): the same version twice does nothing; a new version writes only new or changed items, marks
// as inactive what left the artifact (never deleting) and never overwrites an operator's correction (`backoffice`).
import { createHash } from 'node:crypto';
import type { BaseCatalogLoadStore } from '../ports/base-catalog-load.ts';

export interface ArtifactItem extends Readonly<Record<string, unknown>> {
  readonly foodId: string;
  readonly barcode: string | null;
}

export interface LoadReport {
  readonly version: string;
  readonly status: 'applied' | 'already-applied';
  readonly written: number;
  readonly unchanged: number;
  readonly deactivated: number;
  /** Items an operator corrected: the load left them as they are (ADR-0074 item 4). */
  readonly conflicts: string[];
}

/** Stable JSON (sorted keys): the same item always hashes the same. */
export function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable((value as Record<string, unknown>)[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export const itemHash = (item: unknown): string => createHash('sha256').update(stable(item)).digest('hex');

export async function applyBaseCatalog(store: BaseCatalogLoadStore, version: string, items: ReadonlyArray<ArtifactItem>): Promise<LoadReport> {
  if ((await store.appliedVersion()) === version) {
    return { version, status: 'already-applied', written: 0, unchanged: 0, deactivated: 0, conflicts: [] };
  }
  const stored = new Map((await store.listStored()).map((s) => [s.foodId, s]));
  let written = 0;
  let unchanged = 0;
  let deactivated = 0;
  const conflicts: string[] = [];
  const inArtifact = new Set<string>();
  for (const item of items) {
    inArtifact.add(item.foodId);
    const current = stored.get(item.foodId);
    if (current?.origin === 'backoffice') {
      conflicts.push(item.foodId);
      continue;
    }
    const hash = itemHash(item);
    if (current && current.itemHash === hash && current.active === (item['active'] !== false)) {
      unchanged++;
      continue;
    }
    if ((await store.put(item, hash, version)) === 'backoffice') {
      conflicts.push(item.foodId);
      continue;
    }
    if (item.barcode) await store.putBarcode(item.barcode, item.foodId);
    written++;
  }
  for (const s of stored.values()) {
    if (inArtifact.has(s.foodId) || !s.active || s.origin === 'backoffice') continue;
    await store.deactivate(s.foodId, version);
    deactivated++;
  }
  const report: LoadReport = { version, status: 'applied', written, unchanged, deactivated, conflicts: conflicts.sort() };
  await store.setAppliedVersion(version, { ...report });
  return report;
}
