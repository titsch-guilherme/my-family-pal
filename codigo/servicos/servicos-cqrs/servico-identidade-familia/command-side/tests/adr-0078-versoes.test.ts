// ADR-0078 (DEC-801): every accepted command says which aggregates it changed and the version each one reached, so
// the client reads again with `minVersion` until the projection has it.
import { describe, expect, it } from 'vitest';
import { PEOPLE, TERMS, makeHarness } from './helpers.ts';

describe('ADR-0078 Versões no command aceito', () => {
  it('[RF-APP-DADOS-006] creating the family returns the family and the account, each with its new version', async () => {
    const h = await makeHarness();
    const registered = await h.send(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: TERMS });
    expect(registered.body.versions).toEqual([{ aggregateId: PEOPLE.guilherme.userId, version: 1 }]);
    const created = await h.send<{ familyId: string }>(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' });
    const { familyId } = created.body.result;
    expect(created.body.versions).toEqual([
      { aggregateId: familyId, version: 1 },
      { aggregateId: PEOPLE.guilherme.userId, version: 2 },
    ]);
    expect(h.family(familyId)?.version).toBe(1);
  });

  it('[RF-APP-DADOS-006] a family command returns the version the family reached, also when the request is replayed', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const before = h.family(familyId)?.version ?? 0;
    const renamed = await h.send(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Casa Silva' }, { key: 'rename-0001' });
    expect(renamed.body.versions).toEqual([{ aggregateId: familyId, version: before + 1 }]);
    const replayed = await h.send(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Casa Silva' }, { key: 'rename-0001' });
    expect(replayed.body.versions).toEqual(renamed.body.versions);
  });

  it('[RF-APP-DADOS-006] changing the preferences returns the version of the account', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const reply = await h.send(PEOPLE.guilherme, 'UpdateMyPreferences', { navigationOrder: { value: ['menu', 'health', 'family'], updatedAt: '2026-12-08T12:00:01.000Z' } });
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(reply.body.versions).toEqual([{ aggregateId: PEOPLE.guilherme.userId, version: 2 }]);
  });
});
