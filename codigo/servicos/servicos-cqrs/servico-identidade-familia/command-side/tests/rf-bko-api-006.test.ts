import { describe, expect, it } from 'vitest';
import { REASON, makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const of = (memberId: string) => ({ familyId: ids.familyId, memberId });
  return { h, ids, of, admin: makeAdmin(h) };
};

describe('[RF-BKO-API-006] the family actions through the API', () => {
  it('[RF-BKO-API-006] C01 Bloquear pela API: a call with the reason has the effect of the button', async () => {
    const { h, admin } = await setup();
    const { userId } = PEOPLE.marina;
    expect((await admin.act('AdminBlockUser', { userId })).done.status).toBe(200);
    expect(h.repo.users.get(userId)).toMatchObject({ block: { by: 'Bia', reasonCategory: REASON.category } });
    expect(admin.signedOut).toEqual([userId]);
  });

  it('[RF-BKO-API-006] C02 Irreversível pela API: answers 401 reauth_required until a recent passkey', async () => {
    const { h, ids, of, admin } = await setup();
    const signedInAt = h.clock.now();
    h.clock.current = new Date(signedInAt.getTime() + 60 * 60 * 1000);
    const { preview, confirmation, done } = await admin.act('AdminRemoveMember', of(ids.marinaId), { signedInAt });
    expect(preview.body.result).toMatchObject({ recentPasskeyRequired: true });
    expect(done).toMatchObject({ status: 401, body: { code: 'reauth_required' } });
    expect(h.member(ids.familyId, ids.marinaId)).toBeDefined();
    expect((await admin.send('AdminRemoveMember', confirmation)).status).toBe(200);
    expect(h.member(ids.familyId, ids.marinaId)).toBeUndefined();
  });
});
