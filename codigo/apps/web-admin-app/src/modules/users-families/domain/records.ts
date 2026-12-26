// Records of a user and of a family (RF-BKO-VISAO-002, -003). Read only, and never with an invite link or health data.
import type { AccountStatus } from './account-search.ts';
import type { Reason, ReasonKind } from './reason.ts';

export type Device = 'android' | 'ios' | 'web';

export interface Block {
  readonly since: Date;
  readonly by: string;
  readonly reason: ReasonKind;
}

export type LoginProvider = 'google' | 'password';

export interface UserRecord {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  /** Empty until the next sign-in, when it is not known yet. */
  readonly loginProviders: readonly LoginProvider[];
  readonly createdAt: Date | null;
  readonly lastAccessAt: Date | null;
  readonly status: AccountStatus;
  readonly block: Block | null;
  /** BCP 47; `null` when the person never chose one. */
  readonly locale: string | null;
  readonly units: 'metric' | 'imperial';
  readonly family: { readonly id: string; readonly name: string; readonly role: MemberRole; readonly joinedAt: Date } | null;
  /** Most recent first. */
  readonly sessions: readonly { readonly device: Device; readonly lastUsedAt: Date }[];
}

export type MemberRole = 'admin' | 'member' | 'dependent';

export interface FamilyMember {
  readonly id: string;
  readonly name: string;
  readonly role: MemberRole;
  readonly pending: boolean;
  readonly account: { readonly userId: string; readonly email: string | null; readonly status: AccountStatus } | null;
  /** Ids of the members responsible for a dependent. */
  readonly guardians: readonly string[];
  readonly lastAccessAt: Date | null;
}

export interface PendingInvite {
  readonly memberId: string;
  readonly name: string;
  readonly expired: boolean;
  readonly createdAt: Date;
  readonly expiresAt: Date;
}

export interface FamilyRecord {
  readonly id: string;
  readonly name: string;
  readonly createdAt: Date | null;
  readonly status: AccountStatus;
  readonly block: Block | null;
  readonly hasActiveAdmin: boolean;
  readonly members: readonly FamilyMember[];
  readonly invites: readonly PendingInvite[];
}

/** Outbound port. The server writes each opening, with its reason, to the audit trail. `null`: there is no such record. */
export interface RecordDirectory {
  user(id: string, reason: Reason, options?: { readonly signal?: AbortSignal }): Promise<UserRecord | null>;
  family(id: string, reason: Reason, options?: { readonly signal?: AbortSignal }): Promise<FamilyRecord | null>;
}
