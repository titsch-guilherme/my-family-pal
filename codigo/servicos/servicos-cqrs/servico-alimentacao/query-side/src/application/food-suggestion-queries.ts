// The operators' queue of suggestions (RF-BKO-CATBASE-006).
import { DomainError } from '@mfp/service-kit/errors';
import { duplicateFinder, type StoredSuggestion } from '../domain/food-suggestion.ts';
import { brandedIdOf } from '../domain/food-view.ts';
import type { ManagedBaseCatalog } from '../ports/base-catalog-management.ts';
import type { BrandedProducts } from '../ports/branded-products.ts';
import type { FoodSuggestions } from '../ports/food-suggestions.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

const PAGE_SIZE = 50;

export interface SuggestionQueryDeps {
  readonly suggestions: FoodSuggestions;
  readonly catalog: ManagedBaseCatalog;
  /** Only where the environment has them. */
  readonly brands?: BrandedProducts | undefined;
}

export const listFoodSuggestions =
  ({ suggestions, catalog, brands }: SuggestionQueryDeps) =>
  async ({ cursor }: { readonly cursor?: string }) => {
    const after = cursor === undefined ? undefined : decodePageToken(cursor)?.after;
    if (cursor !== undefined && typeof after !== 'string') throw new DomainError('invalid-cursor', 'The cursor does not belong to this list.', 400);
    const [page, foods] = await Promise.all([suggestions.pending({ after: after as string | undefined, limit: PAGE_SIZE }), catalog.list()]);
    const duplicateOf = duplicateFinder(foods);
    // A product may have been loaded after a family registered its code.
    const productOf = ({ values: { barcode } }: StoredSuggestion) => (barcode === null ? undefined : brandedIdOf(barcode));
    const products = await brands?.existing([...new Set(page.suggestions.flatMap((suggestion) => productOf(suggestion) ?? []))]);
    const productIn = (suggestion: StoredSuggestion): string | null => {
      const id = productOf(suggestion);
      return id !== undefined && products?.has(id) ? id : null;
    };
    return {
      items: page.suggestions.map((suggestion) => {
        const { suggestionId, values, families, firstSeenAt } = suggestion;
        const { name, brand, barcode, state, per100 } = values;
        return {
          suggestionId,
          barcode,
          name,
          brand,
          energyKcalPer100: per100.kcal,
          proteinGPer100: per100.proteinG,
          carbsGPer100: per100.carbsG,
          fatGPer100: per100.fatG,
          state,
          familiesCount: families,
          firstSeenAt,
          possibleDuplicateOf: duplicateOf(suggestion) ?? productIn(suggestion),
        };
      }),
      nextCursor: page.next === undefined ? null : encodePageToken({ after: page.next }),
    };
  };
