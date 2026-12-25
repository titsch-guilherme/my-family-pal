import type { AdminCommand } from '@mfp/admin-kit/core';
import { exportOf, filterItems, type BaseItemFilter } from '../domain/catalog-export.ts';
import type { BaseCatalogStore } from '../ports/base-catalog-store.ts';
import type { BatchFiles } from '../ports/catalog-batches.ts';
import type { Clock, IdGenerator } from '../ports/write-store.ts';

export interface BaseCatalogExportDeps {
  readonly catalog: BaseCatalogStore;
  readonly files: BatchFiles;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

export interface ExportedBaseFoods {
  readonly items: number;
  readonly download: { readonly url: string; readonly fileName: string; readonly sizeBytes: number; readonly expiresAt: string };
}

/** RF-BKO-CATBASE-001 C03. It changes nothing, so it leaves no idempotency record: asking again makes another file. */
export const exportBaseFoods = ({ catalog, files, clock, ids }: BaseCatalogExportDeps): AdminCommand<BaseItemFilter, ExportedBaseFoods> => ({
  async execute(filter) {
    const items = filterItems(await catalog.all(), filter);
    const csv = exportOf(items);
    const fileName = `catalogo-base-${clock.now().toISOString().slice(0, 10)}.csv`;
    const { url, expiresAt } = await files.putExport(ids.next(), csv, fileName);
    return { result: { items: items.length, download: { url, fileName, sizeBytes: Buffer.byteLength(csv), expiresAt: expiresAt.toISOString() } } };
  },
});
