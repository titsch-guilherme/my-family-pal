// Applies a version of the base food catalog artifact to the service (RF-ALI-ALIMENTO-017 C03 to C06, RN-ALI-ALIMENTO-019,
// ADR-0074 items 3 and 4): the same version twice does nothing; a new version writes only new or changed items, marks
// as inactive what left the artifact (never deleting) and never overwrites an operator's correction (`backoffice`).
// The base recipe catalog is applied by the same rules, in its own partition (RF-ALI-RECEITA-011, ADR-0074 item 8).
import { createHash } from 'node:crypto';
import { stable } from '../domain/stable-json.ts';
import type { BaseCatalogLoadStore, BaseItemKey } from '../ports/base-catalog-load.ts';

export interface ArtifactItem extends Readonly<Record<string, unknown>> {
  readonly foodId: string;
  readonly barcode: string | null;
}

export interface RecipeArtifactItem extends Readonly<Record<string, unknown>> {
  readonly recipeId: string;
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

export { stable };

export const itemHash = (item: unknown): string => createHash('sha256').update(stable(item)).digest('hex');

export function applyBaseCatalog(store: BaseCatalogLoadStore, version: string, items: ReadonlyArray<ArtifactItem>): Promise<LoadReport>;
export function applyBaseCatalog(store: BaseCatalogLoadStore, version: string, items: ReadonlyArray<RecipeArtifactItem>, key: 'recipeId'): Promise<LoadReport>;
export async function applyBaseCatalog(store: BaseCatalogLoadStore, version: string, items: ReadonlyArray<ArtifactItem | RecipeArtifactItem>, key: BaseItemKey = 'foodId'): Promise<LoadReport> {
  if ((await store.appliedVersion()) === version) {
    return { version, status: 'already-applied', written: 0, unchanged: 0, deactivated: 0, conflicts: [] };
  }
  const stored = new Map((await store.listStored()).map((s) => [s.itemId, s]));
  let written = 0;
  let unchanged = 0;
  let deactivated = 0;
  const conflicts: string[] = [];
  const inArtifact = new Set<string>();
  for (const item of items) {
    const itemId = item[key] as string;
    inArtifact.add(itemId);
    const current = stored.get(itemId);
    if (current?.origin === 'backoffice') {
      conflicts.push(itemId);
      continue;
    }
    const hash = itemHash(item);
    if (current && current.itemHash === hash && current.active === (item['active'] !== false)) {
      unchanged++;
      continue;
    }
    if ((await store.put(itemId, item, hash, version)) === 'backoffice') {
      conflicts.push(itemId);
      continue;
    }
    const barcode = item['barcode'];
    if (typeof barcode === 'string' && barcode !== '') await store.putBarcode(barcode, itemId);
    written++;
  }
  for (const s of stored.values()) {
    if (inArtifact.has(s.itemId) || !s.active || s.origin === 'backoffice') continue;
    await store.deactivate(s.itemId, version);
    deactivated++;
  }
  const report: LoadReport = { version, status: 'applied', written, unchanged, deactivated, conflicts: conflicts.sort() };
  await store.setAppliedVersion(version, { ...report });
  return report;
}
