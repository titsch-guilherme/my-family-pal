import { DomainError, UnauthorizedError } from '@mfp/service-kit/errors';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { FetchError, JwtBaseError, WaitPeriodNotYetEndedJwkError } from 'aws-jwt-verify/error';
import type { AiClients } from '../../../ports/ai-clients.ts';
import type { Connection, MemberAuthenticator } from '../../../ports/member-authenticator.ts';

export interface MemberTokenRules {
  readonly userPoolId: string;
  /** The client that the E2E uses, in dev (RF-IA-MCP-009). */
  readonly testClientId?: string | undefined;
  /** Address of this server: the audience of the token (RFC 8707). */
  readonly resource: string;
  readonly scope: string;
}

/** Signature, issuer, expiry and `token_use`; the other rules are below. */
export const createMemberTokenVerifier = (userPoolId: string) => CognitoJwtVerifier.create({ userPoolId, tokenUse: 'access', clientId: null });

/** Only a token issued for this server, to any AI client: the person is who allows each one (RNF-MCPMEM-SEG-002, RN-IA-MCP-013). */
export class CognitoMemberAuthenticator implements MemberAuthenticator {
  readonly #verifier: ReturnType<typeof createMemberTokenVerifier>;
  readonly #rules: MemberTokenRules;
  readonly #clients: AiClients;

  constructor(rules: MemberTokenRules, clients: AiClients, verifier = createMemberTokenVerifier(rules.userPoolId)) {
    this.#rules = rules;
    this.#clients = clients;
    this.#verifier = verifier;
  }

  async authenticate(authorization: string | undefined): Promise<Connection> {
    const token = /^Bearer ([^\s]+)$/i.exec(authorization ?? '')?.[1];
    if (!token) throw new UnauthorizedError();
    const { sub, aud, scope, client_id: clientId, origin_jti: connectionId, auth_time: signedInAt } = await this.#claims(token);
    const { testClientId, resource, scope: required } = this.#rules;
    if (![aud].flat().includes(resource) || !String(scope ?? '').split(' ').includes(required)) throw new UnauthorizedError();
    // Without them, nobody could end this connection, nor tell that it is older than the access.
    if (typeof connectionId !== 'string' || !connectionId || typeof signedInAt !== 'number') throw new UnauthorizedError();
    const client = await this.#clients.find(clientId);
    if (!client) throw new DomainError('client_not_allowed', 'This AI client is not registered.', 401);
    return { personId: sub, clientId, clientName: client.name, ...(client.site ? { clientSite: client.site } : {}), connectionId, signedInAt: new Date(signedInAt * 1_000), ...(clientId === testClientId ? { testAccountsOnly: true as const } : {}) };
  }

  async #claims(token: string) {
    try {
      return await this.#verifier.verify(token);
    } catch (error) {
      // The keys cannot be read now: not a 401, which would make the person sign in again for nothing.
      if (error instanceof FetchError || error instanceof WaitPeriodNotYetEndedJwkError) throw new DomainError('auth-unavailable', 'Could not validate the session now.', 503);
      if (error instanceof JwtBaseError) throw new UnauthorizedError();
      throw error;
    }
  }
}
