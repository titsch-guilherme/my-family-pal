import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

type Pending = { items: Array<{ inviteId: string; targetMemberId: string; state: string }> };
const DAYS_8 = 8 * 24 * 60 * 60 * 1000;

const setup = async () => {
  const h = await makeHarness();
  const { familyId, liaId } = await h.commands.familyWithMembers();
  const create = (memberId: string) =>
    h.commands.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId });
  /** Eight days later, with the sweep that marks overdue invites as expired. */
  const expire = async (expired: number) => {
    h.commands.clock.current = new Date(h.commands.clock.current.getTime() + DAYS_8);
    expect(await h.commands.container.expireOverdueInvites()).toMatchObject({ expired, failed: 0 });
  };
  const pending = async () => {
    await h.sync();
    const page = await h.read<Pending>(PEOPLE.guilherme, 'ListPendingInvites', { familyId });
    return page.items.map((i) => [i.targetMemberId, i.inviteId, i.state]);
  };
  return { h, familyId, liaId, create, expire, pending };
};

describe('RF-IDF-CONVITE-014 Convite de vínculo depois da varredura de vencidos', () => {
  it('[RF-IDF-CONVITE-014] C01 a lista mostra só o convite novo do dependente (RN-IDF-CONVITE-009)', async () => {
    const { liaId, create, expire, pending } = await setup();
    await create(liaId);
    await expire(1);
    const renewed = await create(liaId);
    expect(await pending()).toEqual([[liaId, renewed.inviteId, 'open']]);

    // A second round of the same: two expired invites behind, still only the new one.
    await expire(1);
    const again = await create(liaId);
    expect(await pending()).toEqual([[liaId, again.inviteId, 'open']]);
  });

  it('[RF-IDF-CONVITE-014] C01 o convite novo não esconde nem troca o de outro pendente', async () => {
    const { h, familyId, liaId, create, expire, pending } = await setup();
    const pedro = await h.commands.ok<{ inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await create(liaId);
    await expire(2);
    const renewed = await create(liaId);
    // Pedro only has an expired invite: he stays in the list as expired (RN-IDF-CONVITE-012).
    expect(await pending()).toEqual([
      [pedro.memberId, pedro.inviteId, 'expired'],
      [liaId, renewed.inviteId, 'open'],
    ]);
  });
});
