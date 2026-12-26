import { buildActor, type ServiceApp } from '@mfp/service-kit';
import { DomainError, ForbiddenError, UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import { RateLimitedError } from '../call-limit.ts';
import { InactiveOperatorError, assertRole, type Session, type TokenClaims } from '../session.ts';
import type { Auditor } from './auditor.ts';
import { assertNoneInUrl } from './header-params.ts';
import type { Operation } from './operations.ts';

declare module 'fastify' {
  interface FastifyRequest {
    operatorSession: Session | undefined;
  }
}

/** Where the claims of the token come from: the authorizer in AWS, a header in the local composition (ADR-0067). */
export type ClaimsSource = (request: FastifyRequest) => Readonly<Record<string, unknown>> | undefined;

interface LambdaBinding {
  readonly event?: { readonly requestContext?: { readonly authorizer?: { readonly jwt?: { readonly claims?: Readonly<Record<string, unknown>> } } } };
}

export const authorizerClaims: ClaimsSource = (request) =>
  (request as unknown as { awsLambda?: LambdaBinding }).awsLambda?.event?.requestContext?.authorizer?.jwt?.claims;

/** Passkeys of the device and security keys in `amr`, which Cognito keeps when the token is refreshed. */
const PASSKEY_METHODS = ['swk', 'hwk'];

/** The authorizer of the API hands a list of the token over as text: `[pwd otp mfa]`. */
const listClaim = (value: unknown): readonly unknown[] =>
  Array.isArray(value) ? value : typeof value === 'string' ? value.replace(/^\[|\]$/g, '').split(/[\s,]+/) : [];

/** Cognito writes it because the app clients have token revocation on. */
const CONNECTION_ID = /^[\w-]{1,64}$/;

/** Only an access token opens a session: the id token carries the same `sub` and is not meant for the API. */
const tokenClaims = (claims: Readonly<Record<string, unknown>> | undefined): TokenClaims => {
  const { sub, client_id: clientId, auth_time: authTime, amr, token_use: use, origin_jti: connectionId } = claims ?? {};
  const seconds = Number(authTime);
  if (use !== 'access' || typeof sub !== 'string' || typeof clientId !== 'string' || !Number.isInteger(seconds) || seconds <= 0) throw new UnauthorizedError();
  if (typeof connectionId !== 'string' || !CONNECTION_ID.test(connectionId)) throw new UnauthorizedError();
  return { subject: sub, clientId, connectionId, authTime: new Date(seconds * 1000), withPasskey: listClaim(amr).some((method) => PASSKEY_METHODS.includes(String(method))) };
};

export interface SessionHookOptions {
  /** By the path of the route, filled as the routes are registered. */
  readonly operations: ReadonlyMap<string, Operation>;
  readonly claims: ClaimsSource;
  readonly open: (claims: TokenClaims) => Promise<Session>;
  /** Refuses the call over the limit of the operator. */
  readonly limit: (subject: string) => Promise<void>;
  readonly auditor: Auditor;
}

/**
 * Identity and role of every operation, before the body is even parsed. A refusal goes to the audit trail too
 * (RN-BKO-AUDIT-001).
 */
export const installOperatorSession = (app: ServiceApp, { operations, claims, open, limit, auditor }: SessionHookOptions): void => {
  app.decorateRequest('operatorSession', undefined);
  app.addHook('onRequest', async (request) => {
    const operation = operations.get(request.routeOptions.url ?? '');
    if (!operation) return;
    request.operation = operation.name;
    const token = tokenClaims(claims(request));
    // Side by side, so the limit adds no time to the call.
    const limited = limit(token.subject).then(() => undefined, (error: unknown) => error);
    try {
      const session = await open(token);
      request.operatorSession = session;
      request.actor = buildActor(session.operator.operatorId, {}, undefined, 'admin');
      request.log = request.log.child({ actor_hash: app.mfp.pseudonymize(session.operator.operatorId), channel: session.channel });
      const overLimit = await limited;
      if (overLimit) throw overLimit;
      if (operation.dashboardOnly && session.channel !== 'web') throw new ForbiddenError('Esta operação só existe no painel.', 'dashboard_only');
      assertRole(session, operation.roles);
      assertNoneInUrl(request, operation);
    } catch (error) {
      // An operator without a session is limited too: each refusal writes in the trail.
      const overLimit = await limited;
      const refusal = overLimit instanceof RateLimitedError ? overLimit : error;
      if (refusal instanceof DomainError && !(refusal instanceof RateLimitedError && !refusal.first)) {
        const known = error instanceof InactiveOperatorError ? { operator: error.operator, channel: error.channel } : {};
        await auditor.record(request, operation, 'refused', { token, ...known }, refusal.code);
      }
      throw refusal;
    }
  });
};

export const sessionOf = (request: FastifyRequest): Session => {
  if (!request.operatorSession) throw new UnauthorizedError();
  return request.operatorSession;
};

/** The token of the caller, already checked by the authorizer. */
export const accessTokenOf = (request: FastifyRequest): string => (request.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
