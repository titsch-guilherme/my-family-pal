// Backoffice family record (RF-BKO-USUARIO-002). Metadata only (RN-BKO-USUARIO-002):
// never a dependent's name, health data, invite link or conversation content.
// No React, HTTP or browser: checked by tests/architecture.test.ts (R2).

export type AccountStatus = 'active' | 'blocked';

export interface FamilyRecord {
  readonly id: string;
  readonly name: string;
  readonly status: AccountStatus;
  readonly adultCount: number;
  /** Count only; the backoffice does not see dependents' names. */
  readonly dependentCount: number;
  readonly pendingInviteCount: number;
  /** ISO 8601 (UTC). */
  readonly createdAt: string;
  /** E-mails of the family admins (adults). */
  readonly adminEmails: readonly string[];
}

export const memberCountOf = (family: FamilyRecord): number => family.adultCount + family.dependentCount;

export const isBlocked = (family: FamilyRecord): boolean => family.status === 'blocked';
