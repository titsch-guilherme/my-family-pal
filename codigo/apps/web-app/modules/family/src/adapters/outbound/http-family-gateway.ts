// HTTP adapter of FamilyGateway: servico-identidade-familia over @mfp/web-networking (contracts in
// codigo/contratos/family). The invite links created on this page load are kept in memory only, so
// "Compartilhar de novo" can reuse them (RF-IDF-CONVITE-006; the server stores only the token hash).

import { command, query, type HttpClient } from '@mfp/web-networking';
import type { Call, FamilyGateway } from '../../domain/family-gateway.ts';
import type { FamilySummary, InviteLink, InvitePreview, MemberItem, MemberProfile, MyContext, PendingInvite } from '../../domain/family.ts';

export function createHttpFamilyGateway(http: HttpClient): FamilyGateway {
  const links = new Map<string, string>();
  const get = <T>(name: string, params: Record<string, string> = {}, call?: Call) =>
    query<T>(http, { service: 'family', name, params, ...(call?.signal ? { signal: call.signal } : {}) });
  const send = async <T = Record<string, unknown>>(name: string, body: object): Promise<T> =>
    ((await command<T>(http, { service: 'family', name, body })).result ?? {}) as T;
  const invite = async (name: string, body: object) => {
    const link = await send<InviteLink>(name, body);
    links.set(link.inviteId, link.url);
    return link;
  };

  return {
    getMyContext: (call) => get<MyContext>('GetMyContext', {}, call),
    getFamily: (familyId, call) => get<FamilySummary>('GetFamily', { familyId }, call),
    async listMembers(familyId, call) {
      const items: MemberItem[] = [];
      let nextToken: string | null = null;
      do {
        const page: { items: MemberItem[]; nextToken: string | null } = await get('ListFamilyMembers', { familyId, limit: '100', ...(nextToken ? { nextToken } : {}) }, call);
        items.push(...page.items);
        nextToken = page.nextToken;
      } while (nextToken);
      return items;
    },
    getMemberProfile: (familyId, memberId, call) => get<MemberProfile>('GetMemberProfile', { familyId, memberId }, call),
    listPendingInvites: async (familyId, call) => (await get<{ items: PendingInvite[] }>('ListPendingInvites', { familyId }, call)).items,
    getInvitePreview: (inviteToken, call) => get<InvitePreview>('GetInvitePreview', { inviteToken }, call),
    knownShareLink: (inviteId) => links.get(inviteId) ?? null,

    createFamily: (name) => send<{ familyId: string }>('CreateFamily', { name }),
    renameFamily: async (familyId, name) => void (await send('RenameFamily', { familyId, name })),
    changeMemberRole: async (familyId, memberId, role) => void (await send('ChangeMemberRole', { familyId, memberId, role })),
    removeMember: async (familyId, memberId) => void (await send('RemoveMember', { familyId, memberId })),
    leaveFamily: async (familyId) => void (await send('LeaveFamily', { familyId })),
    addDependent: (familyId, displayName) => send<{ memberId: string }>('AddDependent', { familyId, displayName }),
    updateMemberProfile: async (familyId, memberId, displayName) => void (await send('UpdateMemberProfile', { familyId, memberId, displayName })),
    unlinkAccount: async (familyId, memberId) => void (await send('UnlinkAccountFromMember', { familyId, memberId })),
    convertDependentToAdult: async (familyId, memberId) => void (await send('ConvertDependentToAdult', { familyId, memberId })),
    createInvite: (familyId, invitedName) => invite('CreateInvite', { familyId, invitedName }),
    renewInvite: (familyId, memberId) => invite('RenewInvite', { familyId, memberId }),
    createAccountLinkInvite: (familyId, memberId) => invite('CreateAccountLinkInvite', { familyId, memberId }),
    async revokeInvite(familyId, inviteId) {
      await send('RevokeInvite', { familyId, inviteId });
      links.delete(inviteId);
    },
    acceptInvite: (inviteToken) => send<{ familyId: string; memberId: string }>('AcceptInvite', { inviteToken }),
    registerUserAccount: async (termsVersion) => void (await send('RegisterUserAccount', { termsVersion })),
    deleteUserAccount: async () => void (await send('DeleteUserAccount', {})),
  };
}
