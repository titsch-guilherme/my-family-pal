import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const of = (memberId: string) => ({ familyId: ids.familyId, memberId });
  return { h, ids, of, admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-006] remove a member of the family', () => {
  it('[RF-BKO-ACAO-006] C01 Remover adulto: leaves the family as in the app, and the account goes on', async () => {
    const { h, ids, of, admin } = await setup();
    const { preview, done } = await admin.act('AdminRemoveMember', of(ids.marinaId));
    expect(preview.body.result).toMatchObject({ target: { type: 'member', id: ids.marinaId }, recentPasskeyRequired: false });
    expect(preview.body.result.effect).toContain('A conta continua existindo');
    expect(done.status).toBe(200);
    expect(h.member(ids.familyId, ids.marinaId)).toBeUndefined();
    const account = h.repo.users.get(PEOPLE.marina.userId);
    expect(account).toMatchObject({ removedFromFamilyName: 'Família de Guilherme' });
    expect(account?.familyId).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberRemoved.v1', actortype: 'admin', data: { memberId: ids.marinaId, kind: 'adult' } });
    expect(admin.trail.records.at(-1)).toMatchObject({ operation: 'AdminRemoveMember', target: { type: 'member', id: ids.marinaId, label: 'Marina' }, result: 'done' });
    await h.ok(PEOPLE.marina, 'CreateFamily', { name: 'Outra' });
  });

  it('[RF-BKO-ACAO-006] C02 Remover dependente: the preview says that the data is deleted', async () => {
    const { h, ids, of, admin } = await setup();
    const { preview, done } = await admin.act('AdminRemoveMember', of(ids.liaId));
    expect(preview.body.result.effect).toBe('Lia sai da família e os dados do perfil são excluídos. Esta ação não pode ser desfeita.');
    expect(done.status).toBe(200);
    expect(h.member(ids.familyId, ids.liaId)).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ data: { memberId: ids.liaId, kind: 'dependent' } });
    // The trail lasts 2 years: of a dependent it keeps only the id.
    expect(admin.trail.records.at(-1)?.target).toEqual({ type: 'member', id: ids.liaId });
  });

  it('[RF-BKO-ACAO-006] C03 Último administrador: is only removed after another adult is promoted', async () => {
    const { h, ids, of, admin } = await setup();
    const refused = { status: 409, body: { code: 'last-admin' } };
    expect((await admin.act('AdminRemoveMember', of(ids.guilhermeId))).done).toMatchObject(refused);
    await admin.act('AdminPromoteMember', { ...of(ids.marinaId), role: 'admin' });
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    expect((await admin.act('AdminRemoveMember', of(ids.guilhermeId))).done).toMatchObject(refused);
    await admin.act('AdminUnblockUser', { userId: PEOPLE.marina.userId });
    expect((await admin.act('AdminRemoveMember', of(ids.guilhermeId))).done.status).toBe(200);
    expect(h.member(ids.familyId, ids.guilhermeId)).toBeUndefined();
  });
});
