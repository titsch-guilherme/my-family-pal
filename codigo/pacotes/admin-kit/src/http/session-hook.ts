import { buildActor, type ServiceApp } from '@mfp/service-kit';
import { DomainError, ForbiddenError, UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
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

/** Only an access token opens a session: the id token carries the same `sub` and is not meant for the API. */
const tokenClaims = (claims: Readonly<Record<string, unknown>> | undefined): TokenClaims => {
  const { sub, client_id: clientId, auth_time: authTime, amr, token_use: use } = claims ?? {};
  const seconds = Number(authTime);
  if (use !== 'access' || typeof sub !== 'string' || typeof clientId !== 'string' || !Number.isInteger(seconds) || seconds <= 0) throw new UnauthorizedError();
  return { subject: sub, clientId, authTime: new Date(seconds * 1000), withPasskey: listClaim(amr).some((method) => PASSKEY_METHODS.includes(String(method))) };
};

export interface SessionHookOptions {
  /** By the path of the route, filled as the routes are registered. */
  readonly operations: ReadonlyMap<string, Operation>;
  readonly claims: ClaimsSource;
  readonly open: (claims: TokenClaims) => Promise<Session>;
  readonly auditor: Auditor;
}

/**
 * Identity and role of every operation, before the body is even parsed. A refusal goes to the audit trail too
 * (RN-BKO-AUDIT-001).
 */
export const installOperatorSession = (app: ServiceApp, { operations, claims, open, auditor }: SessionHookOptions): void => {
  app.decorateRequest('operatorSession', undefined);
  app.addHook('onRequest', async (request) => {
    const operation = operations.get(request.routeOptions.url ?? '');
    if (!operation) return;
    request.operation = operation.name;
    const token = tokenClaims(claims(request));
    try {
      const session = await open(token);
      request.operatorSession = session;
      request.actor = buildActor(session.operator.operatorId, {}, undefined, 'admin');
      request.log = request.log.child({ actor_hash: app.mfp.pseudonymize(session.operator.operatorId), channel: session.channel });
      if (operation.dashboardOnly && session.channel !== 'web') throw new ForbiddenError('Esta operação só existe no painel.', 'dashboard_only');
      assertRole(session, operation.roles);
      assertNoneInUrl(request, operation);
    } catch (error) {
      if (error instanceof DomainError) {
        const known = error instanceof InactiveOperatorError ? { operator: error.operator, channel: error.channel } : {};
        await auditor.record(request, operation, 'refused', { token, ...known }, error.code);
      }
      throw error;
    }
  });
};

export const sessionOf = (request: FastifyRequest): Session => {
  if (!request.operatorSession) throw new UnauthorizedError();
  return request.operatorSession;
};
