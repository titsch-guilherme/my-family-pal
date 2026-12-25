import { describe, expect, it } from 'vitest';
import { event, FAMILY, setup } from './helpers.ts';

type Setup = Awaited<ReturnType<typeof setup>>;

const jessica = { userId: 'U-jessica', familyId: FAMILY, memberId: 'jessica' };

/** The events of an account carry no family in the envelope (`none`). */
const identityEvent = (t: Setup, name: string, data: Record<string, unknown>, time: string) =>
  t.container.project(event(`mfp.family.${name}.v1`, data, { familyid: name.startsWith('User') ? 'none' : FAMILY, time }));

const refused = { status: 403, body: { code: 'account-blocked' } };

describe('[RF-BKO-ACAO-001] a blocked account in the task queries', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: refuses it, and only it, until it is unblocked', async () => {
    const t = await setup();
    expect(await identityEvent(t, 'UserBlocked', jessica, '2026-12-08T10:00:00.000Z')).toBe('applied');
    expect(await t.board('jessica')).toMatchObject(refused);
    expect((await t.board('guilherme')).status).toBe(200);
    await identityEvent(t, 'UserUnblocked', jessica, '2026-12-08T11:00:00.000Z');
    expect((await t.board('jessica')).status).toBe(200);
  });

  it('[RF-BKO-ACAO-001] the link of the account delivered again does not lift a later block', async () => {
    const t = await setup();
    const linked = { userId: 'U-jessica', memberId: 'jessica' };
    await identityEvent(t, 'AccountLinkedToMember', linked, '2026-12-08T09:00:00.000Z');
    await identityEvent(t, 'UserBlocked', { ...linked, familyId: FAMILY }, '2026-12-08T10:00:00.000Z');
    await identityEvent(t, 'AccountLinkedToMember', linked, '2026-12-08T09:00:00.000Z');
    expect(await t.board('jessica')).toMatchObject(refused);
  });

  it('[RF-BKO-ACAO-001] a late block does not win over the unblock, nor is it lost behind another change of the member', async () => {
    const t = await setup();
    await identityEvent(t, 'UserUnblocked', jessica, '2026-12-08T11:00:00.000Z');
    expect(await identityEvent(t, 'UserBlocked', jessica, '2026-12-08T10:00:00.000Z')).toBe('ignored');
    await identityEvent(t, 'MemberRoleChanged', { memberId: 'jessica', role: 'admin' }, '2026-12-08T13:00:00.000Z');
    await identityEvent(t, 'UserBlocked', jessica, '2026-12-08T12:00:00.000Z');
    expect(await t.board('jessica')).toMatchObject(refused);
  });
});

describe('[RF-BKO-ACAO-002] a blocked family in the task queries', () => {
  it('[RF-BKO-ACAO-002] C01 Bloquear a família, C02 Desbloquear a família: everyone, except who is blocked individually', async () => {
    const t = await setup();
    await identityEvent(t, 'UserBlocked', jessica, '2026-12-08T09:00:00.000Z');
    await identityEvent(t, 'FamilyBlocked', { familyId: FAMILY }, '2026-12-08T10:00:00.000Z');
    expect(await t.board('guilherme')).toMatchObject(refused);
    await identityEvent(t, 'FamilyUnblocked', { familyId: FAMILY }, '2026-12-08T11:00:00.000Z');
    expect((await t.board('guilherme')).status).toBe(200);
    expect(await t.board('jessica')).toMatchObject(refused);
  });
});
