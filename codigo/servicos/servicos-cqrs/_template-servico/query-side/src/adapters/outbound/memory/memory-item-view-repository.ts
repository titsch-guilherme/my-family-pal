import { ValidationError } from '@mfp/service-kit/errors';
import { decodePageToken, encodePageToken } from '../../../application/page-token.ts';
import type { ItemPage, ItemView } from '../../../domain/item-view.ts';
import type { ItemViewRepository } from '../../../ports/item-view-repository.ts';

/** Adaptador em memória: testes e execução local. */
export class MemoryItemViewRepository implements ItemViewRepository {
  readonly #views = new Map<string, ItemView>();

  get(familyId: string, itemId: string): Promise<ItemView | undefined> {
    return Promise.resolve(this.#views.get(`${familyId}#${itemId}`));
  }

  list(familyId: string, options: { limit: number; nextToken?: string | undefined }): Promise<ItemPage> {
    let after: string | undefined;
    if (options.nextToken) {
      const key = decodePageToken(options.nextToken);
      if (!key || key.familyId !== familyId || typeof key.itemId !== 'string') {
        return Promise.reject(new ValidationError('nextToken inválido.'));
      }
      after = key.itemId;
    }
    const sorted = [...this.#views.values()]
      .filter((v) => v.familyId === familyId && (after === undefined || v.itemId > after))
      .sort((a, b) => (a.itemId < b.itemId ? -1 : a.itemId > b.itemId ? 1 : 0));
    const items = sorted.slice(0, options.limit);
    const last = items.at(-1);
    return Promise.resolve(
      sorted.length > items.length && last ? { items, nextToken: encodePageToken({ familyId, itemId: last.itemId }) } : { items },
    );
  }

  upsertIfNewer(view: ItemView): Promise<'applied' | 'skipped'> {
    const key = `${view.familyId}#${view.itemId}`;
    const current = this.#views.get(key);
    if (current && current.version >= view.version) return Promise.resolve('skipped');
    this.#views.set(key, view);
    return Promise.resolve('applied');
  }
}
