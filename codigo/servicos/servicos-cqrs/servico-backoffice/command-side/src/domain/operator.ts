import { DomainError } from '@mfp/service-kit/errors';

export type OperatorRole = 'platform-admin' | 'support' | 'catalog-curator' | 'read-only';
/** `locked` exists in the contract, but Cognito does not tell when it holds back an account after failed sign-ins. */
export type OperatorStatus = 'invited' | 'active' | 'deactivated' | 'locked';

/** An invitation is good for 72 hours (RN-BKO-ACESSO-006); the pool's temporary password has the same validity. */
export const INVITE_TTL_MS = 72 * 60 * 60_000;

export interface Operator {
  /** Opaque and stable: a reset of the factors creates the account again and keeps it. */
  readonly operatorId: string;
  readonly name: string;
  readonly email: string;
  readonly roles: ReadonlyArray<OperatorRole>;
  readonly status: OperatorStatus;
  readonly totp: boolean;
  /** When the pending invitation was sent; `undefined` once the operator has signed in. */
  readonly invitedAt: Date | undefined;
}

export const inviteExpiresAt = (invitedAt: Date): Date => new Date(invitedAt.getTime() + INVITE_TTL_MS);

/** RN-BKO-ACESSO-007: there is always an active platform administrator. */
export const assertAdminRemains = (operators: ReadonlyArray<Operator>, leaving: string): void => {
  const remains = operators.some((o) => o.operatorId !== leaving && o.status === 'active' && o.roles.includes('platform-admin'));
  if (!remains) throw new DomainError('last_platform_admin', 'É preciso manter um administrador da plataforma ativo.', 422);
};
