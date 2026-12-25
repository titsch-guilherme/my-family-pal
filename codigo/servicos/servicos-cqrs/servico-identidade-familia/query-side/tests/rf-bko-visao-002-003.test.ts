import AdminGetFamily from '@mfp/contracts/family/admin/queries/AdminGetFamily.v1.json' with { type: 'json' };
import AdminGetUser from '@mfp/contracts/family/admin/queries/AdminGetUser.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { createAccessRecorder, createPreTokenHandler } from '../src/adapters/inbound/cognito/triggers.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { MemoryTimeline } from '../src/adapters/outbound/memory/memory-timeline.ts';
import { createAdminRecords } from '../src/application/admin-records.ts';
import { createAdminSearch } from '../src/application/admin-search.ts';
import type { UserView } from '../src/domain/views.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  await h.sync();
  const now = h.commands.clock.now();
  const daysAgo = (n: number) => new Date(now.getTime() - n * DAY_MS).toISOString();
  const records = createAdminRecords(h.views, h.commands.clock, { 'client-a': 'android', 'client-w': 'web' });
  const used = (userId: string, clientId: string, days: number) => h.views.recordAccess({ userId, clientId, lastUsedAt: daysAgo(days) });
  const block = (userId: string) => {
    const user = h.views.users.get(userId) as UserView;
    h.views.users.set(userId, { ...user, block: { since: daysAgo(1), by: 'Bia', reasonCategory: 'abuse' } });
  };
  return { h, ids, records, daysAgo, used, block };
};

const expectContract = (contract: { properties: { result: object } }, result: unknown) => {
  const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(contract.properties.result);
  expect(validate(result), JSON.stringify(validate.errors)).toBe(true);
};

describe('user record', () => {
  it('[RF-BKO-VISAO-002] C01 shows the account, the family, the last access and the sessions still open', async () => {
    const { ids, records, daysAgo, used } = await setup();
    await used(PEOPLE.marina.userId, 'client-a', 40);
    await used(PEOPLE.marina.userId, 'client-w', 2);
    await used(PEOPLE.marina.userId, 'client-unknown', 1);
    const record = await records.getUser({ userId: PEOPLE.marina.userId });
    expect(record).toMatchObject({
      name: 'Marina',
      email: 'marina@example.test',
      createdAt: daysAgo(0),
      lastAccessAt: daysAgo(1),
      status: 'active',
      block: null,
      locale: 'und',
      unitSystem: 'metric',
      family: { familyId: ids.familyId, name: 'Família de Guilherme', role: 'member' },
      sessions: [{ device: 'web', lastUsedAt: daysAgo(2) }],
    });
    expectContract(AdminGetUser, record);
  });

  it('[RF-BKO-VISAO-002] C01 shows a blocked account without a family', async () => {
    const { records, block } = await setup();
    block(PEOPLE.outsider.userId);
    const record = await records.getUser({ userId: PEOPLE.outsider.userId });
    expect(record).toMatchObject({ status: 'blocked', block: { by: 'Bia', reasonCategory: 'abuse' }, family: null, sessions: [], lastAccessAt: null });
    expectContract(AdminGetUser, record);
    await expect(records.getUser({ userId: 'nobody' })).rejects.toMatchObject({ status: 404 });
  });
});

describe('family record', () => {
  it('[RF-BKO-VISAO-003] C01 shows the members, the guardians and the pending invites without the link', async () => {
    const { h, ids, records, daysAgo, used } = await setup();
    const invite = await h.commands.ok<{ url: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: ids.familyId, invitedName: 'Pedro' });
    await h.sync();
    await used(PEOPLE.guilherme.userId, 'client-a', 1);
    const record = await records.getFamily({ familyId: ids.familyId });
    expect(record).toMatchObject({ name: 'Família de Guilherme', createdAt: daysAgo(0), status: 'active', hasActiveAdmin: true });
    expect(record.members.map((m) => [m.displayName, m.kind, m.role, m.status, m.accountStatus, m.email, m.lastAccessAt])).toEqual([
      ['Guilherme Silva', 'adult', 'admin', 'active', 'active', 'guilherme@example.test', daysAgo(1)],
      ['Marina', 'adult', 'member', 'active', 'active', 'marina@example.test', null],
      ['Lia', 'dependent', 'dependent', 'active', null, null, null],
      ['Pedro', 'adult', 'member', 'pending', null, null, null],
    ]);
    expect(record.members[2]?.guardians).toEqual([ids.guilhermeId, ids.marinaId]);
    expect(record.invites).toMatchObject([{ memberId: invite.memberId, invitedName: 'Pedro', type: 'join', status: 'valid' }]);
    expect(JSON.stringify(record)).not.toContain('token');
    expectContract(AdminGetFamily, record);
    await expect(records.getFamily({ familyId: 'none' })).rejects.toMatchObject({ status: 404 });
  });

  it('[RF-BKO-VISAO-003] C02 says only the name, the kind and the guardians of a dependent', async () => {
    const { ids, records } = await setup();
    const { members } = await records.getFamily({ familyId: ids.familyId });
    expect(members.find((m) => m.memberId === ids.liaId)).toEqual({
      memberId: ids.liaId, displayName: 'Lia', kind: 'dependent', role: 'dependent', status: 'active', accountStatus: null,
      userId: null, email: null, guardians: [ids.guilhermeId, ids.marinaId], lastAccessAt: null,
    });
  });

  it('[RF-BKO-VISAO-004] C02 leaves the health data to the services that keep it', async () => {
    const { ids, records } = await setup();
    const family = await records.getFamily({ familyId: ids.familyId });
    expect(JSON.stringify([family, await records.getUser({ userId: PEOPLE.marina.userId })])).not.toMatch(/birthDate|sex|weight|height|target|restriction|goal/i);
  });

  it('[RF-BKO-VISAO-003] C03 tells when the only admin is blocked', async () => {
    const { ids, records, block } = await setup();
    block(PEOPLE.guilherme.userId);
    const record = await records.getFamily({ familyId: ids.familyId });
    expect(record.hasActiveAdmin).toBe(false);
    expect(record.members[0]).toMatchObject({ role: 'admin', status: 'active', accountStatus: 'blocked' });
  });
});

