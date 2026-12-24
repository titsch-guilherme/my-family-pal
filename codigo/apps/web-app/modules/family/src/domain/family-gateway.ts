// Port of the family module: queries and commands of servico-identidade-familia (contracts in
// codigo/contratos/family), and the training defaults of a member, of servico-saude (codigo/contratos/health). Implemented by the HTTP adapter and by the in-memory fake.

import type {
  FamilySummary,
  InviteLink,
  InvitePreview,
  InviteShareLink,
  MemberItem,
  MemberProfile,
  MemberRole,
  MyContext,
  PendingInvite,
} from './family.ts';
import type { TrainingDefaults } from './training-defaults.ts';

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
  /** Same link and validity of an open invite, to share it again (QRY-GetInviteShareLink, RF-IDF-CONVITE-006, ADR-0041). */
  getInviteShareLink(familyId: string, inviteId: string, call?: Call): Promise<InviteShareLink>;

  /** Health service (QRY-GetTrainingDefaults, CMD-SetTrainingDefaults; RF-SAU-TREINO-019): the four values go together. */
  getTrainingDefaults(familyId: string, memberId: string, call?: Call): Promise<TrainingDefaults>;
  setTrainingDefaults(familyId: string, memberId: string, defaults: TrainingDefaults): Promise<void>;

  createFamily(name: string): Promise<{ readonly familyId: string; readonly memberId: string }>;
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
  /**
   * RF-IDF-CONVITE-010/-013. `leaveCurrentFamily`: leave the current family and accept in one transaction (cr01 IDF-006);
   * if the invite can no longer be accepted, nothing changes in the current family.
   */
  acceptInvite(token: string, options?: { readonly leaveCurrentFamily?: boolean }): Promise<{ readonly familyId: string; readonly memberId: string }>;
  /** RF-IDF-AUTH-004/-011: creates the account with the accepted terms version (accepting an invite as a new user). */
  registerUserAccount(termsVersion: string): Promise<void>;
  deleteUserAccount(): Promise<void>;
  /**
   * How many commands of this session answered with the versions they wrote (ADR-0078). While it grows, the reads that
   * follow already wait for the projection, and the screens stop guessing by time. Absent: never.
   */
  versionedCommands?(): number;
}
