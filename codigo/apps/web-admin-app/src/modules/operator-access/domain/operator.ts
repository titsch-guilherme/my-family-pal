export type OperatorRole = 'platform-admin' | 'support' | 'catalog-curator' | 'read-only';

/** In the order the screens list them. */
export const OPERATOR_ROLES: readonly OperatorRole[] = ['platform-admin', 'support', 'catalog-curator', 'read-only'];

export interface Operator {
  readonly name: string;
  readonly roles: readonly OperatorRole[];
  /** No session outlives this instant, whatever the use (RN-BKO-ACESSO-004). */
  readonly sessionExpiresAt: Date;
}

export const hasAnyRole = (operator: Pick<Operator, 'roles'>, allowed: readonly OperatorRole[]): boolean => operator.roles.some((role) => allowed.includes(role));
