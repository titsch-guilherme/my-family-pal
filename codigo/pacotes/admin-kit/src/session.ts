import { DomainError, ForbiddenError, UnauthorizedError } from '@mfp/service-kit/errors';
import type { Operator, OperatorRole } from './operator.ts';
import type { Channel, Clock, OperatorAccounts } from './ports.ts';

/** The trail tells who tried, when the account is still known. */
export class InactiveOperatorError extends ForbiddenError {
  readonly operator: Operator | undefined;
  readonly channel: Channel;

  constructor(operator: Operator | undefined, channel: Channel) {
    super('Esta conta não está ativa no backoffice.', 'operator_inactive');
    this.operator = operator;
    this.channel = channel;
  }
}

/** RN-BKO-ACESSO-004: no channel keeps a session for longer than 8 hours after the sign-in. */
export const SESSION_TTL_MS = 8 * 60 * 60_000;
/**
 * RN-BKO-ACESSO-005: an action that is irreversible or gives access asks for a passkey used in the last 5 minutes. In the MCP the
 * sign-in never counts: there the passkey approves one action, and not everything an AI client asks for (DEC-1460).
 */
export const RECENT_SIGN_IN_MS = 5 * 60_000;

/** Claims of the access token, already verified by the authorizer of the management API. */
export interface TokenClaims {
  readonly subject: string;
  readonly clientId: string;
  readonly authTime: Date;
  /** The sign-in was made with a passkey, not with the password and the code of the authenticator. */
  readonly withPasskey: boolean;
}

export interface Session {
  readonly operator: Operator;
  readonly clientId: string;
  readonly channel: Channel;
  /** When the passkey was used to sign in; nothing when it was the password with the code. */
  readonly passkeyAt: Date | undefined;
  readonly expiresAt: Date;
  /** Until when the passkey of this sign-in is recent; already past when the operator came in without one. */
  readonly recentUntil: Date;
}

export interface SessionDeps {
  readonly operators: OperatorAccounts;
  /** Channel of each app client of the pool; a client that is not here has no access. */
  readonly channels: Readonly<Record<string, Channel>>;
  readonly clock: Clock;
}

/**
 * The operator behind a token. Reads the pool on every call instead of trusting the token: a role change is worth on the
 * next call, and a deactivated operator is out at once, although the token has minutes left (RF-BKO-ACESSO-006).
 */
export const openSession =
  ({ operators, channels, clock }: SessionDeps) =>
  async (claims: TokenClaims): Promise<Session> => {
    const channel = Object.hasOwn(channels, claims.clientId) ? channels[claims.clientId] : undefined;
    const expiresAt = new Date(claims.authTime.getTime() + SESSION_TTL_MS);
    if (!channel || expiresAt <= clock.now()) throw new UnauthorizedError();
    const operator = await operators.ofAccount(claims.subject);
    // 403, not 401: signing in again does not help, and the dashboard then says so.
    if (operator?.status !== 'active') throw new InactiveOperatorError(operator, channel);
    const passkeyAt = claims.withPasskey ? claims.authTime : undefined;
    const recentUntil = new Date(claims.authTime.getTime() + (passkeyAt && channel !== 'mcp' ? RECENT_SIGN_IN_MS : 0));
    return { operator, clientId: claims.clientId, channel, passkeyAt, expiresAt, recentUntil };
  };

export const assertRole = (session: Session, allowed: ReadonlyArray<OperatorRole>): void => {
  if (!session.operator.roles.some((role) => allowed.includes(role))) throw new ForbiddenError('Seu papel não permite esta operação.', 'role_not_allowed');
};

export const reauthRequired = (): DomainError => new DomainError('reauth_required', 'Entre de novo com a passkey para continuar.', 401);

export const assertRecentSignIn = (session: Session, now: Date): void => {
  if (session.recentUntil <= now) throw reauthRequired();
};
