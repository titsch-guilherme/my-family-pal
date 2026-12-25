import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const role = (memberId: string, value: string) => ({ familyId: ids.familyId, memberId, role: value });
  return { h, ids, role, admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-005] promote an adult to admin of the family', () => {
  it('[RF-BKO-ACAO-005] C01 Promover: frees a family whose only admin is blocked', async () => {
    const { h, ids, role, admin } = await setup();
    await admin.act('AdminBlockUser', { userId: PEOPLE.guilherme.userId });
    const { preview, done } = await admin.act('AdminPromoteMember', role(ids.marinaId, 'admin'));
    expect(preview.body.result).toMatchObject({ target: { type: 'member', id: ids.marinaId, label: h.member(ids.familyId, ids.marinaId)?.displayName } });
    expect(done.status).toBe(200);
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberRoleChanged.v1', actortype: 'admin', data: { memberId: ids.marinaId, role: 'admin' } });
    expect(admin.trail.records.at(-1)).toMatchObject({ target: { type: 'member', id: ids.marinaId }, familyId: ids.familyId, changes: [{ field: 'role', before: 'member', after: 'admin' }] });
    await h.ok(PEOPLE.marina, 'RenameFamily', { familyId: ids.familyId, name: 'Casa' });
  });

  it('[RF-BKO-ACAO-005] C02 Dependente não pode ser promovido', async () => {
    const { h, ids, role, admin } = await setup();
    expect((await admin.act('AdminPromoteMember', role(ids.liaId, 'admin'))).done).toMatchObject({ status: 422, body: { code: 'invalid-role-target' } });
    expect(h.eventTypes()).not.toContain('MemberRoleChanged');
  });

  it('[RF-BKO-ACAO-005] C03 Desfazer: goes back to member', async () => {
    const { h, ids, role, admin } = await setup();
    await admin.act('AdminPromoteMember', role(ids.marinaId, 'admin'));
    expect((await admin.act('AdminDemoteMember', role(ids.marinaId, 'member'))).done.status).toBe(200);
    expect(h.member(ids.familyId, ids.marinaId)).toMatchObject({ role: 'member' });
  });

  it('[RF-BKO-ACAO-005] never leaves the family without an admin who can sign in', async () => {
    const { ids, role, admin } = await setup();
    const refused = { status: 409, body: { code: 'last-admin' } };
    expect((await admin.act('AdminDemoteMember', role(ids.guilhermeId, 'member'))).done).toMatchObject(refused);
    await admin.act('AdminPromoteMember', role(ids.marinaId, 'admin'));
    await admin.act('AdminBlockUser', { userId: PEOPLE.guilherme.userId });
    expect((await admin.act('AdminDemoteMember', role(ids.marinaId, 'member'))).done).toMatchObject(refused);
  });

  it('[RF-BKO-ACAO-005] refuses who already has the role and who is not in the family', async () => {
    const { role, ids, admin } = await setup();
    expect((await admin.act('AdminPromoteMember', role(ids.guilhermeId, 'admin'))).done).toMatchObject({ status: 409, body: { code: 'role-unchanged' } });
    expect((await admin.act('AdminPromoteMember', role('M-NONE', 'admin'))).done).toMatchObject({ status: 404, body: { code: 'member-not-found' } });
  });
});
