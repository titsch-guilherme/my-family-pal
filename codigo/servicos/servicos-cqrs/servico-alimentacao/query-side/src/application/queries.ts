import type { Actor } from '@mfp/service-kit';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { MIN_SEARCH_LENGTH, foodDetail, matches, normalize, searchItem, searchText, type FoodDetail, type Locale, type SearchItem } from '../domain/food-view.ts';
import { memberOf } from '../domain/access.ts';
import type { BaseCatalogSource, DirectoryStore, FoodReadModel, RecordMirror } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

export const PAGE_SIZE = 25;

export interface SearchFoodsQuery {
  readonly actor: Actor;
  readonly familyId: string;
  /** Absent: browse the catalog (DEC-071). */
  readonly text?: string | undefined;
  readonly category?: string | undefined;
  readonly cursor?: string | undefined;
  /** Language of the base items' names, in the results and in the search (ADR-0075 option D). */
  readonly locale?: Locale | undefined;
}

export interface FoodQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly foodId: string;
  readonly locale?: Locale | undefined;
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

function cursorOffset(cursor: string, search: string): number {
  const token = decodePageToken(cursor);
  const offset = token?.offset;
  if (typeof offset !== 'number' || !Number.isInteger(offset) || offset < 0 || token?.search !== search) {
    throw new DomainError('invalid-cursor', 'The cursor does not belong to this search.', 400);
  }
  return offset;
}

export function createQueryHandlers(views: FoodReadModel & Pick<DirectoryStore, 'getDirectory'> & Pick<RecordMirror, 'getRecord'>, base: BaseCatalogSource) {
  return {
    /** QRY-SearchFoods (RF-ALI-ALIMENTO-001, -012, -015; RN-ALI-ALIMENTO-007). Any member, dependents included. Without text it browses (DEC-071). */
    searchFoods: async (q: SearchFoodsQuery): Promise<SearchFoodsResult> => {
      await memberOf(views, q.actor, q.familyId);
      const needle = q.text === undefined ? '' : searchText(q.text);
      if (q.text !== undefined && needle.length < MIN_SEARCH_LENGTH) throw new DomainError('search-too-short', `Type at least ${MIN_SEARCH_LENGTH} characters.`);
      const inCategory = (c: string | null) => q.category === undefined || c === q.category;
      const family = await views.listFamilyFoods(q.familyId);
      const copied = new Set(family.flatMap((f) => (f.fromBaseFoodId ? [f.fromBaseFoodId] : [])));
      const byName = (a: { name: string }, b: { name: string }) => normalize(a.name).localeCompare(normalize(b.name));
      // The family's foods first (RN-ALI-ALIMENTO-007); a base item the family already copied shows as the copy.
      const own = family.filter((f) => inCategory(f.category) && matches(f, needle)).sort(byName).map((f) => searchItem(f, 'family'));
      // The cursor carries the offset and the search it belongs to: a cursor of another text or category, or a
      // broken one, is a 400 instead of a strange page.
      const search = `${needle}|${q.category ?? ''}|${q.locale ?? ''}`;
      const offset = q.cursor ? cursorOffset(q.cursor, search) : 0;
      const fromOwn = own.slice(offset, offset + PAGE_SIZE);
      // The base catalog is paged by its index (ADR-0074): only the slice after the family's foods is read.
      const baseOffset = Math.max(0, offset - own.length);
      const page = await base.search({ needle, category: q.category, exclude: copied, offset: baseOffset, limit: PAGE_SIZE - fromOwn.length, locale: q.locale });
      const items = [...fromOwn, ...page.items.map((b) => searchItem(b, 'base', q.locale))];
      const next = offset + PAGE_SIZE;
      const total = own.length + page.total;
      return { items, nextCursor: next < total ? encodePageToken({ offset: next, search }) : null };
    },

    /** QRY-GetFood (RF-ALI-ALIMENTO-003, -010, -011, -013, -014, -015, -019). A deactivated base item stays readable (RN-ALI-ALIMENTO-001). */
    getFood: async (q: FoodQuery): Promise<FoodDetail> => {
      await memberOf(views, q.actor, q.familyId);
      const [family, marked] = await Promise.all([
        views.getFamilyFood(q.familyId, q.foodId),
        views.getRecord<{ meals: ReadonlyArray<string> }>(q.familyId, 'foodmeals', q.foodId),
      ]);
      const menuMeals = marked?.meals ?? [];
      if (family) return foodDetail(family, 'family', menuMeals, family);
      const item = await base.get(q.foodId);
      if (!item) throw new NotFoundError('Food not found.', 'food-not-found');
      return foodDetail(item, 'base', menuMeals, undefined, q.locale);
    },

    /** QRY-LookupFoodByBarcode (RF-ALI-ALIMENTO-002, -008; RN-ALI-ALIMENTO-006): the family's catalog first, then the base. */
    lookupFoodByBarcode: async (q: BarcodeQuery): Promise<{ foodId: string | null; canCreate: boolean }> => {
      const me = await memberOf(views, q.actor, q.familyId);
      // 12 digits (UPC-A) and 13 with a zero in front (EAN-13) are the same code: readers give one or the other.
      const code = q.barcode.padStart(14, '0');
      const family = (await views.listFamilyFoods(q.familyId)).find((f) => f.barcode?.padStart(14, '0') === code);
      if (family) return { foodId: family.foodId, canCreate: false };
      const item = await base.byBarcode(q.barcode);
      if (item) return { foodId: item.foodId, canCreate: false };
      // RF-ALI-ALIMENTO-008: unknown code leads adults to the form with the code filled in; dependents cannot create.
      return { foodId: null, canCreate: me.kind === 'adult' };
    },
  };
}

export type QueryHandlers = ReturnType<typeof createQueryHandlers>;