describe('last access', () => {
  const token = (sub: string, clientId = 'client-a') => ({
    triggerSource: 'TokenGeneration_RefreshTokens',
    callerContext: { clientId },
    request: { userAttributes: { sub, email: 'marina@example.test', identities: '[]' } },
    response: {},
  });
  const open = async () => undefined;

  it('is kept on every token of a registered account, shown in the search and erased with the account', async () => {
    const { h } = await setup();
    const now = h.commands.clock.now;
    const handler = createPreTokenHandler(h.views, open, undefined, undefined, createAccessRecorder(h.views, new MemoryTimeline(), now, () => {}));
    await handler(token(PEOPLE.marina.userId));
    await handler(token('not-registered'));
    expect([...h.views.accesses.values()]).toEqual([{ userId: PEOPLE.marina.userId, clientId: 'client-a', lastUsedAt: now().toISOString(), loginProviders: ['google', 'password'] }]);
    const { items } = await createAdminSearch(h.views)({ term: 'Família' });
    expect(items[0]?.lastAccessAt).toBe(now().toISOString());
    await h.views.deleteUser(PEOPLE.marina.userId);
    expect(h.views.accesses.size).toBe(0);
  });

  it('[RF-BKO-VISAO-002] C01 tells how the person signs in: Google, e-mail and password, or both once linked', async () => {
    const { h, records } = await setup();
    const { userId } = PEOPLE.marina;
    const now = h.commands.clock.now;
    const handler = createPreTokenHandler(h.views, open, undefined, async () => true, createAccessRecorder(h.views, new MemoryTimeline(), now, () => {}));
    const providers = async () => (await records.getUser({ userId })).loginProviders;
    expect(await providers()).toEqual([]);
    const { identities: _, ...native } = token(userId).request.userAttributes;
    for (const [attributes, expected] of [
      [{ ...native, 'cognito:user_status': 'EXTERNAL_PROVIDER', identities: '[{"providerName":"Google"}]' }, ['google']],
      [{ ...native, 'cognito:user_status': 'CONFIRMED' }, ['password']],
      [{ ...native, 'cognito:user_status': 'CONFIRMED', identities: '[{"providerName":"Google"}]' }, ['google', 'password']],
    ] as const) {
      await handler({ ...token(userId), request: { userAttributes: attributes } });
      expect(await providers()).toEqual(expected);
    }
  });

  it('never fails or holds a sign-in', async () => {
    const { h } = await setup();
    const errors: unknown[] = [];
    const kept = async () => {};
    for (const broken of [() => Promise.reject(new Error('throttled')), () => new Promise<void>(() => {})]) {
      // Either the last use of the app or the sign-in of the timeline (RF-BKO-VISAO-006) cannot be written.
      for (const [recordAccess, put] of [[broken, kept], [kept, broken]] as const) {
        const recorder = createAccessRecorder({ recordAccess }, { put }, () => new Date(), (error) => errors.push(error), 5);
        const signIn = { ...token(PEOPLE.marina.userId), triggerSource: 'TokenGeneration_HostedAuth' };
        const { response } = await createPreTokenHandler(h.views, open, undefined, undefined, recorder)(signIn);
        expect(response).toHaveProperty('claimsAndScopeOverrideDetails');
      }
    }
    expect(errors).toHaveLength(4);
  });

  it('is stored next to the account and deleted before it', async () => {
    const access = { userId: 'U1', clientId: 'c1', lastUsedAt: '2026-01-01T00:00:00.000Z', loginProviders: ['google', 'password'] as const };
    const sent: Array<{ name: string; input: Record<string, unknown> }> = [];
    const model = new DynamoReadModel(
      {
        send: async (command) => {
          sent.push({ name: (command as object).constructor.name, input: (command as { input: Record<string, unknown> }).input });
          return { Items: [{ PK: 'USER#U1', SK: 'ACCESS#c1', ...access }] };
        },
      },
      'table',
    );
    await model.recordAccess(access);
    expect(sent[0]?.input.Item).toMatchObject({ PK: 'USER#U1', SK: 'ACCESS#c1' });
    expect(await model.listAccesses('U1')).toEqual([access]);
    await model.deleteUser('U1');
    expect(sent.slice(3).map((s) => s.input.Key)).toEqual([
      { PK: 'USER#U1', SK: 'ACCESS#c1' },
      { PK: 'USER#U1', SK: 'VIEW' },
    ]);
  });
});
