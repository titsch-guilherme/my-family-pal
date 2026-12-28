/** Last use of each AI client, that the member and the operators see (RN-IA-MCP-009). Only when, and never for what. */
export interface McpUses {
  record(use: { readonly userId: string; readonly connectionId: string; readonly lastUsedAt: string }): Promise<void>;
}
