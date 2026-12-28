/** The person behind the client, from the access token. It says who and by which connection, and nothing else (RN-IA-MCP-003). */
export interface Connection {
  readonly personId: string;
  /** Of the accepted list, such as `Claude`: goes on the record of what it did. */
  readonly clientName: string;
  /** The login of this client: the same after each renewal of the token. */
  readonly connectionId: string;
  /** When the person signed in for this connection. */
  readonly signedInAt: Date;
}

export interface MemberAuthenticator {
  authenticate(authorization: string | undefined): Promise<Connection>;
}
