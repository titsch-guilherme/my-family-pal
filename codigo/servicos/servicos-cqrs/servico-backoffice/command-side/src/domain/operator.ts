import { DomainError } from '@mfp/service-kit/errors';

export type OperatorRole = 'platform-admin' | 'support' | 'catalog-curator' | 'read-only';
export type OperatorStatus = 'invited' | 'active' | 'deactivated';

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

/**
 * Operators of the E2E journeys (RN-BKO-ACESSO-010): a reserved prefix in the team's domain, so the dashboard takes the
 * address as any other. Nothing is ever e-mailed to it. Same pattern as `CMD-DeleteTestOperator`.
 */
export const TEST_OPERATOR_PREFIX = 'e2e-';
export const isTestOperator = (email: string): boolean => /^e2e-[a-z0-9-]{1,60}@my-family-pal\.com$/i.test(email);

export const inviteExpiresAt = (invitedAt: Date): Date => new Date(invitedAt.getTime() + INVITE_TTL_MS);

/** RN-BKO-ACESSO-007: there is always an active platform administrator. */
export const assertAdminRemains = (operators: ReadonlyArray<Operator>, leaving: string): void => {
  const remains = operators.some((o) => o.operatorId !== leaving && o.status === 'active' && o.roles.includes('platform-admin'));
  if (!remains) throw new DomainError('last_platform_admin', 'É preciso manter um administrador da plataforma ativo.', 422);
};
