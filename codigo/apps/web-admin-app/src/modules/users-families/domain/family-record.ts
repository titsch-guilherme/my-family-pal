// Ficha de família do backoffice (RF-BKO-USUARIO-002). Só metadados (RN-BKO-USUARIO-002):
// nunca nome de dependente, dado de saúde, link de convite ou conteúdo de conversa.
// Sem React, HTTP ou browser: verificado por tests/architecture.test.ts (R2).

export type AccountStatus = 'active' | 'blocked';

export interface FamilyRecord {
  readonly id: string;
  readonly name: string;
  readonly status: AccountStatus;
  readonly adultCount: number;
  /** Só a contagem; o backoffice não vê nomes de dependentes. */
  readonly dependentCount: number;
  readonly pendingInviteCount: number;
  /** ISO 8601 (UTC). */
  readonly createdAt: string;
  /** E-mails dos administradores da família (adultos). */
  readonly adminEmails: readonly string[];
}

export const memberCountOf = (family: FamilyRecord): number => family.adultCount + family.dependentCount;

export const isBlocked = (family: FamilyRecord): boolean => family.status === 'blocked';
