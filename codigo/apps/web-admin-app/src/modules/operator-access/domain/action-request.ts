/** An action an MCP client asked for, which waits for the passkey of its operator (RN-BKO-MCP-004). */
export interface ActionRequest {
  readonly id: string;
  /** Name of the client that asked. */
  readonly client: string;
  readonly target: string;
  readonly effect: string;
  readonly reason: string | null;
  readonly approved: boolean;
  readonly expiresAt: Date;
}

/** `gone`: expired, already used or of another operator. */
export type ApprovalOutcome = 'approved' | 'sign-in-needed' | 'gone';

/** Port: the requests in the management API. */
export interface ActionRequests {
  /** `null` when it is gone. */
  find(id: string, options?: { readonly signal?: AbortSignal }): Promise<ActionRequest | null>;
  approve(id: string): Promise<ApprovalOutcome>;
}

/** Port: the request the operator approved, kept while the passkey is used in the managed login, which leaves the page. */
export interface PendingApprovalStore {
  save(id: string): void;
  /** Reads and forgets it. */
  take(): string | null;
}
