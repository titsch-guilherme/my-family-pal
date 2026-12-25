import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, THEO, cloudEvent, makeHarness } from './helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

const marina = { userId: PEOPLE.marina.userId, familyId: FAMILY, memberId: 'marina' };

/** The events of an account carry no family in the envelope (`none`). */
const identityEvent = (h: Harness, name: string, data: Record<string, unknown>, time: string) =>
  h.container.project(cloudEvent(`mfp.family.${name}.v1`, data, name.startsWith('User') ? 'none' : FAMILY, time));

const listWorkouts = (h: Harness, who: { readonly userId: string }) => h.get(who, 'ListWorkouts', { memberId: THEO });

describe('[RF-BKO-ACAO-001] a blocked account in the health queries', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: refuses it, and only it, until it is unblocked', async () => {
    const h = await makeHarness();
    expect(await identityEvent(h, 'UserBlocked', marina, '2026-12-08T10:00:00.000Z')).toBe('applied');
    expect(await h.refused(PEOPLE.marina, 'ListWorkouts', { memberId: 'marina' })).toBe('account-blocked');
    expect((await listWorkouts(h, PEOPLE.guilherme)).status).toBe(200);
    await identityEvent(h, 'UserUnblocked', marina, '2026-12-08T11:00:00.000Z');
    expect((await listWorkouts(h, PEOPLE.marina)).status).toBe(200);
  });

  it('[RF-BKO-ACAO-001] the link of the account delivered again does not lift a later block', async () => {
    const h = await makeHarness();
    const linked = { userId: PEOPLE.marina.userId, memberId: 'marina' };
    await identityEvent(h, 'AccountLinkedToMember', linked, '2026-12-08T09:00:00.000Z');
    await identityEvent(h, 'UserBlocked', { ...linked, familyId: FAMILY }, '2026-12-08T10:00:00.000Z');
    await identityEvent(h, 'AccountLinkedToMember', linked, '2026-12-08T09:00:00.000Z');
    expect(await h.refused(PEOPLE.marina, 'ListWorkouts', { memberId: 'marina' })).toBe('account-blocked');
  });

  it('[RF-BKO-ACAO-001] a late block does not win over the unblock, nor is it lost behind another change of the member', async () => {
    const h = await makeHarness();
    await identityEvent(h, 'UserUnblocked', marina, '2026-12-08T11:00:00.000Z');
    expect(await identityEvent(h, 'UserBlocked', marina, '2026-12-08T10:00:00.000Z')).toBe('ignored');
    await identityEvent(h, 'MemberRoleChanged', { memberId: 'marina', role: 'admin' }, '2026-12-08T13:00:00.000Z');
    await identityEvent(h, 'UserBlocked', marina, '2026-12-08T12:00:00.000Z');
    expect(await h.refused(PEOPLE.marina, 'ListWorkouts', { memberId: 'marina' })).toBe('account-blocked');
  });
});

describe('[RF-BKO-ACAO-002] a blocked family in the health queries', () => {
  it('[RF-BKO-ACAO-002] C01 Bloquear a família, C02 Desbloquear a família: everyone, except who is blocked individually', async () => {
    const h = await makeHarness();
    await identityEvent(h, 'UserBlocked', marina, '2026-12-08T09:00:00.000Z');
    await identityEvent(h, 'FamilyBlocked', { familyId: FAMILY }, '2026-12-08T10:00:00.000Z');
    expect(await h.refused(PEOPLE.guilherme, 'ListWorkouts', { memberId: THEO })).toBe('account-blocked');
    await identityEvent(h, 'FamilyUnblocked', { familyId: FAMILY }, '2026-12-08T11:00:00.000Z');
    expect((await listWorkouts(h, PEOPLE.guilherme)).status).toBe(200);
    expect(await h.refused(PEOPLE.marina, 'ListWorkouts', { memberId: 'marina' })).toBe('account-blocked');
  });
});
