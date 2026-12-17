// HTTP adapter of FamilyGateway: servico-identidade-familia over @mfp/web-networking (contracts in
// codigo/contratos/family). "Compartilhar de novo" asks the service for the same link (QRY-GetInviteShareLink,
// RF-IDF-CONVITE-006, ADR-0041).

import { command, query, readUntilProjected, type HttpClient } from '@mfp/web-networking';
import type { Call, FamilyGateway } from '../../domain/family-gateway.ts';
import type { FamilySummary, InviteLink, InvitePreview, InviteShareLink, MemberItem, MemberProfile, MyContext, PendingInvite } from '../../domain/family.ts';

export function createHttpFamilyGateway(http: HttpClient): FamilyGateway {
  const get = <T>(name: string, params: Record<string, string> = {}, call?: Call) =>
    query<T>(http, { service: 'family', name, params, ...(call?.signal ? { signal: call.signal } : {}) });
  const send = async <T = Record<string, unknown>>(name: string, body: object): Promise<T> =>
    ((await command<T>(http, { service: 'family', name, body })).result ?? {}) as T;
  const invite = (name: string, body: object) => send<InviteLink>(name, body);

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
    // The link can be opened before the invite is projected, and the service answers "unavailable" for both.
    getInvitePreview: (inviteToken, call) =>
      readUntilProjected(() => get<InvitePreview>('GetInvitePreview', { inviteToken }, call), (preview) => preview.state === 'valid', call?.signal),
    getInviteShareLink: (familyId, inviteId, call) => get<InviteShareLink>('GetInviteShareLink', { familyId, inviteId }, call),

    createFamily: (name) => send<{ familyId: string; memberId: string }>('CreateFamily', { name }),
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
    revokeInvite: async (familyId, inviteId) => void (await send('RevokeInvite', { familyId, inviteId })),
    acceptInvite: (inviteToken, options) =>
      send<{ familyId: string; memberId: string }>('AcceptInvite', options?.leaveCurrentFamily ? { inviteToken, leaveCurrentFamily: true } : { inviteToken }),
    registerUserAccount: async (termsVersion) => void (await send('RegisterUserAccount', { termsVersion })),
    deleteUserAccount: async () => void (await send('DeleteUserAccount', {})),
  };
}
