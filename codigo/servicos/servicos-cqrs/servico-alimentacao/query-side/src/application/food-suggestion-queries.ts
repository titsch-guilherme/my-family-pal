// The operators' queue of suggestions (RF-BKO-CATBASE-006).
import { DomainError } from '@mfp/service-kit/errors';
import { duplicateFinder } from '../domain/food-suggestion.ts';
import type { ManagedBaseCatalog } from '../ports/base-catalog-management.ts';
import type { FoodSuggestions } from '../ports/food-suggestions.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

const PAGE_SIZE = 50;

export const listFoodSuggestions =
  ({ suggestions, catalog }: { readonly suggestions: FoodSuggestions; readonly catalog: ManagedBaseCatalog }) =>
  async ({ cursor }: { readonly cursor?: string }) => {
    const after = cursor === undefined ? undefined : decodePageToken(cursor)?.after;
    if (cursor !== undefined && typeof after !== 'string') throw new DomainError('invalid-cursor', 'The cursor does not belong to this list.', 400);
    const [page, foods] = await Promise.all([suggestions.pending({ after: after as string | undefined, limit: PAGE_SIZE }), catalog.list()]);
    const duplicateOf = duplicateFinder(foods);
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
          possibleDuplicateOf: duplicateOf(suggestion),
        };
      }),
      nextCursor: page.next === undefined ? null : encodePageToken({ after: page.next }),
    };
  };
