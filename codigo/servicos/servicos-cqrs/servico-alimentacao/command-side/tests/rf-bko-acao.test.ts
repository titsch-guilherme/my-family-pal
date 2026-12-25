import { describe, expect, it } from 'vitest';
import { ARROZ, dayEntries, logBody } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, exampleDirectory, makeHarness } from './helpers.ts';

const rice = [{ kind: 'food', foodId: ARROZ }];
const access = { blocked: true, updatedAt: '2026-12-08T10:00:00.000Z' };

describe('[RF-BKO-ACAO-001] [RF-BKO-ACAO-002] who is blocked in the food commands', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: nothing is recorded for a blocked account, and the others go on', async () => {
    const h = await makeHarness();
    const directory = exampleDirectory();
    h.directory.families.set(FAMILY, { ...directory, members: directory.members.map((m) => (m.memberId === MEMBERS.marina ? { ...m, access } : m)) });
    expect(await h.send(PEOPLE.marina, 'LogFood', logBody(rice))).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    // Her own data stays, and the rest of the family reaches it as before.
    await h.ok(PEOPLE.guilherme, 'LogFood', logBody(rice));
    expect(dayEntries(h, MEMBERS.marina)).toHaveLength(1);
  });

  it('[RF-BKO-ACAO-002] C01 Bloquear a família: every account of it is refused', async () => {
    const h = await makeHarness();
    h.directory.families.set(FAMILY, { ...exampleDirectory(), access });
    for (const who of [PEOPLE.guilherme, PEOPLE.marina, PEOPLE.lia]) {
      expect(await h.send(who, 'LogFood', logBody(rice))).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    }
  });
});
