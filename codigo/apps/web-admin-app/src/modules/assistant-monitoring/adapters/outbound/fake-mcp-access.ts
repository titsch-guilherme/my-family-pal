import type { McpAccess, McpMemberRecord } from '../../domain/mcp-access.ts';

// `sessionStorage['mfp.fake.mcp-access']`: `not-granted` or `just-granted` for Guilherme, and `nobody` for the list.
const KEY = 'mfp.fake.mcp-access';

/** Members and changes of the approved prototypes: synthetic data. */
const people = (): readonly McpMemberRecord[] => {
  const state = sessionStorage.getItem(KEY);
  const now = new Date();
  const family = { familyId: 'fam_7Q2K', familyName: 'Família de Guilherme' };
  const off = { granted: null, lastUsedAt: null, connectedClients: 0, history: [] };
  const granted = { by: 'Rafa', at: new Date(2026, 11, 5, 10, 55) };
  const isGranted = state === null || state === 'just-granted';
  const used = state === null;
  return [
    {
      ...family,
      memberId: 'mbr_usr_GU1L',
      userId: 'usr_GU1L',
      name: 'Guilherme',
      granted: isGranted ? granted : null,
      lastUsedAt: used ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 40) : null,
      connectedClients: used ? 1 : 0,
      history: [
        ...(isGranted ? [{ at: granted.at, change: 'granted', cause: 'operator', by: 'Rafa', reason: 'Teste com a equipe', channel: 'web' } as const] : []),
        { at: new Date(2026, 11, 4, 18, 20), change: 'revoked', cause: 'user-blocked', by: null, reason: null, channel: null },
        { at: new Date(2026, 11, 3, 9, 10), change: 'granted', cause: 'operator', by: 'Rafa', reason: 'Pedido do membro (caso 4790)', channel: 'mcp' },
      ],
    },
    { ...off, ...family, memberId: 'mbr_usr_M4R1', userId: 'usr_M4R1', name: 'Marina' },
    {
      ...off,
      familyId: 'fam_AND1',
      familyName: 'Família Andrade',
      memberId: 'mbr_pau',
      userId: 'usr_PAU1',
      name: 'Paula',
      granted: state === 'nobody' ? null : { by: 'Rafa', at: new Date(2026, 11, 6, 9, 0) },
    },
  ];
};

export function createFakeMcpAccess(): McpAccess {
  return {
    granted: async () => ({ members: people().filter(({ granted }) => granted), nextCursor: null }),
    member: async (ref) => people().find((each) => ('userId' in ref ? each.userId === ref.userId : each.memberId === ref.memberId)) ?? null,
    prepare: async () => ({ confirmationId: crypto.randomUUID(), expiresAt: new Date(Date.now() + 5 * 60_000), signInNeeded: false }),
    execute: async ({ type }) => sessionStorage.setItem(KEY, type === 'grant' ? 'just-granted' : 'not-granted'),
  };
}
