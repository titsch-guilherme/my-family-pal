// Assistant monitoring (RF-BKO-ASSIST-*): only aggregates and audit metadata, never conversation content.

export interface AssistantActivitySummary {
  /** Janela de 24 h. */
  readonly actionsCount: number;
  readonly rejectedCount: number;
  readonly confirmationsPendingCount: number;
}

/** Outbound port: audit of `api-agente` (route still to be defined; open question in 09-modulos-e-camadas). */
export interface AssistantAuditGateway {
  getActivitySummary(options?: { readonly signal?: AbortSignal }): Promise<AssistantActivitySummary>;
}
