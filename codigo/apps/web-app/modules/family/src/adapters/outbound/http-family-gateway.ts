// HTTP adapter of FamilyGateway: servico-identidade-familia over @mfp/web-networking (contracts in
// codigo/contratos/family). "Compartilhar de novo" asks the service for the same link (QRY-GetInviteShareLink,
// RF-IDF-CONVITE-006, ADR-0041). Reads after a command wait for the version it wrote (ADR-0078): the family's in the
// family queries, the account's in GetMyContext. The training defaults of a member (RF-SAU-TREINO-019) are of servico-saude
// (codigo/contratos/health), with the device's time zone as every call to it (DEC-120).

import { healthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { command, query, readUntilProjected, readYourWritesOf, versionsParam, type AggregateVersion, type HttpClient } from '@mfp/web-networking';
import type { Call, FamilyGateway } from '../../domain/family-gateway.ts';
import type { FamilySummary, InviteLink, InvitePreview, InviteShareLink, MemberItem, MemberProfile, MyContext, PendingInvite } from '../../domain/family.ts';
import type { TrainingDefaults } from '../../domain/training-defaults.ts';

const timeZone = () => ({ 'X-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone });

export function createHttpFamilyGateway(http: HttpClient): FamilyGateway {
  const versions = readYourWritesOf(http);
  /** The signed-in account (its aggregate id): from the context and from the registration. */
  let me: string | undefined;
  let versioned = 0;
  const zoned: HttpClient = { request: (request) => http.request({ ...request, headers: { ...request.headers, ...timeZone() } }) };
  /** For the public routes: a signed-in person whose session cannot be renewed now still opens an invite (DIV-2786). */
  const open: HttpClient = { request: (request) => http.request({ ...request, authenticated: false }) };
  const get = <T>(name: string, params: Record<string, string> = {}, call?: Call, aggregateId?: string) =>
    versions.read(
      aggregateId,
      (minVersion) =>
        query<T>(http, {
          service: 'family',
          name,
          params: minVersion === undefined ? params : { ...params, minVersion: String(minVersion) },
          ...(call?.signal ? { signal: call.signal } : {}),
        }),
      call?.signal,
    );
  const accept = async <T>(name: string, body: object, service: 'family' | 'health' = 'family') => {
    const accepted = await command<T>(service === 'health' ? zoned : http, { service, name, body });
    if (versions.record((accepted as { readonly versions?: ReadonlyArray<AggregateVersion> }).versions)) versioned += 1;
    return accepted;
  };
  const send = async <T = Record<string, unknown>>(name: string, body: object): Promise<T> => ((await accept<T>(name, body)).result ?? {}) as T;
  const invite = (name: string, body: object) => send<InviteLink>(name, body);

  return {
    versionedCommands: () => versioned,
    async getMyContext(call) {
      const context = await get<MyContext>('GetMyContext', {}, call, me);
      me = context.userId;
      return context;
    },
    getFamily: (familyId, call) => get<FamilySummary>('GetFamily', { familyId }, call, familyId),
    async listMembers(familyId, call) {
      const items: MemberItem[] = [];
      let nextToken: string | null = null;
      do {
        const page: { items: MemberItem[]; nextToken: string | null } = await get(
          'ListFamilyMembers',
          { familyId, limit: '100', ...(nextToken ? { nextToken } : {}) },
          call,
          familyId,
        );
        items.push(...page.items);
        nextToken = page.nextToken;
      } while (nextToken);
      return items;
    },
    getMemberProfile: (familyId, memberId, call) => get<MemberProfile>('GetMemberProfile', { familyId, memberId }, call, familyId),
    listPendingInvites: async (familyId, call) => (await get<{ items: PendingInvite[] }>('ListPendingInvites', { familyId }, call, familyId)).items,
    // The link can be opened before the invite is projected, and the service answers "unavailable" for both.
    getInvitePreview: (inviteToken, call) =>
      readUntilProjected(() => query<InvitePreview>(open, { service: 'family', name: 'GetInvitePreview', params: { inviteToken }, ...(call?.signal ? { signal: call.signal } : {}) }), (preview) => preview.state === 'valid', call?.signal),
    getInviteShareLink: (familyId, inviteId, call) => get<InviteShareLink>('GetInviteShareLink', { familyId, inviteId }, call, familyId),
    getTrainingDefaults: (familyId, memberId, call) => {
      const { kinds } = healthReadScope('GetTrainingDefaults');
      return versions.readMany(
        (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
        (pending) =>
          query<TrainingDefaults>(zoned, {
            service: 'health',
            name: 'GetTrainingDefaults',
            params: { familyId, memberId, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) },
            ...(call?.signal ? { signal: call.signal } : {}),
          }),
        call?.signal,
      );
    },
    setTrainingDefaults: async (familyId, memberId, defaults) => void (await accept('SetTrainingDefaults', { familyId, memberId, ...defaults }, 'health')),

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
    async acceptInvite(inviteToken, options) {
      const accepted = await accept<{ familyId: string; memberId: string }>('AcceptInvite', options?.leaveCurrentFamily ? { inviteToken, leaveCurrentFamily: true } : { inviteToken });
      // A new account registers through the account module, so this gateway may not know it yet. Its context must still
      // wait for the version the acceptance wrote, or the first read answers 404 ("no family") while the projection is
      // behind. The account is the aggregate of the answer that is not a family (the service lists the accounts last).
      const families = new Set([accepted.result?.familyId]);
      me ??= [...(accepted.versions ?? [])].reverse().find((v) => !families.has(v.aggregateId))?.aggregateId;
      return (accepted.result ?? {}) as { familyId: string; memberId: string };
    },
    async registerUserAccount(termsVersion) {
      me = (await accept('RegisterUserAccount', { termsVersion })).aggregateId ?? me;
    },
    deleteUserAccount: async () => void (await send('DeleteUserAccount', {})),
  };
}
