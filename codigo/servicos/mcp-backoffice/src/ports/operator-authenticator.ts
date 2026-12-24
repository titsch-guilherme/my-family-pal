import type { OperatorRole } from '../domain/contract.ts';

/** The person behind the client, from their access token. */
export interface Operator {
  readonly id: string;
  readonly clientId: string;
  readonly roles: readonly OperatorRole[];
  /** Forwarded to the management API only, which decides everything again (RN-BKO-MCP-003). */
  readonly accessToken: string;
}

export interface OperatorAuthenticator {
  authenticate(authorization: string | undefined): Promise<Operator>;
}
