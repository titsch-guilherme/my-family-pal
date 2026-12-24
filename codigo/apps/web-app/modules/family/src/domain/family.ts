// Read models and pure rules of the family screens (01-identidade-e-familia). Shapes follow the published
// contracts in codigo/contratos/family/queries; no React, HTTP or browser here (R2).

import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
export type MemberKind = 'adult' | 'dependent';
export type MemberRole = 'admin' | 'member';
export type MemberStatus = 'active' | 'pending';

export interface MyContext {
  readonly userId: string;
  readonly displayName: string;
  readonly family: {
    readonly familyId: string;
    readonly name: string;
    readonly memberId: string;
    readonly kind: MemberKind;
    readonly role: MemberRole | null;
  } | null;
  /** Family someone else removed this person from, until they create or join another (RF-IDF-FAMILIA-006 C01). */
  readonly removedFromFamilyName?: string | undefined;
  readonly guardianOf: ReadonlyArray<string>;
  readonly termsAcceptedVersion: string | null;
  /** When that version was accepted (ISO 8601); absent from older services (RN-IDF-SOBRE-004). */
  readonly termsAcceptedAt?: string | null | undefined;
}

export interface FamilySummary {
  readonly familyId: string;
  readonly name: string;
  readonly adminMemberIds: ReadonlyArray<string>;
  readonly activeMemberCount: number;
}

export interface MemberItem {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  readonly role: MemberRole | null;
  readonly status: MemberStatus;
  readonly hasLinkedAccount: boolean;
  readonly isGuardianOf: boolean;
}

export interface MemberProfile extends MemberItem {
  readonly email?: string;
  readonly joinedAt?: string;
  readonly guardians?: ReadonlyArray<string>;
}

export type InviteType = 'join' | 'link';

export interface PendingInvite {
  readonly inviteId: string;
  readonly type: InviteType;
  readonly targetMemberId: string;
  readonly invitedName: string;
  readonly state: 'open' | 'expired';
  readonly expiresAt: string;
}

/**
 * Invites that failed and need the admin's action (RF-APP-NAV-006, RN-APP-NAV-007): the expired ones, which they
 * have to create again. A non-admin does not handle invites, so they see no badge.
 */
export const failedInviteCount = (invites: ReadonlyArray<PendingInvite>, isAdmin: boolean): number =>
  isAdmin ? invites.filter((i) => i.state === 'expired').length : 0;

export type InvitePreview =
  | { readonly state: 'valid'; readonly type: InviteType; readonly familyName: string; readonly inviterFirstName: string; readonly invitedName: string }
  | { readonly state: 'unavailable' };

/** Format of the token in the GetInvitePreview contract: 22 base64url characters carry 128 bits (RNF-SEG-014, PQ-191). */
export const isInviteToken = (token: string): boolean => /^[A-Za-z0-9_-]{22,128}$/.test(token);

/** Result of CreateInvite, RenewInvite and CreateAccountLinkInvite. */
/** Result of QRY-GetInviteShareLink: the link created with the invite, unchanged validity. */
export interface InviteShareLink {
  readonly inviteId: string;
  readonly url: string;
  readonly expiresAt: string;
}

export interface InviteLink {
  readonly inviteId: string;
  readonly memberId: string;
  readonly type: InviteType;
  readonly url: string;
  readonly expiresAt: string;
  readonly validityDays: number;
}

export const NAME_MAX_LENGTH = 60;

/** Version of the Terms of Use and Privacy Policy accepted when an account is created (RF-IDF-AUTH-011; PQ-051). */
/** Version of the legal texts accepted at the first access (RN-IDF-AUTH-011), the one the landing publishes (RN-LND-LEGAL-004). */
export const CURRENT_TERMS_VERSION: string = LEGAL.acceptanceVersion;

/** RN-IDF-MEMBRO-009/RN-IDF-FAMILIA-004: required, 1-60 characters after trimming. */
export const normalizeName = (value: string): string => value.trim().replace(/\s+/g, ' ');
export const isValidName = (value: string): boolean => {
  const name = normalizeName(value);
  return name.length > 0 && name.length <= NAME_MAX_LENGTH;
};

export const firstName = (name: string): string => normalizeName(name).split(' ')[0] ?? '';

/** The viewer as the client sees it (the server decides; RN-IDF-MEMBRO-012/-013). */
export interface Viewer {
  readonly familyId: string;
  readonly memberId: string;
  readonly isAdmin: boolean;
  readonly isDependent: boolean;
  /** Every active adult (admin or member) is guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015). */
  readonly isGuardian: boolean;
}

export const viewerOf = (context: MyContext): Viewer | null =>
  context.family
    ? {
        familyId: context.family.familyId,
        memberId: context.family.memberId,
        isAdmin: context.family.role === 'admin',
        isDependent: context.family.kind === 'dependent',
        isGuardian: context.family.kind !== 'dependent',
      }
    : null;

export type MemberBadge = 'active' | 'pending' | 'dependent';

export const badgeOf = (member: MemberItem): MemberBadge =>
  member.status === 'pending' ? 'pending' : member.kind === 'dependent' ? 'dependent' : 'active';

/** The open or expired invite of a member (join for pending adults, link for dependents). */
export const inviteOf = (invites: ReadonlyArray<PendingInvite>, memberId: string, type?: InviteType): PendingInvite | undefined =>
  invites.find((invite) => invite.targetMemberId === memberId && (!type || invite.type === type));

/** Single admin: may not demote himself or leave (RN-IDF-FAMILIA-005/-008). */
export const isOnlyAdmin = (family: FamilySummary, memberId: string): boolean =>
  family.adminMemberIds.length === 1 && family.adminMemberIds[0] === memberId;

/** Only active adult left: leaving or deleting the account deletes the family. */
export const isOnlyActiveAdult = (members: ReadonlyArray<MemberItem>, memberId: string): boolean =>
  members.filter((m) => m.kind === 'adult' && m.status === 'active').every((m) => m.memberId === memberId);

/** Members of other people that the account still affects when it leaves (for the reinforced confirmation). */
export const otherActiveAdults = (members: ReadonlyArray<MemberItem>, memberId: string): ReadonlyArray<MemberItem> =>
  members.filter((m) => m.kind === 'adult' && m.status === 'active' && m.memberId !== memberId);

export const dependents = (members: ReadonlyArray<MemberItem>): ReadonlyArray<MemberItem> =>
  members.filter((m) => m.kind === 'dependent' && m.status === 'active');
