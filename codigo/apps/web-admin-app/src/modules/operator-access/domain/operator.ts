export type OperatorRole = 'platform-admin' | 'support' | 'catalog-curator' | 'read-only';

export interface Operator {
  readonly name: string;
  readonly roles: readonly OperatorRole[];
  /** No session outlives this instant, whatever the use (RN-BKO-ACESSO-004). */
  readonly sessionExpiresAt: Date;
}
