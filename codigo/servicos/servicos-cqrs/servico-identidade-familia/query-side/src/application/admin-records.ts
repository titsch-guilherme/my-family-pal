import { NotFoundError } from '@mfp/service-kit/errors';
import { inviteState, type BlockView, type FamilyView, type UserView } from '../domain/views.ts';
import type { AccountDirectory } from '../ports/read-model.ts';
import { isExportGone } from './admin-data-export.ts';
import { earliest, lastAccess, statusOf } from './admin-search.ts';
import type { Clock } from './queries.ts';

export type Device = 'android' | 'ios' | 'web';

/** How long a sign-in lasts without use: `refreshTokenValidity` of the app clients (identity-stack.ts). */
export const SESSION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const accountOf = (user: UserView | undefined) => (user ? statusOf(user) : null);
const blockOf = (view: { readonly block?: BlockView | undefined }): BlockView | null => view.block ?? null;

/**
 * Records of a user and of a family for the operators (RF-BKO-VISAO-002, -003, RF-BKO-API-002). `devices` maps each app
 * client of the user pool to the kind of device; a client out of it is not a session of the apps.
 */
export const createAdminRecords = (directory: AccountDirectory, clock: Clock, devices: Readonly<Record<string, Device>>) => ({
  /** QRY-AdminGetUser. */
  getUser: async ({ userId }: { readonly userId: string }) => {
    const user = await directory.getUser(userId);
    if (!user) throw new NotFoundError('Account not found.', 'user-not-found');
    const [family, accesses] = await Promise.all([user.familyId ? directory.getFamily(user.familyId) : undefined, directory.listAccesses(userId)]);
    const member = family?.members.find((m) => m.memberId === user.memberId && m.status === 'active');
    const signedInSince = new Date(clock.now().getTime() - SESSION_DAYS * DAY_MS).toISOString();
    const latest = [...accesses].sort((a, b) => b.lastUsedAt.localeCompare(a.lastUsedAt))[0];
    const units = user.preferences?.units?.value;
    return {
      userId,
      name: member?.displayName ?? user.displayName,
      email: user.email,
      loginProviders: latest?.loginProviders ?? [],
      createdAt: user.createdAt ?? null,
      lastAccessAt: lastAccess(accesses).of([userId]),
      status: statusOf(user),
      block: blockOf(user),
      // `und` (BCP 47): never chosen, so each app follows its device.
      locale: user.preferences?.language?.value ?? 'und',
      unitSystem: units?.bodyWeight === 'lb' ? ('imperial' as const) : ('metric' as const),
      family:
        family && member
          ? {
              familyId: family.familyId,
              name: family.name,
              role: member.kind === 'dependent' ? ('dependent' as const) : (member.role ?? 'member'),
              joinedAt: member.joinedAt ?? member.createdAt,
            }
          : null,
      sessions: accesses
        .flatMap(({ clientId, lastUsedAt }) => {
          const device = devices[clientId];
          return device && lastUsedAt >= signedInSince && lastUsedAt > (user.sessionsEndedAt ?? '') ? [{ device, lastUsedAt }] : [];
        })
        .sort((a, b) => b.lastUsedAt.localeCompare(a.lastUsedAt)),
      openPrivacyRequests: (user.dataExports ?? [])
        .filter(({ exportedAt }) => !isExportGone(exportedAt, clock.now()))
        .map(({ number, receivedAt, dueAt, exportId }) => ({ number, receivedAt, ...(dueAt ? { dueAt } : {}), exportId })),
    };
  },

  /** QRY-AdminGetFamily: an invite never carries its link, its token nor the hash of it. */
  getFamily: async ({ familyId }: { readonly familyId: string }) => {
    const family = await directory.getFamily(familyId);
    if (!family) throw new NotFoundError('Family not found.', 'family-not-found');
    const accounts = new Map(
      await Promise.all(
        family.members.flatMap(({ userId }) =>
          userId
            ? [Promise.all([directory.getUser(userId), directory.listAccesses(userId)]).then(([user, accesses]) => [userId, { user, accesses }] as const)]
            : [],
        ),
      ),
    );
    const guardians = family.members.filter((m) => m.kind === 'adult' && m.status === 'active').map((m) => m.memberId);
    const members = family.members.map((m) => {
      const account = m.userId ? accounts.get(m.userId) : undefined;
      return {
        memberId: m.memberId,
        displayName: m.displayName,
        kind: m.kind,
        role: m.kind === 'dependent' ? ('dependent' as const) : (m.role ?? 'member'),
        status: m.status,
        accountStatus: accountOf(account?.user),
        userId: m.userId ?? null,
        email: account?.user?.email ?? null,
        guardians: m.kind === 'dependent' ? guardians : [],
        lastAccessAt: account ? lastAccess(account.accesses).of([m.userId]) : null,
      };
    });
    return {
      familyId,
      name: family.name,
      createdAt: family.createdAt ?? (earliest(family.members) || null),
      status: statusOf(family),
      hasActiveAdmin: members.some((m) => m.role === 'admin' && m.status === 'active' && m.accountStatus === 'active'),
      block: blockOf(family),
      members,
      invites: pendingInvites(family, clock.now()),
    };
  },
});

/** The last invite of each member still waiting (RN-IDF-CONVITE-009), valid or expired, as the family sees them. */
const pendingInvites = (family: FamilyView, now: Date) => {
  const latest = new Map(family.invites.map((invite) => [invite.targetMemberId, invite]));
  return [...latest.values()].flatMap((invite) => {
    const state = inviteState(invite, now);
    const target = family.members.find((m) => m.memberId === invite.targetMemberId);
    const waiting = invite.type === 'join' ? target?.status === 'pending' : target?.accountLink === 'pending';
    if (state === 'closed' || !waiting) return [];
    return [
      {
        inviteId: invite.inviteId,
        memberId: invite.targetMemberId,
        invitedName: invite.invitedName,
        type: invite.type,
        status: state === 'open' ? ('valid' as const) : ('expired' as const),
        createdAt: invite.createdAt,
        expiresAt: invite.expiresAt,
      },
    ];
  });
};

export type AdminRecords = ReturnType<typeof createAdminRecords>;
