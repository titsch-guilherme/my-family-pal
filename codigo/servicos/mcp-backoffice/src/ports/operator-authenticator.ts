/** The person behind the client, from their access token. Their roles are not here: only the management API knows them. */
export interface Operator {
  readonly id: string;
  readonly clientId: string;
  /** Forwarded to the management API only, which decides everything again (RN-BKO-MCP-003). */
  readonly accessToken: string;
}

export interface OperatorAuthenticator {
  authenticate(authorization: string | undefined): Promise<Operator>;
}
