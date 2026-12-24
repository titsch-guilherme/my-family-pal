import { CLAIM_UID, DomainError, UnauthorizedError } from '@mfp/service-kit';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { FetchError, JwtBaseError, WaitPeriodNotYetEndedJwkError } from 'aws-jwt-verify/error';
import type { AuthenticatedUser, Authenticator, RequestHeaders } from '../../../ports/authenticator.ts';

export interface CognitoAuthConfig {
  readonly userPoolId: string;
  readonly clientIds: readonly string[];
  /** Scope the access token must carry (`mfp-agent/chat`); `undefined` while the pool does not issue it. */
  readonly requiredScope: string | undefined;
}

export const createCognitoVerifier = ({ userPoolId, clientIds, requiredScope }: CognitoAuthConfig) =>
  CognitoJwtVerifier.create({ userPoolId, tokenUse: 'access', clientId: [...clientIds], scope: requiredScope ?? null });

const bearer = (headers: RequestHeaders): string => {
  const raw = headers.authorization;
  const match = typeof raw === 'string' ? /^Bearer ([^\s]+)$/i.exec(raw) : null;
  if (!match?.[1]) throw new UnauthorizedError();
  return match[1];
};

/** Validates the Cognito access token in code: signature (JWKS), issuer, `token_use`, client, expiry and scope. */
export class CognitoAuthenticator implements Authenticator {
  readonly #verifier: ReturnType<typeof createCognitoVerifier>;

  constructor(verifier: ReturnType<typeof createCognitoVerifier>) {
    this.#verifier = verifier;
  }

  async authenticate(headers: RequestHeaders): Promise<AuthenticatedUser> {
    const accessToken = bearer(headers);
    let claims: Readonly<Record<string, unknown>>;
    try {
      claims = await this.#verifier.verify(accessToken);
    } catch (error) {
      // The keys cannot be read now (endpoint down, or the back-off after a token with an unknown key): not the person's
      // fault, so not a 401 (it would sign them out).
      if (error instanceof FetchError || error instanceof WaitPeriodNotYetEndedJwkError) throw new DomainError('auth-unavailable', 'Could not validate the session now.', 503);
      if (error instanceof JwtBaseError) throw new UnauthorizedError();
      throw error;
    }
    const userId = claims[CLAIM_UID];
    if (typeof userId !== 'string' || userId.length === 0) throw new UnauthorizedError();
    return { userId, accessToken };
  }
}
