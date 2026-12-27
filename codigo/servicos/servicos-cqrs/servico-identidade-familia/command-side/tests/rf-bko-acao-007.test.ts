import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const privacyRequest = { number: 'LGPD-78', receivedAt: '2026-12-20', dueAt: '2027-01-04' };
const of = ({ userId }: { userId: string }) => ({ userId, privacyRequest });
const rafa = { as: 'rafa' };

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  return { h, ids, admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-007] export the data of an account at the request of its holder', () => {
  it('[RF-BKO-ACAO-007] C01 Gerar exportação: writes the part of this service and asks the others for theirs', async () => {
    const { h, ids, admin } = await setup();
    admin.accesses.set(PEOPLE.marina.userId, ['2026-12-20T10:00:00.000Z']);
    const { preview, done } = await admin.act('AdminExportUserData', of(PEOPLE.marina), rafa);
    expect(preview.body.result.effect).toBe('Gera um arquivo com os dados de Marina Souza em todos os serviços, disponível por 7 dias só para você.');
    expect(done).toMatchObject({ status: 200, body: { result: { status: 'preparing' } } });
    const { exportId } = done.body.result as { exportId: string };
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.UserDataExportRequested.v1', familyid: ids.familyId, data: { exportId, userId: PEOPLE.marina.userId } });
    expect(admin.exports.requests.get(exportId)).toEqual({ requestedBy: 'rafa', requestedAt: h.clock.now().toISOString() });
    const { family: part } = admin.exports.exports.get(exportId)!;
    expect(part).toMatchObject({
      account: { userId: PEOPLE.marina.userId, email: PEOPLE.marina.email },
      family: { familyId: ids.familyId, member: { memberId: ids.marinaId } },
      accesses: [{ lastUsedAt: '2026-12-20T10:00:00.000Z' }],
    });
    expect(JSON.stringify(part)).not.toContain(PEOPLE.guilherme.email);
    expect(admin.trail.records.at(-1)).toMatchObject({
      operation: 'AdminExportUserData',
      result: 'done',
      target: { type: 'user', id: PEOPLE.marina.userId },
      changes: [{ field: 'dataExport', after: exportId }, { field: 'privacyRequest.number', after: 'LGPD-78' }, { field: 'privacyRequest.receivedAt' }, { field: 'privacyRequest.dueAt' }],
    });
    expect(admin.logs.join('')).not.toMatch(/LGPD-78|Marina/);
  });

  it('[RF-BKO-ACAO-007] C01 the same confirmation again makes no other export, and the preview makes none', async () => {
    const { h, admin } = await setup();
    const { confirmation, done } = await admin.act('AdminExportUserData', of(PEOPLE.marina), { ...rafa, key: 'export-key-000001' });
    expect(await admin.send('AdminExportUserData', confirmation, { ...rafa, key: 'export-key-000001' })).toEqual(done);
    expect(admin.exports.exports.size).toBe(1);
    expect(h.eventTypes().filter((type) => type === 'UserDataExportRequested')).toHaveLength(1);
  });

  it('[RF-BKO-ACAO-007] C01 an account without a family has a copy too', async () => {
    const { h, admin } = await setup();
    expect((await admin.act('AdminExportUserData', of(PEOPLE.outsider), rafa)).done.status).toBe(200);
    expect(h.repo.outbox.at(-1)).toMatchObject({ familyid: 'none' });
  });

  it('[RF-BKO-ACAO-007] C02 Prazo do pedido: the account keeps the request while there is a file', async () => {
    const { h, admin } = await setup();
    await admin.act('AdminExportUserData', of(PEOPLE.marina), rafa);
    expect(h.repo.users.get(PEOPLE.marina.userId)?.dataExports).toMatchObject([{ number: 'LGPD-78', receivedAt: '2026-12-20', dueAt: '2027-01-04' }]);
    h.clock.current = new Date(h.clock.now().getTime() + 8 * 24 * 60 * 60 * 1000);
    await admin.act('AdminExportUserData', { ...of(PEOPLE.marina), privacyRequest: { ...privacyRequest, number: 'LGPD-90' } }, rafa);
    expect(h.repo.users.get(PEOPLE.marina.userId)?.dataExports?.map(({ number }) => number)).toEqual(['LGPD-90']);
  });

  it('[RF-BKO-ACAO-007] C03 Suporte não exporta: only the platform admin, with the number of the request', async () => {
    const { admin } = await setup();
    expect((await admin.act('AdminExportUserData', of(PEOPLE.marina))).done).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect((await admin.act('AdminExportUserData', { userId: PEOPLE.marina.userId }, rafa)).done.status).toBe(400);
    expect(admin.exports.exports.size).toBe(0);
  });
});
