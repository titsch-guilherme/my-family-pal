import { DomainError, UnauthorizedError } from '@mfp/service-kit/errors';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { FetchError, JwtBaseError, WaitPeriodNotYetEndedJwkError } from 'aws-jwt-verify/error';
import type { OperatorRole } from '../../../domain/contract.ts';
import type { Operator, OperatorAuthenticator } from '../../../ports/operator-authenticator.ts';

export interface OperatorTokenRules {
  readonly userPoolId: string;
  /** App clients registered for MCP. No other client gets in, not even the panel's. */
  readonly clientIds: readonly string[];
  /** Address of this server: the audience of the token (RFC 8707). */
  readonly resource: string;
  readonly scope: string;
}

/** Groups of the operators' pool. */
const ROLE_OF_GROUP: Readonly<Record<string, OperatorRole>> = {
  'platform-admin': 'platform-admin',
  support: 'support',
  'catalog-curator': 'catalog-curator',
  viewer: 'read-only',
};

/** Signature, issuer, expiry and `token_use`; the other rules are below, because each refusal has its own answer. */
export const createOperatorTokenVerifier = (userPoolId: string) => CognitoJwtVerifier.create({ userPoolId, tokenUse: 'access', clientId: null });

export class CognitoOperatorAuthenticator implements OperatorAuthenticator {
  readonly #verifier: ReturnType<typeof createOperatorTokenVerifier>;
  readonly #rules: OperatorTokenRules;

  constructor(rules: OperatorTokenRules, verifier = createOperatorTokenVerifier(rules.userPoolId)) {
    this.#rules = rules;
    this.#verifier = verifier;
  }

  async authenticate(authorization: string | undefined): Promise<Operator> {
    const accessToken = /^Bearer ([^\s]+)$/i.exec(authorization ?? '')?.[1];
    if (!accessToken) throw new UnauthorizedError();

    const claims = await this.#claims(accessToken);
    const audience = [claims.aud].flat();
    const scopes = String(claims.scope ?? '').split(' ');
    if (!audience.includes(this.#rules.resource) || !scopes.includes(this.#rules.scope)) throw new UnauthorizedError();
    if (!this.#rules.clientIds.includes(claims.client_id)) throw new DomainError('client_not_allowed', 'Cliente não autorizado para o backoffice', 401);

    const groups = claims['cognito:groups'] ?? [];
    return { id: claims.sub, clientId: claims.client_id, roles: groups.flatMap((group) => ROLE_OF_GROUP[group] ?? []), accessToken };
  }

  async #claims(accessToken: string) {
    try {
      return await this.#verifier.verify(accessToken);
    } catch (error) {
      // The keys cannot be read now: not the operator's fault, so not a 401 (it would make them sign in again).
      if (error instanceof FetchError || error instanceof WaitPeriodNotYetEndedJwkError) throw new DomainError('auth-unavailable', 'Could not validate the session now.', 503);
      if (error instanceof JwtBaseError) throw new UnauthorizedError();
      throw error;
    }
  }
}
