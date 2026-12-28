/** The person behind the client, from the access token. It says who and by which connection, and nothing else (RN-IA-MCP-003). */
export interface Connection {
  readonly personId: string;
  /** The AI client, which the person allows once (RN-IA-MCP-013). */
  readonly clientId: string;
  /** What it calls itself, such as `Claude`: goes on the record of what it did. */
  readonly clientName: string;
  /** Domains where the login of this client goes back to, for the person to know it. Absent: their own device. */
  readonly clientSite?: string;
  /** The login of this client: the same after each renewal of the token. */
  readonly connectionId: string;
  /** When the person signed in for this connection. */
  readonly signedInAt: Date;
  /** It came by the client of the E2E: nobody but a test account gets in (RN-IA-MCP-012). */
  readonly testAccountsOnly?: true;
}

export interface MemberAuthenticator {
  authenticate(authorization: string | undefined): Promise<Connection>;
}
