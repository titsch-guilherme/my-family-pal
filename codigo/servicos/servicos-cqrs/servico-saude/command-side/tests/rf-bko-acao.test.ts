import { describe, expect, it } from 'vitest';
import { DIRECTORY, FAMILY, PEOPLE, makeHarness } from './helpers.ts';

const access = { blocked: true, updatedAt: '2026-12-08T10:00:00.000Z' };
const weight = { memberId: 'marina', measureId: 'body-weight', value: 60 };

describe('[RF-BKO-ACAO-001] [RF-BKO-ACAO-002] who is blocked in the health commands', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: a blocked account records nothing, and the others go on', async () => {
    const h = await makeHarness();
    h.directory.families.set(FAMILY, { ...DIRECTORY, members: DIRECTORY.members.map((m) => (m.memberId === 'marina' ? { ...m, access } : m)) });
    expect(await h.refused(PEOPLE.marina, 'RecordProgress', weight, 403)).toBe('account-blocked');
    expect(h.repo.docs.size).toBe(0);
    await h.ok(PEOPLE.guilherme, 'RecordProgress', weight);
  });

  it('[RF-BKO-ACAO-002] C01 Bloquear a família: every account of it is refused', async () => {
    const h = await makeHarness();
    h.directory.families.set(FAMILY, { ...DIRECTORY, access });
    for (const who of [PEOPLE.guilherme, PEOPLE.marina, PEOPLE.lia]) expect(await h.refused(who, 'RecordProgress', weight, 403)).toBe('account-blocked');
  });
});
