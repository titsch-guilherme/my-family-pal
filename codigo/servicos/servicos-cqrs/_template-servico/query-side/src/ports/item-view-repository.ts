import type { ItemPage, ItemView } from '../domain/item-view.ts';

/**
 * Query-side outbound port. Every method REQUIRES the authorized `familyId` (ADR-0020): there is no
 * "list everything". The adapter builds the `FAMILY#<familyId>` key.
 */
export interface ItemViewRepository {
  get(familyId: string, itemId: string): Promise<ItemView | undefined>;
  list(familyId: string, options: { readonly limit: number; readonly nextToken?: string | undefined }): Promise<ItemPage>;
  /**
   * Writes the projection only if it is newer than the existing one (higher version). Idempotent:
   * redeliveries and out-of-order events return `skipped`.
   */
  upsertIfNewer(view: ItemView): Promise<'applied' | 'skipped'>;
}
