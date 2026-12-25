// ADR-0078 (DEC-801): with `minVersion`, a query whose projection has not reached the version a command returned
// answers 409 `projection-behind` with `Retry-After`, also when the document does not exist yet; once projected it
// answers 200. Without `minVersion` nothing changes.
import { describe, expect, it } from 'vitest';
import { TERMS } from '../../command-side/tests/helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

type Versions = ReadonlyArray<{ aggregateId: string; version: number }>;

const versionOf = (versions: Versions | undefined, aggregateId: string) => versions?.find((v) => v.aggregateId === aggregateId)?.version ?? 0;

describe('ADR-0078 minVersion nas consultas de família', () => {
  it('[RF-APP-DADOS-006] a new account: 409 projection-behind until projected, then the context; 404 still means not registered', async () => {
    const h = await makeHarness();
    const registered = await h.commands.send(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: TERMS });
    const minVersion = versionOf(registered.body.versions, PEOPLE.guilherme.userId);
    expect(minVersion).toBe(1);
    const behind = await h.get(PEOPLE.guilherme, 'GetMyContext', { minVersion });
    expect(behind.status).toBe(409);
    expect(behind.body.code).toBe('projection-behind');
    expect(behind.headers['retry-after']).toBe('1');
    expect((await h.get(PEOPLE.guilherme, 'GetMyContext')).status).toBe(404);
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyContext', { minVersion })).toMatchObject({ userId: PEOPLE.guilherme.userId, family: null });
  });

  it('[RF-APP-DADOS-006] after joining a family, the family reads 409 (not 403) until the projection lists the new member', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    await h.sync();
    const invite = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const accepted = await h.commands.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.commands.tokenOf(invite.url) });
    const minVersion = versionOf(accepted.body.versions, familyId);
    for (const name of ['GetFamily', 'ListFamilyMembers', 'ListPendingInvites']) {
      const behind = await h.get(PEOPLE.pedro, name, { familyId, minVersion });
      expect(behind.status, name).toBe(409);
      expect(behind.body.code, name).toBe('projection-behind');
    }
    // Without minVersion the lagging projection still says he is not a member.
    expect((await h.get(PEOPLE.pedro, 'GetFamily', { familyId })).status).toBe(403);
    await h.sync();
    expect(await h.read(PEOPLE.pedro, 'GetFamily', { familyId, minVersion })).toMatchObject({ familyId, activeMemberCount: 4 });
    // An older version than the projection is no wait at all.
    expect(await h.read(PEOPLE.pedro, 'GetFamily', { familyId, minVersion: 1 })).toMatchObject({ familyId });
  });

  it('[RF-IDF-CONVITE-010][RF-APP-DADOS-006] a new account whose acceptance is projected before the family: 409, never "no family"', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    const { familyId } = await h.commands.ok<{ familyId: string }>(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa Silva' });
    const invite = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.sync();
    // The account event is projected late: the projector re-reads the account, which has already joined the family.
    const before = h.commands.repo.outbox.length;
    await h.commands.send(PEOPLE.pedro, 'RegisterUserAccount', { termsVersion: TERMS });
    const accountEvents = h.commands.repo.outbox.slice(before);
    const accepted = await h.commands.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.commands.tokenOf(invite.url) });
    const minVersion = versionOf(accepted.body.versions, PEOPLE.pedro.userId);
    await h.sync(accountEvents);
    expect((await h.views.getUser(PEOPLE.pedro.userId))?.version).toBe(minVersion);

    const behind = await h.get(PEOPLE.pedro, 'GetMyContext', { minVersion });
    expect(behind.status).toBe(409);
    expect(behind.body.code).toBe('projection-behind');
    await h.sync();
    expect(await h.read(PEOPLE.pedro, 'GetMyContext', { minVersion })).toMatchObject({ family: { familyId } });
  });

  it('[RF-IDF-FAMILIA-001][RF-APP-DADOS-006] a new account whose family is not projected yet: 409, never "no family"', async () => {
    const h = await makeHarness();
    await h.commands.send(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: TERMS });
    const accountEvents = [...h.commands.repo.outbox];
    const created = await h.commands.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa Silva' });
    const minVersion = versionOf(created.body.versions, PEOPLE.guilherme.userId);
    await h.sync(accountEvents);
    expect((await h.get(PEOPLE.guilherme, 'GetMyContext', { minVersion })).status).toBe(409);
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyContext', { minVersion })).toMatchObject({ family: { name: 'Casa Silva' } });
  });

  it('[RF-APP-DADOS-006] a rename: the old name is never answered for the new version', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.commands.familyWithMembers();
    await h.sync();
    const renamed = await h.commands.send(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Casa Silva' });
    const minVersion = versionOf(renamed.body.versions, familyId);
    expect((await h.get(PEOPLE.guilherme, 'GetFamily', { familyId, minVersion })).status).toBe(409);
    expect((await h.get(PEOPLE.guilherme, 'GetMemberProfile', { familyId, memberId: marinaId, minVersion })).status).toBe(409);
    expect(await h.read(PEOPLE.guilherme, 'GetFamily', { familyId })).toMatchObject({ name: 'Família de Guilherme' });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetFamily', { familyId, minVersion })).toMatchObject({ name: 'Casa Silva' });
  });

  it('[RF-APP-NAV-010] preferences: 409 until the account version that saved them is projected', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    await h.sync();
    const saved = await h.commands.send(PEOPLE.guilherme, 'UpdateMyPreferences', {
      navigationOrder: { value: ['health', 'menu', 'family'], updatedAt: '2026-12-08T12:00:01.000Z' },
    });
    const minVersion = versionOf(saved.body.versions, PEOPLE.guilherme.userId);
    expect((await h.get(PEOPLE.guilherme, 'GetMyPreferences', { minVersion })).status).toBe(409);
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyPreferences', { minVersion })).toMatchObject({
      navigationOrder: { value: ['health', 'menu', 'family'] },
    });
  });

  it('a minVersion that is not a positive integer is a 400', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    await h.sync();
    expect((await h.get(PEOPLE.guilherme, 'GetMyContext', { minVersion: 0 })).status).toBe(400);
    expect((await h.get(PEOPLE.guilherme, 'GetMyContext', { minVersion: 'x' })).status).toBe(400);
  });
});
