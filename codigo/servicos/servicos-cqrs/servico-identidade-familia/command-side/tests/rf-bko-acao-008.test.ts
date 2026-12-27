import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const privacyRequest = { number: 'LGPD-77', receivedAt: '2026-12-20', dueAt: '2027-01-04' };
const of = ({ userId }: { userId: string }) => ({ userId, privacyRequest });
const rafa = { as: 'rafa' };

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  return { h, ids, admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-008] delete an account at the request of its holder', () => {
  it('[RF-BKO-ACAO-008] C01 Excluir conta: the same effects as in the app, with the request in the trail', async () => {
    const { h, ids, admin } = await setup();
    const { done } = await admin.act('AdminDeleteUserAccount', of(PEOPLE.marina), rafa);
    expect(done.status).toBe(200);
    expect(h.repo.users.has(PEOPLE.marina.userId)).toBe(false);
    expect(h.member(ids.familyId, ids.marinaId)).toBeUndefined();
    expect(h.eventTypes().slice(-2)).toEqual(['MemberLeft', 'UserAccountDeleted']);
    expect(admin.trail.records.at(-1)).toMatchObject({
      operation: 'AdminDeleteUserAccount',
      operatorId: 'rafa',
      target: { type: 'user', id: PEOPLE.marina.userId },
      result: 'done',
      changes: [
        { field: 'account', before: 'active', after: 'deleted' },
        { field: 'privacyRequest.number', after: 'LGPD-77' },
        { field: 'privacyRequest.receivedAt', after: '2026-12-20' },
        { field: 'privacyRequest.dueAt', after: '2027-01-04' },
      ],
    });
    expect(admin.logs.join('')).not.toMatch(/LGPD-77|Marina/);
  });

  it('[RF-BKO-ACAO-008] C01 a blocked account can be deleted too', async () => {
    const { h, admin } = await setup();
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    expect((await admin.act('AdminDeleteUserAccount', of(PEOPLE.marina), rafa)).done.status).toBe(200);
    expect(h.repo.users.has(PEOPLE.marina.userId)).toBe(false);
  });

  it('[RF-BKO-ACAO-008] C02 Único administrador com outros adultos: another adult is promoted first', async () => {
    const { h, ids, admin } = await setup();
    expect((await admin.act('AdminDeleteUserAccount', of(PEOPLE.guilherme), rafa)).done).toMatchObject({ status: 409, body: { code: 'last-admin' } });
    expect(h.repo.users.has(PEOPLE.guilherme.userId)).toBe(true);
    await admin.act('AdminPromoteMember', { familyId: ids.familyId, memberId: ids.marinaId, role: 'admin' });
    expect((await admin.act('AdminDeleteUserAccount', of(PEOPLE.guilherme), rafa)).done.status).toBe(200);
    expect(h.member(ids.familyId, ids.marinaId)).toMatchObject({ role: 'admin' });
  });

  it('[RF-BKO-ACAO-008] C03 Sem desfazer: the preview says so, and says when the family goes too', async () => {
    const { h, ids, admin } = await setup();
    const marina = await admin.act('AdminDeleteUserAccount', of(PEOPLE.marina), rafa);
    expect(marina.preview.body.result.effect).toBe('A conta de Marina Souza e os dados pessoais são excluídos. Esta ação não pode ser desfeita.');
    const { preview, done } = await admin.act('AdminDeleteUserAccount', of(PEOPLE.guilherme), rafa);
    expect(preview.body.result.effect).toContain('a família Família de Guilherme, que fica sem adultos');
    expect(done.status).toBe(200);
    expect(h.family(ids.familyId)).toBeUndefined();
    expect(h.eventTypes().slice(-3)).toEqual(['MemberLeft', 'FamilyDeleted', 'UserAccountDeleted']);
    expect(admin.trail.records.at(-1)?.changes).toEqual(expect.arrayContaining([{ field: 'family', before: 'active', after: 'deleted' }, { field: 'familyId', before: null, after: ids.familyId }]));
  });

  it('[RF-BKO-ACAO-008] only the platform admin does it, with a recent passkey and the number of the request', async () => {
    const { h, admin } = await setup();
    expect((await admin.act('AdminDeleteUserAccount', of(PEOPLE.marina))).done).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    const signedInAt = h.clock.now();
    h.clock.current = new Date(signedInAt.getTime() + 60 * 60 * 1000);
    expect((await admin.act('AdminDeleteUserAccount', of(PEOPLE.marina), { ...rafa, signedInAt })).done).toMatchObject({ status: 401, body: { code: 'reauth_required' } });
    expect((await admin.act('AdminDeleteUserAccount', { userId: PEOPLE.marina.userId }, rafa)).done.status).toBe(400);
    expect(h.repo.users.has(PEOPLE.marina.userId)).toBe(true);
  });
});
