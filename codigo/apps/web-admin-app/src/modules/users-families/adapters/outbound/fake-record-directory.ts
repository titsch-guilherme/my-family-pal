// Fake adapter (local dev and audit captures): the family of the approved prototypes. Synthetic data.
import type { RecordDirectory } from '../../domain/records.ts';
import { familyOf, userOf, type FamilyDto, type UserDto } from './http-record-directory.ts';

export const today = (hour: number, minute: number): string => {
  const at = new Date();
  at.setHours(hour, minute, 0, 0);
  return at.toISOString();
};
/** `sessionStorage['mfp.fake.users-families']='no-active-admin'` blocks the only administrator of the family. */
const adminBlocked = (): boolean => sessionStorage.getItem('mfp.fake.users-families') === 'no-active-admin';
const FAMILY = { familyId: 'fam_7Q2K', name: 'Família de Guilherme' };

const people = (): readonly UserDto[] => {
  const account = { loginProviders: ['google'], status: 'active', block: null, locale: 'pt-BR', unitSystem: 'metric' } as const;
  return [
    {
      ...account,
      userId: 'usr_GU1L',
      name: 'Guilherme',
      email: 'guilherme@exemplo.com',
      createdAt: '2026-12-02T18:00:00-03:00',
      lastAccessAt: today(8, 12),
      family: { ...FAMILY, role: 'admin', joinedAt: '2026-12-02T18:00:00-03:00' },
      sessions: [{ device: 'android', lastUsedAt: today(8, 12) }],
    },
    {
      ...account,
      userId: 'usr_M4R1',
      name: 'Marina',
      email: 'marina@exemplo.com',
      createdAt: '2026-12-03T18:02:00-03:00',
      lastAccessAt: today(9, 58),
      family: { ...FAMILY, role: 'member', joinedAt: '2026-12-03T18:02:00-03:00' },
      sessions: [
        { device: 'android', lastUsedAt: today(9, 58) },
        { device: 'web', lastUsedAt: '2026-12-12T21:05:00-03:00' },
      ],
    },
  ];
};

/** A dependent with an account of their own, for the access to the MCP; the family of the prototype shows Lia without one. */
const dependent = (): UserDto => ({
  ...people()[1]!,
  userId: 'usr_L1A0',
  name: 'Lia',
  email: 'lia@exemplo.com',
  createdAt: '2026-12-04T18:00:00-03:00',
  family: { ...FAMILY, role: 'dependent', joinedAt: '2026-12-02T18:00:00-03:00' },
});

const family = (): FamilyDto => {
  const invited = { role: 'member', status: 'pending', accountStatus: null, userId: null, guardians: [] } as const;
  return {
    ...FAMILY,
    createdAt: '2026-12-02T18:00:00-03:00',
    status: 'active',
    block: null,
    hasActiveAdmin: !adminBlocked(),
    members: [
      ...people().map(({ userId, name, email, family: of, lastAccessAt }) => ({
        memberId: `mbr_${userId}`,
        displayName: name,
        role: of?.role ?? 'member',
        status: 'active' as const,
        accountStatus: of?.role === 'admin' && adminBlocked() ? ('blocked' as const) : ('active' as const),
        userId,
        email,
        guardians: [],
        lastAccessAt,
      })),
      { ...invited, memberId: 'mbr_ped', displayName: 'Pedro' },
      { ...invited, memberId: 'mbr_ana', displayName: 'Ana' },
      { memberId: 'mbr_lia', displayName: 'Lia', role: 'dependent', status: 'active', accountStatus: null, userId: null, guardians: ['mbr_usr_GU1L', 'mbr_usr_M4R1'] },
    ],
    invites: [
      { memberId: 'mbr_ped', invitedName: 'Pedro', status: 'valid', createdAt: '2026-12-12T19:10:00-03:00', expiresAt: '2026-12-19T19:10:00-03:00' },
      { memberId: 'mbr_ana', invitedName: 'Ana', status: 'expired', createdAt: '2026-11-28T12:00:00-03:00', expiresAt: '2026-12-05T12:00:00-03:00' },
    ],
  };
};

export function createFakeRecordDirectory(): RecordDirectory {
  return {
    async user(id) {
      const found = [...people(), dependent()].find((p) => p.userId === id);
      return found ? userOf(found) : null;
    },
    async family(id) {
      return id === FAMILY.familyId ? familyOf(family()) : null;
    },
  };
}
