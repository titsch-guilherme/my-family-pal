// Overview of the base catalog (RF-BKO-CATBASE-*): global foods and recipes, curated by the backoffice.

export interface CatalogOverview {
  readonly foodCount: number;
  readonly recipeCount: number;
  /** Items waiting for the Curator's review. */
  readonly pendingReviewCount: number;
}

/** Outbound port: administrative API of `servico-alimentacao` (`admin.<domain>/api/nutrition`). */
export interface CatalogGateway {
  getOverview(options?: { readonly signal?: AbortSignal }): Promise<CatalogOverview>;
}
