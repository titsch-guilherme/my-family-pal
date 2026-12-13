import type { Actor } from '@mfp/service-kit';
import { assertFamilyMember } from '@mfp/service-kit/authz';
import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import type { ItemPage, ItemView } from '../domain/item-view.ts';
import type { ItemViewRepository } from '../ports/item-view-repository.ts';

export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 100;

export interface GetItemQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly itemId: string;
  /** Read-your-writes: version returned by the command; if the projection is still behind, 409 and the client retries. */
  readonly minVersion?: number | undefined;
}

export interface GetItemResult {
  readonly item: ItemView;
  readonly asOfVersion: number;
}

export interface ListItemsQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly limit?: number | undefined;
  readonly nextToken?: string | undefined;
}

/** `GetItem`: authorizes by family membership and reads only the service's own projection. */
export const getItemHandler =
  (items: ItemViewRepository) =>
  async (query: GetItemQuery): Promise<GetItemResult> => {
    assertFamilyMember(query.actor, query.familyId);
    const item = await items.get(query.familyId, query.itemId);
    if (!item) throw new NotFoundError('Item not found.', 'item-not-found');
    if (query.minVersion !== undefined && item.version < query.minVersion) {
      throw new ConflictError('The projection does not reflect the requested version yet; try again.', 'projection-behind');
    }
    return { item, asOfVersion: item.version };
  };

/** `ListItems`: pagination by opaque cursor (`nextToken`), default limit 50. */
export const listItemsHandler =
  (items: ItemViewRepository) =>
  async (query: ListItemsQuery): Promise<ItemPage> => {
    assertFamilyMember(query.actor, query.familyId);
    const limit = Math.min(query.limit ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
    return items.list(query.familyId, { limit, nextToken: query.nextToken });
  };

export type GetItemHandler = ReturnType<typeof getItemHandler>;
export type ListItemsHandler = ReturnType<typeof listItemsHandler>;
