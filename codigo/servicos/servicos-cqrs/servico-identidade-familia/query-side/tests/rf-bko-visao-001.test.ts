import contract from '@mfp/contracts/family/admin/queries/AdminSearchAccounts.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { createAdminSearch } from '../src/application/admin-search.ts';
import type { FamilyView, UserView } from '../src/domain/views.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  await h.sync();
  return { h, ids, search: createAdminSearch(h.views) };
};

const person = (n: number, over: Partial<UserView> = {}): UserView => ({
  userId: `U-${String(n).padStart(3, '0')}`,
  email: `ana${n}@example.test`,
  displayName: `Ana ${n}`,
  createdAt: new Date(Date.UTC(2026, 0, 1, 0, n)).toISOString(),
  termsAcceptedVersion: '1',
  version: 1,
  ...over,
});

describe('[RF-BKO-VISAO-001] search of accounts', () => {
  it('C01 finds a person by the whole e-mail, with the family and the role', async () => {
    const { ids, search } = await setup();
    const { items } = await search({ term: ' Guilherme@Example.test ' });
    expect(items).toEqual([
      {
        kind: 'user',
        id: PEOPLE.guilherme.userId,
        name: 'Guilherme Silva',
        email: 'guilherme@example.test',
        familyId: ids.familyId,
        familyName: 'Família de Guilherme',
        familyRole: 'admin',
        createdAt: '2026-12-08T12:00:00.000Z',
        status: 'active',
        lastAccessAt: null,
      },
    ]);
  });

  it('C04 finds nothing for an unknown or partial e-mail', async () => {
    const { search } = await setup();
    for (const term of ['nobody@example.test', 'guilherme@example']) expect(await search({ term })).toEqual({ items: [], nextCursor: null });
  });

  it('C02 finds people and families by part of the name, ignoring case and accents', async () => {
    const { search } = await setup();
    const { items } = await search({ term: 'GUILHÉRME' });
    expect(items.map((i) => i.kind).sort()).toEqual(['family', 'user']);
    expect((await search({ term: 'familia' })).items[0]).toMatchObject({ kind: 'family', memberCount: 3 });
    expect((await search({ term: 'guilherme', kind: 'user' })).items).toHaveLength(1);
    expect((await search({ term: 'guilherme', kind: 'family' })).items).toHaveLength(1);
  });

  it('C03 finds by user, family and member id', async () => {
    const { ids, search } = await setup();
    expect((await search({ term: ids.familyId })).items).toMatchObject([{ kind: 'family', id: ids.familyId }]);
    expect((await search({ term: PEOPLE.marina.userId })).items).toMatchObject([{ kind: 'user', id: PEOPLE.marina.userId }]);
    expect((await search({ term: ids.liaId })).items).toMatchObject([{ kind: 'family', id: ids.familyId }]);
  });

  it('refuses a term shorter than three characters and an invalid cursor', async () => {
    const { search } = await setup();
    await expect(search({ term: ' a  ' })).rejects.toMatchObject({ status: 400 });
    await expect(search({ term: 'ana', cursor: 'nope' })).rejects.toMatchObject({ status: 400 });
  });

  it('C02 pages by 20, most recent first, and the cursor never carries the term', async () => {
    const users = Array.from({ length: 45 }, (_, n) => person(n));
    const search = createAdminSearch({ listAccounts: async () => ({ families: [], users, accesses: [], mcpUses: [] }) });
    const seen: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await search({ term: 'ana', cursor });
      expect(page.items.length).toBeLessThanOrEqual(20);
      seen.push(...page.items.map((i) => i.id));
      cursor = page.nextCursor ?? undefined;
      if (cursor) expect(Buffer.from(cursor, 'base64url').toString()).not.toMatch(/ana/i);
    } while (cursor);
    expect(seen).toEqual(users.map((u) => u.userId).reverse());
  });

  it('C02 does not take the date of joining the family for the creation of an account projected before it existed', async () => {
    const { h, search } = await setup();
    const { createdAt: _createdAt, ...old } = h.views.users.get(PEOPLE.marina.userId) as UserView;
    h.views.users.set(PEOPLE.marina.userId, old);
    expect((await search({ term: 'marina@example.test' })).items).toMatchObject([{ id: PEOPLE.marina.userId, createdAt: null }]);
  });

  it('filters by status', async () => {
    const blocked = person(1, { block: { since: '2026-12-01T00:00:00.000Z', by: 'OP-1', reasonCategory: 'abuse' } });
    const search = createAdminSearch({ listAccounts: async () => ({ families: [], users: [blocked, person(2)], accesses: [], mcpUses: [] }) });
    expect((await search({ term: 'ana', status: 'blocked' })).items).toMatchObject([{ id: 'U-001', status: 'blocked' }]);
    expect((await search({ term: 'ana', status: 'active' })).items).toMatchObject([{ id: 'U-002' }]);
  });

  it('C01 answers in the shape of the contract', async () => {
    const { search } = await setup();
    const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(contract.properties.result);
    expect(validate(await search({ term: 'guilherme' })), JSON.stringify(validate.errors)).toBe(true);
  });
});

describe('read model of the search', () => {
  it('fills in the creation date of a document projected before it existed, once', async () => {
    const { h, ids } = await setup();
    const { createdAt, ...old } = h.views.families.get(ids.familyId) as FamilyView;
    expect(createdAt).toBeTruthy();
    h.views.families.set(ids.familyId, old);
    const event = h.commands.repo.outbox.find((e) => e.familyid === ids.familyId)!;
    expect(await h.container.project(event)).toBe('applied');
    expect(h.views.families.get(ids.familyId)?.createdAt).toBe(createdAt);
    expect(await h.container.project(event)).toBe('skipped');
  });

  it('reads every page of the table and separates families from accounts', async () => {
    const used = { userId: 'U-001', clientId: 'c', lastUsedAt: '2026-01-02T00:00:00.000Z' };
    const pages = [
      { Items: [{ PK: 'FAMILY#F1', SK: 'VIEW', familyId: 'F1', name: 'Casa', members: [], version: 1 }], LastEvaluatedKey: { PK: 'FAMILY#F1' } },
      { Items: [{ PK: 'USER#U-001', SK: 'VIEW', ...person(1) }, { PK: 'USER#U-001', SK: 'ACCESS#c', ...used }] },
    ];
    const sent: Array<{ input: Record<string, unknown> }> = [];
    const model = new DynamoReadModel(
      { send: async (command) => pages[sent.push(command as { input: Record<string, unknown> }) - 1] },
      'table',
    );
    const { families, users, accesses } = await model.listAccounts();
    expect(families).toEqual([{ familyId: 'F1', name: 'Casa', members: [], invites: [], version: 1 }]);
    expect(users).toEqual([person(1)]);
    expect(accesses).toEqual([used]);
    expect(sent[1]?.input.ExclusiveStartKey).toEqual({ PK: 'FAMILY#F1' });
  });
});
