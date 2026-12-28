import { CLAIM_MCP_CLIENT, CLAIM_MEMBERSHIPS, CLAIM_UID } from '@mfp/service-kit';
import type { createMcpAuthorizer } from '../../../application/mcp-tokens.ts';

/** Of the request authorizer of an HTTP API (payload 2.0), what is read. */
export interface AuthorizerEvent {
  readonly headers?: Readonly<Record<string, string | undefined>>;
  readonly rawPath: string;
  readonly requestContext: { readonly http: { readonly method: string } };
}

export interface AuthorizerAnswer {
  readonly isAuthorized: boolean;
  /** By the names of the claims of the user pool, so the services read both the same way. */
  readonly context?: Readonly<Record<string, string>>;
}

export const createAuthorizerHandler = (authorize: ReturnType<typeof createMcpAuthorizer>) => async ({ headers, rawPath, requestContext }: AuthorizerEvent): Promise<AuthorizerAnswer> => {
  const caller = await authorize(headers?.authorization, requestContext.http.method, rawPath);
  if (!caller) return { isAuthorized: false };
  return { isAuthorized: true, context: { [CLAIM_UID]: caller.userId, [CLAIM_MEMBERSHIPS]: caller.memberships, [CLAIM_MCP_CLIENT]: caller.clientName } };
};
