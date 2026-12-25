import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, foodEvent, makeHarness } from './helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

const marina = { userId: PEOPLE.marina.userId, familyId: FAMILY, memberId: MEMBERS.marina };

/** The events of an account carry no family in the envelope (`none`). */
const identityEvent = (h: Harness, name: string, data: Record<string, unknown>, time: string) =>
  h.container.project({ ...foodEvent('FoodCreated', 'x', `E-${name}-${time}`, name.startsWith('User') ? 'none' : FAMILY), type: `mfp.family.${name}.v1`, data, time });

const searchFoods = (h: Harness, who: (typeof PEOPLE)[keyof typeof PEOPLE]) => h.get(who, 'SearchFoods', { text: 'arroz' });

describe('[RF-BKO-ACAO-001] a blocked account in the food queries', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: refuses it, and only it, until it is unblocked', async () => {
    const h = await makeHarness();
    expect(await identityEvent(h, 'UserBlocked', marina, '2026-12-08T10:00:00.000Z')).toBe('applied');
    expect(await searchFoods(h, PEOPLE.marina)).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    expect((await searchFoods(h, PEOPLE.guilherme)).status).toBe(200);
    await identityEvent(h, 'UserUnblocked', marina, '2026-12-08T11:00:00.000Z');
    expect((await searchFoods(h, PEOPLE.marina)).status).toBe(200);
  });

  it('[RF-BKO-ACAO-001] the link of the account delivered again does not lift a later block', async () => {
    const h = await makeHarness();
    const linked = { userId: PEOPLE.lia.userId, memberId: MEMBERS.lia };
    await identityEvent(h, 'AccountLinkedToMember', linked, '2026-12-08T09:00:00.000Z');
    await identityEvent(h, 'UserBlocked', { ...linked, familyId: FAMILY }, '2026-12-08T10:00:00.000Z');
    await identityEvent(h, 'AccountLinkedToMember', linked, '2026-12-08T09:00:00.000Z');
    expect((await searchFoods(h, PEOPLE.lia)).status).toBe(403);
  });

  it('[RF-BKO-ACAO-001] a late block does not win over the unblock, nor is it lost behind another change of the member', async () => {
    const h = await makeHarness();
    await identityEvent(h, 'UserUnblocked', marina, '2026-12-08T11:00:00.000Z');
    expect(await identityEvent(h, 'UserBlocked', marina, '2026-12-08T10:00:00.000Z')).toBe('ignored');
    await identityEvent(h, 'MemberRoleChanged', { memberId: MEMBERS.marina, role: 'admin' }, '2026-12-08T13:00:00.000Z');
    await identityEvent(h, 'UserBlocked', marina, '2026-12-08T12:00:00.000Z');
    expect((await searchFoods(h, PEOPLE.marina)).status).toBe(403);
  });

  it('[RF-BKO-ACAO-001] the block is of the account: a profile that changes hands is not blocked', async () => {
    const h = await makeHarness();
    await identityEvent(h, 'UserBlocked', { userId: PEOPLE.lia.userId, familyId: FAMILY, memberId: MEMBERS.lia }, '2026-12-08T10:00:00.000Z');
    await identityEvent(h, 'AccountUnlinkedFromMember', { memberId: MEMBERS.lia }, '2026-12-08T11:00:00.000Z');
    await identityEvent(h, 'AccountLinkedToMember', { memberId: MEMBERS.lia, userId: 'U-NEW' }, '2026-12-08T12:00:00.000Z');
    expect((await searchFoods(h, { ...PEOPLE.lia, userId: 'U-NEW' as never })).status).toBe(200);
  });

  it('[RF-BKO-ACAO-001] an account in no family changes nothing here', async () => {
    const h = await makeHarness();
    expect(await identityEvent(h, 'UserBlocked', { userId: 'U-ALONE' }, '2026-12-08T10:00:00.000Z')).toBe('ignored');
  });
});

describe('[RF-BKO-ACAO-002] a blocked family in the food queries', () => {
  it('[RF-BKO-ACAO-002] C01 Bloquear a família, C02 Desbloquear a família: everyone, except who is blocked individually', async () => {
    const h = await makeHarness();
    await identityEvent(h, 'UserBlocked', marina, '2026-12-08T09:00:00.000Z');
    await identityEvent(h, 'FamilyBlocked', { familyId: FAMILY }, '2026-12-08T10:00:00.000Z');
    expect(await searchFoods(h, PEOPLE.guilherme)).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    await identityEvent(h, 'FamilyUnblocked', { familyId: FAMILY }, '2026-12-08T11:00:00.000Z');
    expect((await searchFoods(h, PEOPLE.guilherme)).status).toBe(200);
    expect((await searchFoods(h, PEOPLE.marina)).status).toBe(403);
  });
});
