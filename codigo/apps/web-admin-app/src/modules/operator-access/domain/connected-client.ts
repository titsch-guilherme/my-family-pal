/** One sign-in of the operator that is still open (RN-BKO-MCP-007). */
export interface ConnectedClient {
  readonly id: string;
  /** Name the client was registered with; the dashboard has its own in the catalog of texts. */
  readonly name: string;
  readonly kind: 'dashboard' | 'api' | 'mcp';
  readonly connectedAt: Date;
  readonly lastUsedAt: Date | null;
  /** The session of this very tab. */
  readonly current: boolean;
}

export interface ConnectedClients {
  /** Of that operator only, also for who may see everyone's. */
  list(operatorId: string, options?: { readonly signal?: AbortSignal }): Promise<readonly ConnectedClient[]>;
  /** Also resolves when the connection had already ended. */
  disconnect(id: string): Promise<void>;
  /** Every connection of the operator, this session included. */
  disconnectAll(): Promise<void>;
}
