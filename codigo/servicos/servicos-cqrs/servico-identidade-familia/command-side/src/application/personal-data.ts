import type { Snapshot } from '../ports/identity-repository.ts';

/** What this service keeps about the person, for the copy they asked for (RF-BKO-ACAO-007): nothing about the other members. */
export const personalData = (userId: string, { family, users }: Snapshot, accesses: ReadonlyArray<{ readonly lastUsedAt: string }>) => {
  const account = users.get(userId);
  if (!account) return null;
  const { version: _version, block, sessionsEndedAt: _ended, dataExports: _exports, ...own } = account;
  const member = family?.members.find(({ memberId }) => memberId === account.memberId);
  return {
    account: { ...own, ...(block ? { blockedSince: block.since } : {}) },
    family: family && member ? { familyId: family.familyId, name: family.name, member } : null,
    accesses: accesses.map(({ lastUsedAt }) => ({ lastUsedAt })),
  };
};
