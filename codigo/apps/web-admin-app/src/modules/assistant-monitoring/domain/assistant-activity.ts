// Monitoramento do assistente (RF-BKO-ASSIST-*): só agregados e metadados de auditoria, nunca conteúdo de conversa.

export interface AssistantActivitySummary {
  /** Janela de 24 h. */
  readonly actionsCount: number;
  readonly rejectedCount: number;
  readonly confirmationsPendingCount: number;
}

/** Porta de saída: auditoria do `api-agente` (rota ainda a definir — pergunta aberta em 09-modulos-e-camadas). */
export interface AssistantAuditGateway {
  getActivitySummary(options?: { readonly signal?: AbortSignal }): Promise<AssistantActivitySummary>;
}
