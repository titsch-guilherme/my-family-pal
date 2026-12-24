import type { Operator } from '@mfp/admin-kit/core';
import { DomainError } from '@mfp/service-kit/errors';

/** An invitation is good for 72 hours (RN-BKO-ACESSO-006); the pool's temporary password has the same validity. */
export const INVITE_TTL_MS = 72 * 60 * 60_000;

export const inviteExpiresAt = (invitedAt: Date): Date => new Date(invitedAt.getTime() + INVITE_TTL_MS);

/** RN-BKO-ACESSO-007: there is always an active platform administrator. */
export const assertAdminRemains = (operators: ReadonlyArray<Operator>, leaving: string): void => {
  const remains = operators.some((o) => o.operatorId !== leaving && o.status === 'active' && o.roles.includes('platform-admin'));
  if (!remains) throw new DomainError('last_platform_admin', 'É preciso manter um administrador da plataforma ativo.', 422);
};

/** RN-BKO-ACESSO-010: how many test operators may exist at once, created by the API or invited by one of them. */
export const MAX_TEST_OPERATORS = 20;
export const assertRoomForTestOperator = (existing: number): void => {
  if (existing >= MAX_TEST_OPERATORS) throw new DomainError('test-operator-limit', `Too many test operators (limit ${MAX_TEST_OPERATORS}); delete some.`, 429);
};
