/** What a client did, tried or had refused, or looked up of someone else (RN-IA-MCP-008). Never with a health value. */
export interface ActionRecord {
  /** The same id again completes what was there. */
  readonly actionId: string;
  readonly kind: 'change' | 'lookup';
  readonly occurredAt: string;
  readonly userId: string;
  readonly requestedBy: string;
  readonly familyId: string;
  readonly client: { readonly name: string };
  readonly tool: string;
  readonly summary?: string;
  readonly targetMemberId?: string;
  readonly targetName?: string;
  readonly confirmation: 'none' | 'confirmed';
  /** Missing: it went out, and nobody knows yet what came of it. */
  readonly outcome?: 'done' | 'declined' | 'failed';
}

export interface ActionRecords {
  /** Throws when it was not written: a change that is not on record does not go out. */
  write(record: ActionRecord): Promise<void>;
}
