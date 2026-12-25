export type JsonSchema = Readonly<Record<string, unknown>>;
export type ObjectSchema = JsonSchema & { readonly properties: Readonly<Record<string, JsonSchema>>; readonly required?: readonly string[] };

export type OperatorRole = 'platform-admin' | 'support' | 'catalog-curator' | 'read-only';

/**
 * `two-step`: `dryRun` gives a preview and a `confirmationId`, and the API only executes with it (DEC-181).
 * `batch-preview`: the batch itself is the preview, and applying it is another operation.
 */
export type Confirmation = 'none' | 'two-step' | 'batch-preview';

/** What a tool needs from an administrative contract (codigo/contratos/<service>/admin). */
export interface AdminContract {
  readonly title: string;
  readonly description: string;
  readonly 'x-contract': {
    readonly service: string;
    /** `GET /api/family/v1/queries/AdminGetUser`. */
    readonly route: string;
    /** Parameters that never travel in the URL (RN-BKO-AUDIT-002). */
    readonly headerParams?: { readonly params: readonly string[] };
  };
  readonly 'x-admin': {
    readonly roles: readonly OperatorRole[];
    readonly reason: 'required' | 'optional' | 'none';
    readonly confirmation: Confirmation;
    readonly recentPasskey: boolean;
  };
  /** `tool: null`: an operation of the dashboard only, which no AI client may call (RN-BKO-MCP-002). */
  readonly 'x-mcp': { readonly tool: string | null; readonly annotations: { readonly readOnlyHint: boolean; readonly destructiveHint: boolean } };
  readonly properties: Readonly<Record<string, JsonSchema>>;
  readonly required?: readonly string[];
  readonly 'x-result'?: JsonSchema;
}
