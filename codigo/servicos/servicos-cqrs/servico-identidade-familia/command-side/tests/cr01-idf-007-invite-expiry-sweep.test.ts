import { describe, expect, it } from 'vitest';
import { PEOPLE, days, makeHarness } from './helpers.ts';

describe('cr01 IDF-007 a varredura expira os convites vencidos (RF-IDF-CONVITE-005, RN-IDF-CONVITE-012)', () => {
  it('[RF-IDF-CONVITE-005] expires each overdue open invite once, sends InviteExpired and frees the pending link of a dependent', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    const join = await h.ok<{ inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    expect(h.member(familyId, liaId)?.accountLink).toBe('pending');

    expect(await h.container.expireOverdueInvites()).toEqual({ found: 0, expired: 0, failed: 0 });

    h.clock.current = new Date(h.clock.current.getTime() + days(7) + 1);
    expect(await h.container.expireOverdueInvites()).toEqual({ found: 2, expired: 2, failed: 0 });
    const statuses = h.family(familyId)?.invites.filter((i) => [link.inviteId, join.inviteId].includes(i.inviteId)).map((i) => i.status);
    expect(statuses).toEqual(['expired', 'expired']);
    expect(h.member(familyId, liaId)?.accountLink).toBe('none');
    expect(h.member(familyId, join.memberId)?.status).toBe('pending');
    expect(h.repo.outbox.filter((e) => e.type === 'mfp.family.InviteExpired.v1')).toHaveLength(2);
    expect(h.repo.outbox.at(-1)).toMatchObject({ actortype: 'system' });

    // Nothing left to do on the next run.
    expect(await h.container.expireOverdueInvites()).toEqual({ found: 0, expired: 0, failed: 0 });
  });

  it('a concurrent change of the family while expiring is retried on fresh state', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    h.clock.current = new Date(h.clock.current.getTime() + days(8));
    let raced = false;
    h.repo.beforeNextCommit = () => {
      if (raced) return;
      raced = true;
      const family = h.repo.families.get(familyId)!;
      h.repo.families.set(familyId, { ...family, name: 'Outro nome', version: family.version + 1 });
    };
    expect(await h.container.expireOverdueInvites()).toEqual({ found: 1, expired: 1, failed: 0 });
  });
});
