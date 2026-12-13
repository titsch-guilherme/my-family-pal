import type { Actor } from '@mfp/service-kit';
import { assertFamilyMember } from '@mfp/service-kit/authz';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { MIN_SEARCH_LENGTH, foodDetail, matches, normalize, searchItem, type FoodDetail, type SearchItem } from '../domain/food-view.ts';
import type { BaseCatalogSource, FoodReadModel } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

export const PAGE_SIZE = 25;

export interface SearchFoodsQuery {
  readonly actor: Actor;
  readonly familyId: string;
  /** Absent: browse the catalog (DEC-071). */
  readonly text?: string | undefined;
  readonly category?: string | undefined;
  readonly cursor?: string | undefined;
}

export interface FoodQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly foodId: string;
}

export interface BarcodeQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly barcode: string;
}

export interface SearchFoodsResult {
  readonly items: SearchItem[];
  readonly nextCursor: string | null;
}

export function createQueryHandlers(views: FoodReadModel, base: BaseCatalogSource) {
  return {
    /** QRY-SearchFoods (RF-ALI-ALIMENTO-001, -012, -015; RN-ALI-ALIMENTO-007). Any member, dependents included. Without text it browses (DEC-071). */
    searchFoods: async (q: SearchFoodsQuery): Promise<SearchFoodsResult> => {
      assertFamilyMember(q.actor, q.familyId);
      const needle = q.text === undefined ? '' : normalize(q.text);
      if (q.text !== undefined && needle.length < MIN_SEARCH_LENGTH) throw new DomainError('search-too-short', `Type at least ${MIN_SEARCH_LENGTH} characters.`);
      const inCategory = (c: string | null) => q.category === undefined || c === q.category;
      const family = await views.listFamilyFoods(q.familyId);
      const copied = new Set(family.flatMap((f) => (f.fromBaseFoodId ? [f.fromBaseFoodId] : [])));
      const byName = (a: { name: string }, b: { name: string }) => normalize(a.name).localeCompare(normalize(b.name));
      // The family's foods first (RN-ALI-ALIMENTO-007); a base item the family already copied shows as the copy.
      const all = [
        ...family.filter((f) => inCategory(f.category) && matches(f, needle)).sort(byName).map((f) => searchItem(f, 'family')),
        ...(await base.list())
          .filter((b) => b.active && !copied.has(b.foodId) && inCategory(b.category) && matches(b, needle))
          .sort(byName)
          .map((b) => searchItem(b, 'base')),
      ];
      const offset = q.cursor ? Number(decodePageToken(q.cursor)?.offset ?? 0) : 0;
      const items = all.slice(offset, offset + PAGE_SIZE);
      const next = offset + PAGE_SIZE;
      return { items, nextCursor: next < all.length ? encodePageToken({ offset: next }) : null };
    },

    /** QRY-GetFood (RF-ALI-ALIMENTO-003, -010, -011, -013, -014, -015). A deactivated base item stays readable (RN-ALI-ALIMENTO-001). */
    getFood: async (q: FoodQuery): Promise<FoodDetail> => {
      assertFamilyMember(q.actor, q.familyId);
      const family = await views.getFamilyFood(q.familyId, q.foodId);
      if (family) return foodDetail(family, 'family', family);
      const item = await base.get(q.foodId);
      if (!item) throw new NotFoundError('Food not found.', 'food-not-found');
      return foodDetail(item, 'base');
    },

    /** QRY-LookupFoodByBarcode (RF-ALI-ALIMENTO-002, -008; RN-ALI-ALIMENTO-006): the family's catalog first, then the base. */
    lookupFoodByBarcode: async (q: BarcodeQuery): Promise<{ foodId: string | null; canCreate: boolean }> => {
      assertFamilyMember(q.actor, q.familyId);
      const family = (await views.listFamilyFoods(q.familyId)).find((f) => f.barcode === q.barcode);
      if (family) return { foodId: family.foodId, canCreate: false };
      const item = (await base.list()).find((b) => b.active && b.barcode === q.barcode);
      if (item) return { foodId: item.foodId, canCreate: false };
      // RF-ALI-ALIMENTO-008: unknown code leads adults to the form with the code filled in; dependents cannot create.
      const role = q.actor.memberships[q.familyId];
      return { foodId: null, canCreate: role !== undefined && role !== 'dependent' };
    },
  };
}

export type QueryHandlers = ReturnType<typeof createQueryHandlers>;
