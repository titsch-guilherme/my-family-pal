// Visão geral do catálogo base (RF-BKO-CATBASE-*): alimentos e receitas globais, curados pelo backoffice.

export interface CatalogOverview {
  readonly foodCount: number;
  readonly recipeCount: number;
  /** Itens aguardando revisão do Curador. */
  readonly pendingReviewCount: number;
}

/** Porta de saída: API administrativa do `servico-alimentacao` (`admin.<domínio>/api/nutrition`). */
export interface CatalogGateway {
  getOverview(options?: { readonly signal?: AbortSignal }): Promise<CatalogOverview>;
}
