// One use case per user intention (01-identidade-e-familia). They normalize input, keep the client-side
// rules the screens need (names, switching family) and delegate to the gateway; the service decides.

import type { Call, FamilyGateway } from '../domain/family-gateway.ts';
import { isInviteToken, isValidName, normalizeName, type InvitePreview, type MemberRole } from '../domain/family.ts';
import type { TrainingDefaults } from '../domain/training-defaults.ts';

export class InvalidNameError extends Error {
  constructor() {
    super('invalid-name');
    this.name = 'InvalidNameError';
  }
}

const validName = (value: string): string => {
  if (!isValidName(value)) throw new InvalidNameError();
  return normalizeName(value);
};

export function createFamilyUseCases(gateway: FamilyGateway) {
  return {
    queries: {
      myContext: gateway.getMyContext,
      family: gateway.getFamily,
      members: gateway.listMembers,
      memberProfile: gateway.getMemberProfile,
      pendingInvites: gateway.listPendingInvites,
      /** RF-IDF-CONVITE-011: a token outside the contract format would be a 400; for the person it is an unavailable invite. */
      invitePreview: async (token: string, call?: Call): Promise<InvitePreview> => (isInviteToken(token) ? gateway.getInvitePreview(token, call) : { state: 'unavailable' }),
      inviteShareLink: gateway.getInviteShareLink,
      trainingDefaults: gateway.getTrainingDefaults,
    },
    /** RF-IDF-FAMILIA-001 */
    createFamily: (name: string) => gateway.createFamily(validName(name)),
    /** RF-IDF-FAMILIA-003 */
    renameFamily: (familyId: string, name: string) => gateway.renameFamily(familyId, validName(name)),
    /** RF-IDF-FAMILIA-004/-005 */
    changeRole: (familyId: string, memberId: string, role: MemberRole) => gateway.changeMemberRole(familyId, memberId, role),
    /** RF-IDF-FAMILIA-006/-007 */
    removeMember: (familyId: string, memberId: string) => gateway.removeMember(familyId, memberId),
    /** RF-IDF-FAMILIA-008 */
    leaveFamily: (familyId: string) => gateway.leaveFamily(familyId),
    /** RF-IDF-MEMBRO-001 */
    addDependent: (familyId: string, name: string) => gateway.addDependent(familyId, validName(name)),
    /** RF-IDF-MEMBRO-009, RF-IDF-CONVITE-005 (correct the name before acceptance) */
    rename: (familyId: string, memberId: string, name: string) => gateway.updateMemberProfile(familyId, memberId, validName(name)),
    /** RF-SAU-TREINO-019: the own ones, or a dependent's by a guardian. */
    setTrainingDefaults: (familyId: string, memberId: string, defaults: TrainingDefaults) => gateway.setTrainingDefaults(familyId, memberId, defaults),
    /** RF-IDF-MEMBRO-006 */
    unlinkAccount: (familyId: string, memberId: string) => gateway.unlinkAccount(familyId, memberId),
    /** RF-IDF-MEMBRO-007 */
    convertToAdult: (familyId: string, memberId: string) => gateway.convertDependentToAdult(familyId, memberId),
    /** RF-IDF-CONVITE-001/-002 */
    inviteAdult: (familyId: string, name: string) => gateway.createInvite(familyId, validName(name)),
    /** RF-IDF-CONVITE-008 */
    renewInvite: (familyId: string, memberId: string) => gateway.renewInvite(familyId, memberId),
    /** RF-IDF-CONVITE-014 */
    inviteAccountLink: (familyId: string, memberId: string) => gateway.createAccountLinkInvite(familyId, memberId),
    /** RF-IDF-CONVITE-007 */
    revokeInvite: (familyId: string, inviteId: string) => gateway.revokeInvite(familyId, inviteId),
    /**
     * RF-IDF-CONVITE-010/-014. A new user accepts the terms shown on the invite screen ("Ao continuar, você concorda…")
     * and the account is created first, with that version (`newAccountTerms`; RF-IDF-AUTH-004/-011).
     */
    acceptInvite: async (token: string, options: { readonly newAccountTerms?: string | undefined } = {}) => {
      if (options.newAccountTerms) await gateway.registerUserAccount(options.newAccountTerms);
      return gateway.acceptInvite(token);
    },
    /**
     * RF-IDF-CONVITE-013: leave the current family and accept in one command (cr01 IDF-006). Two commands left the sole
     * adult without any family when the accept failed after the leave had deleted theirs.
     */
    switchFamilyAndAccept: (token: string) => gateway.acceptInvite(token, { leaveCurrentFamily: true }),
    /** RF-IDF-AUTH-010 */
    deleteAccount: () => gateway.deleteUserAccount(),
    /** Commands of this session that answered with versions (ADR-0078): the reads after them wait for the projection. */
    versionedCommands: (): number => gateway.versionedCommands?.() ?? 0,
  };
}

export type FamilyUseCases = ReturnType<typeof createFamilyUseCases>;
