import type { Connection } from './member-authenticator.ts';

/**
 * Tokens for the services, on behalf of the person: at most 5 minutes, signed as of this server, and good only for what the
 * tool does (ADR-0084 §5). The one of the client is never forwarded, and these never leave the server.
 */
export interface ServiceTokens {
  /** `writes`: the only service that takes a command with it. Without it, it only reads. */
  issue(connection: Connection, scope: { readonly writes?: string }): Promise<string>;
}
