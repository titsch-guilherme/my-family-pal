// Port of the family module: queries and commands of servico-identidade-familia (contracts in
// codigo/contratos/family). Implemented by the HTTP adapter and by the in-memory fake.

import type {
  FamilySummary,
  InviteLink,
  InvitePreview,
  MemberItem,
  MemberProfile,
  MemberRole,
  MyContext,
  PendingInvite,
} from './family.ts';

export interface Call {
  readonly signal?: AbortSignal | undefined;
}

/** Errors are thrown as-is; the UI reads `status` and `code` (problem+json) from them. */
export interface FamilyGateway {
  getMyContext(call?: Call): Promise<MyContext>;
  getFamily(familyId: string, call?: Call): Promise<FamilySummary>;
  listMembers(familyId: string, call?: Call): Promise<ReadonlyArray<MemberItem>>;
  getMemberProfile(familyId: string, memberId: string, call?: Call): Promise<MemberProfile>;
  listPendingInvites(familyId: string, call?: Call): Promise<ReadonlyArray<PendingInvite>>;
  getInvitePreview(token: string, call?: Call): Promise<InvitePreview>;
  /** Link of an open invite created on this device, when known (RF-IDF-CONVITE-006, open question 1 of the catalog). */
  knownShareLink(inviteId: string): string | null;

  createFamily(name: string): Promise<{ readonly familyId: string }>;
  renameFamily(familyId: string, name: string): Promise<void>;
  changeMemberRole(familyId: string, memberId: string, role: MemberRole): Promise<void>;
  removeMember(familyId: string, memberId: string): Promise<void>;
  leaveFamily(familyId: string): Promise<void>;
  addDependent(familyId: string, displayName: string): Promise<{ readonly memberId: string }>;
  updateMemberProfile(familyId: string, memberId: string, displayName: string): Promise<void>;
  unlinkAccount(familyId: string, memberId: string): Promise<void>;
  convertDependentToAdult(familyId: string, memberId: string): Promise<void>;
  createInvite(familyId: string, invitedName: string): Promise<InviteLink>;
  /** New link for an expired invite of the member (RF-IDF-CONVITE-008). */
  renewInvite(familyId: string, memberId: string): Promise<InviteLink>;
  createAccountLinkInvite(familyId: string, memberId: string): Promise<InviteLink>;
  revokeInvite(familyId: string, inviteId: string): Promise<void>;
  acceptInvite(token: string): Promise<{ readonly familyId: string; readonly memberId: string }>;
  /** RF-IDF-AUTH-004/-011: creates the account with the accepted terms version (accepting an invite as a new user). */
  registerUserAccount(termsVersion: string): Promise<void>;
  deleteUserAccount(): Promise<void>;
}
