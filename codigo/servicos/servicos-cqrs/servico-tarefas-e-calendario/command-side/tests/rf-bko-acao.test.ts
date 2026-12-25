import { describe, expect, it } from 'vitest';
import { DIRECTORY, FAMILY, setup, type Person } from './helpers.ts';

const access = { blocked: true, updatedAt: '2026-12-08T10:00:00.000Z' };
const refused = { status: 403, body: { code: 'account-blocked' } };
const chore = { title: 'Regar as plantas', assignment: { kind: 'members', memberIds: ['guilherme'] } };

describe('[RF-BKO-ACAO-001] [RF-BKO-ACAO-002] who is blocked in the task commands', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: a blocked account changes nothing, and the others go on', async () => {
    const t = await setup();
    t.members.families.set(FAMILY, { ...DIRECTORY, members: DIRECTORY.members.map((m) => (m.memberId === 'jessica' ? { ...m, access } : m)) });
    expect(await t.send('jessica', 'CreateChore', chore)).toMatchObject(refused);
    expect(t.repo.docs.size).toBe(0);
    expect((await t.send('guilherme', 'CreateChore', chore)).status).toBe(200);
  });

  it('[RF-BKO-ACAO-002] C01 Bloquear a família: every account of it is refused', async () => {
    const t = await setup();
    t.members.families.set(FAMILY, { ...DIRECTORY, access });
    for (const who of ['guilherme', 'jessica', 'theo'] as Person[]) expect(await t.send(who, 'CreateChore', chore)).toMatchObject(refused);
  });
});
