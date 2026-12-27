import type { BaseCatalog, ItemRevision } from '../domain/base-catalog.ts';
import type { SuggestionQueue, SuggestionReview } from '../domain/food-suggestions.ts';

/** The operator confirms on the screen, so both steps of the API follow each other (RN-BKO-MCP-004). */
export interface ReviseCatalog {
  revise(revision: ItemRevision): Promise<{ readonly version: number }>;
  review(review: SuggestionReview): Promise<void>;
}

export const createReviseCatalog = ({ catalog, suggestions }: { readonly catalog: BaseCatalog; readonly suggestions: SuggestionQueue }): ReviseCatalog => ({
  revise: async (revision) => catalog.revise(revision, await catalog.prepareRevision(revision)),
  review: async (review) => suggestions.review(review, await suggestions.prepareReview(review)),
});
