// The timeline over HTTP: real events of the command side and the trail of `@mfp/admin-kit`.
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { InMemoryExports } from '@mfp/service-kit/local';
import type { AuditRecord } from '@mfp/admin-kit/core';
import type { CloudEvent } from '@mfp/contracts';
import AdminGetFamilyTimeline from '@mfp/contracts/family/admin/queries/AdminGetFamilyTimeline.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createAccessRecorder } from '../src/adapters/inbound/cognito/triggers.ts';
import { DynamoTimeline } from '../src/adapters/outbound/dynamodb/dynamo-timeline.ts';
import { MemoryTimeline } from '../src/adapters/outbound/memory/memory-timeline.ts';
import { createTimelineProjector } from '../src/application/timeline.ts';
import { LEFT_OUT, entryOf } from '../src/domain/timeline.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { PEOPLE, makeHarness, queryUrl, testConfig } from './helpers.ts';

/** The reason to open the family goes in a header, never in the URL. */
const REASON = Buffer.from(JSON.stringify({ reason: { category: 'support', text: 'Caso 4821' } })).toString('base64url');
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

interface Item {
  readonly at: string;
  readonly type: string;
  readonly event: string;
  readonly actor: { readonly type: string; readonly name: string | null };
  readonly channel: string | null;
  readonly subjectMemberId: string | null;
  readonly subjectName: string | null;
  readonly reason: { readonly text: string } | null;
}

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  await h.sync();
  const timeline = new MemoryTimeline();
  const trail = new MemoryAuditWriter();
  const project = createTimelineProjector(timeline);
  const { clock } = h.commands;
  const start = clock.now().getTime();
  let seq = 0;
  const event = (type: string, minute: number, data: object, over: Partial<CloudEvent> = {}): CloudEvent =>
    ({ id: `01EVENT${++seq}`, type: `mfp.${type}.v1`, time: new Date(start + minute * MINUTE).toISOString(), familyid: ids.familyId, actortype: 'user', actorid: PEOPLE.guilherme.userId, data, ...over }) as CloudEvent;
  const team = (operation: string, minute: number, over: Partial<AuditRecord> = {}) =>
    trail.append({
      id: `01TRAIL${++seq}`, at: new Date(start + minute * MINUTE), operatorId: 'bia', roles: ['support'], channel: 'web', clientId: LOCAL_WEB_CLIENT, operation,
      target: { type: 'family', id: ids.familyId }, familyId: ids.familyId, reason: { category: 'support', text: 'Chamado 12' }, result: 'done', correlationId: 'c', ...over,
    });
  const app = buildAdminApp({
    config: testConfig, directory: h.views, devices: { 'client-a': 'android' }, timeline, trail, exports: new InMemoryExports(),
    admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => `01ADMIN${++seq}` } },
  });
  const read = async (params: Record<string, string>) => {
    const answer = await app.inject({ method: 'GET', url: queryUrl('AdminGetFamilyTimeline', params), headers: { [DEV_CLAIMS_HEADER]: devClaims('bia', clock.now()), 'x-mfp-admin-params': REASON } });
    return { status: answer.statusCode, body: answer.json() as { items: Item[]; nextCursor: string | null }, text: answer.body };
  };
  const events = async (params: Record<string, string>) => (await read(params)).body.items.map((i) => i.event);
  return { h, ids, timeline, trail, project, clock, start, event, team, read, events };
};

describe('[RF-BKO-VISAO-006] timeline of the account and of the family', () => {
  it('C01 shows what happened to the family, newest first, with when and who did it', async () => {
    const { h, ids, project, event, read } = await setup();
    for (const e of h.commands.repo.outbox) await project(e);
    await project(event('nutrition.WeeklyMenuApproved', 5, { menuId: 'M', weekStart: '2026-12-07' }));
    await project(event('nutrition.WeeklyMenuDiscarded', 5.5, { menuId: 'M', weekStart: '2026-12-07' }));
    await project(event('health.GoalCreated', 6, { goalId: 'G', memberId: ids.marinaId }, { actortype: 'assistant', actorid: PEOPLE.marina.userId }));
    const { status, body } = await read({ familyId: ids.familyId });
    expect(status).toBe(200);
    expect(body.items.slice(0, 3)).toMatchObject([
      { type: 'health', event: 'GoalCreated', actor: { type: 'agent', name: 'Marina' }, channel: 'agent', subjectMemberId: ids.marinaId },
      { type: 'nutrition', event: 'WeeklyMenuDiscarded', actor: { type: 'user', name: 'Guilherme Silva' }, subjectMemberId: null },
      { type: 'nutrition', event: 'WeeklyMenuApproved', actor: { type: 'user', name: 'Guilherme Silva' }, subjectMemberId: null },
    ]);
    const names = body.items.map((i) => i.event);
    expect(names).toEqual(expect.arrayContaining(['InviteCreated', 'MemberJoined', 'DependentAdded', 'FamilyCreated']));
    expect(body.items.find((i) => i.event === 'DependentAdded')?.actor).toEqual({ type: 'user', name: 'Guilherme Silva' });
    const times = body.items.map((i) => i.at);
    expect(times).toEqual([...times].sort().reverse());
    const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(AdminGetFamilyTimeline.properties.result);
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
  });

  it('C02 shows the actions of the team as one, with the reason, and leaves out what it only looked at', async () => {
    const { ids, event, project, team, read } = await setup();
    await team('AdminBlockFamily', 1);
    await team('AdminUnblockFamily', 2, { result: 'requested' });
    await team('AdminUnblockFamily', 3, { result: 'refused' });
    await team('AdminGetFamily', 4);
    await team('AdminUnblockFamily', 5, { test: true });
    await project(event('family.MemberRemoved', 6, { memberId: ids.liaId }, { actortype: 'admin' }));
    const { body, text } = await read({ familyId: ids.familyId });
    expect(body.items).toMatchObject([{ type: 'team', event: 'AdminBlockFamily', actor: { type: 'operator', name: null }, channel: 'web', reason: { text: 'Chamado 12' } }]);
    expect(text).not.toMatch(/bia/i);
    // Reading it leaves records in the trail, and none of them comes back here.
    expect((await read({ familyId: ids.familyId })).body.items).toHaveLength(1);
  });

  it('C03 filters by type; account and access has sign-ins, invites and what the team did to the access', async () => {
    const { ids, project, event, team, timeline, clock, events } = await setup();
    await project(event('family.InviteCreated', 1, { inviteId: 'I', targetMemberId: 'M' }));
    await project(event('family.FamilyRenamed', 2, { familyId: ids.familyId }));
    await project(event('health.WorkoutCreated', 3, { workoutId: 'W', memberId: ids.marinaId }));
    await team('AdminBlockUser', 4, { target: { type: 'user', id: PEOPLE.marina.userId } });
    await team('AdminDeleteWorkout', 5);
    const record = createAccessRecorder({ recordAccess: async () => {} }, timeline, () => clock.now(), () => {});
    await record({ userId: PEOPLE.marina.userId, clientId: 'client-a', signIn: true, loginProviders: ['google'] });
    await record({ userId: PEOPLE.marina.userId, clientId: 'client-a', signIn: false, loginProviders: ['google'] });
    expect(await events({ familyId: ids.familyId, types: 'account' })).toEqual(['AdminBlockUser', 'InviteCreated', 'SignedIn']);
    expect(await events({ familyId: ids.familyId, types: 'team' })).toEqual(['AdminDeleteWorkout', 'AdminBlockUser']);
    expect(await events({ familyId: ids.familyId, types: 'health' })).toEqual(['WorkoutCreated']);
  });

  it('C04 says what happened and never the value', async () => {
    const { ids, project, event, team, timeline, read } = await setup();
    await project(event('health.ProgressRecorded', 1, { memberId: ids.marinaId, bodyWeightKg: 61.5, performanceName: 'Corrida secreta' }));
    await project(event('nutrition.MacroTargetsSet', 2, { memberId: ids.marinaId, origin: 'manual' }));
    await team('AdminSetMemberMacroTargets', 3, { changes: [{ field: 'proteinG', before: 90, after: 137 }] });
    const { text } = await read({ familyId: ids.familyId });
    for (const kept of [text, JSON.stringify([...timeline.entries.values()].map((m) => [...m.values()]))]) expect(kept).not.toMatch(/61\.5|secreta|manual|137|proteinG/);
    expect(text).toContain('MacroTargetsSet');
  });

  it('shows one account: what it did, what happened to its member and its sign-ins', async () => {
    const { ids, project, event, events, read } = await setup();
    await project(event('health.GoalCreated', 1, { memberId: ids.marinaId }));
    await project(event('nutrition.RecipeCreated', 2, { recipeId: 'R' }, { actorid: PEOPLE.marina.userId }));
    await project(event('nutrition.RecipeUpdated', 3, { recipeId: 'R' }));
    await project(event('family.UserTermsAccepted', 0, { userId: PEOPLE.marina.userId }, { familyid: 'none' }));
    expect(await events({ userId: PEOPLE.marina.userId })).toEqual(['RecipeCreated', 'GoalCreated', 'UserTermsAccepted']);
    // In the record of who did it, the member it was about has a name.
    expect((await read({ userId: PEOPLE.guilherme.userId })).body.items.find((i) => i.event === 'GoalCreated')).toMatchObject({ actor: { name: 'Guilherme Silva' }, subjectMemberId: ids.marinaId, subjectName: 'Marina' });
    expect((await read({ userId: 'nobody' })).status).toBe(404);
    expect((await read({ familyId: 'nobody' })).status).toBe(404);
    expect((await read({})).status).toBe(400);
  });

  it('pages by 50 without repeating or skipping, also when many events share the time', async () => {
    const { ids, project, event, team, read } = await setup();
    for (let n = 0; n < 110; n += 1) await project(event('nutrition.FoodUpdated', Math.floor(n / 20), { foodId: `F${n}` }));
    for (let n = 0; n < 10; n += 1) await team('AdminUpdateFood', n % 5);
    const seen: number[] = [];
    let cursor: string | null = null;
    do {
      const { body } = await read({ familyId: ids.familyId, ...(cursor ? { cursor } : {}) });
      seen.push(body.items.length);
      cursor = body.nextCursor;
    } while (cursor);
    expect(seen).toEqual([50, 50, 20]);
    expect((await read({ familyId: ids.familyId, cursor: 'nope' })).status).toBe(400);
  });

  it('goes back 12 months and drops the entries of a deleted account or family', async () => {
    const { ids, project, event, timeline, events } = await setup();
    await project(event('family.FamilyRenamed', -370 * (DAY / MINUTE), { familyId: ids.familyId }));
    await project(event('family.FamilyRenamed', -360 * (DAY / MINUTE), { familyId: ids.familyId }));
    expect(await events({ familyId: ids.familyId })).toEqual(['FamilyRenamed']);
    await project(event('family.UserTermsAccepted', 0, { userId: PEOPLE.marina.userId }, { familyid: 'none' }));
    expect(timeline.entries.has(PEOPLE.marina.userId)).toBe(true);
    await project(event('family.UserAccountDeleted', 1, { userId: PEOPLE.marina.userId }, { familyid: 'none' }));
    expect(timeline.entries.has(PEOPLE.marina.userId)).toBe(false);
    await project(event('family.FamilyDeleted', 2, { familyId: ids.familyId }));
    expect(timeline.entries.size).toBe(0);
  });

  it('keeps nothing of a deleted account or family when an older event or a sign-in comes after the deletion', async () => {
    const { ids, project, event, timeline, clock } = await setup();
    await project(event('family.FamilyDeleted', 2, { familyId: ids.familyId }));
    await project(event('family.MemberLeft', 1, { memberId: ids.marinaId }));
    await project(event('family.UserAccountDeleted', 2, { userId: PEOPLE.marina.userId }, { familyid: 'none' }));
    await project(event('family.UserTermsAccepted', 0, { userId: PEOPLE.marina.userId }, { familyid: 'none' }));
    // Whoever deletes the account can still sign in until the login is removed.
    const record = createAccessRecorder({ recordAccess: async () => {} }, timeline, () => clock.now(), (error) => expect(error).toBeUndefined());
    await record({ userId: PEOPLE.marina.userId, clientId: 'client-a', signIn: true, loginProviders: ['google'] });
    expect(timeline.entries.size).toBe(0);
  });

  it('counts what the team only looked at in the most it reads for a page, and stops at 12 months', async () => {
    const { ids, start, team, trail, read } = await setup();
    await team('AdminBlockFamily', 0);
    for (let n = 1; n <= 2_000; n += 1) await team('AdminGetFamily', n);
    const first = await read({ familyId: ids.familyId });
    expect(first.body).toMatchObject({ items: [], nextCursor: expect.any(String) });
    expect((await read({ familyId: ids.familyId, cursor: first.body.nextCursor! })).body).toMatchObject({ items: [{ event: 'AdminBlockFamily' }], nextCursor: null });

    let read12 = 0;
    const about = trail.about.bind(trail);
    trail.about = async function* (...args: Parameters<typeof about>) {
      for await (const record of about(...args)) {
        if (record.at.getTime() < start - 366 * DAY) read12 += 1;
        yield record;
      }
    } as typeof trail.about;
    for (let n = 0; n < 20; n += 1) await team('AdminGetFamily', (-400 * DAY) / MINUTE - n);
    await read({ familyId: ids.familyId, cursor: first.body.nextCursor! });
    expect(read12).toBe(1);
  });

  it('decides on every event of the three contracts: shown, or left out on purpose', async () => {
    const { event } = await setup();
    const undecided = ['family', 'nutrition', 'health'].flatMap((slug) =>
      readdirSync(fileURLToPath(new URL(`../../../../../contratos/${slug}/events/`, import.meta.url)))
        .filter((file) => file.endsWith('.json') && !file.startsWith('Mcp'))
        .map((file) => file.split('.')[0] as string)
        .filter((name) => !entryOf(event(`${slug}.${name}`, 0, {})) && !LEFT_OUT.includes(name)),
    );
    expect(undecided).toEqual([]);
  });

  it('is stored by family or account, in the order it is read, and expires', async () => {
    const sent: Array<Record<string, unknown>> = [];
    const store = new DynamoTimeline({ send: async (command) => (sent.push((command as { input: Record<string, unknown> }).input), { Items: [{ PK: 'USER#U', SK: 's', at: 'A', id: '1', expiresAt: 1 }] }) }, 'table');
    await store.put({ familyId: 'F' }, { id: 'E', at: '2026-12-24T00:00:00.000Z', type: 'family', event: 'FamilyRenamed', actorType: 'user' });
    // Written only while there is no mark of a deletion, in one transaction.
    expect(sent[0]?.TransactItems).toMatchObject([
      { ConditionCheck: { Key: { PK: 'FAMILY#F', SK: 'DELETED' }, ConditionExpression: 'attribute_not_exists(PK)' } },
      { Put: { Item: { PK: 'FAMILY#F', SK: '2026-12-24T00:00:00.000Z#E', expiresAt: Date.UTC(2026, 11, 24) / 1000 + 372 * 24 * 60 * 60 } } },
    ]);
    for await (const entry of store.read({ userId: 'U' }, 'before')) expect(entry).toEqual({ at: 'A', id: '1' });
    expect(sent[1]).toMatchObject({ ScanIndexForward: false, ExpressionAttributeValues: { ':pk': 'USER#U', ':before': 'before' } });
    await store.delete({ userId: 'U' });
    // The mark goes first, and what there is to delete is read after it.
    expect(sent[2]).toMatchObject({ Item: { PK: 'USER#U', SK: 'DELETED', expiresAt: expect.any(Number) } });
    expect(sent[3]).toMatchObject({ ConsistentRead: true, ExpressionAttributeValues: { ':pk': 'USER#U', ':before': ':' } });
    expect('2026-12-24T00:00:00.000Z#E' < ':' && ':' < 'DELETED').toBe(true);
    expect(sent.at(-1)).toMatchObject({ RequestItems: { table: [{ DeleteRequest: { Key: { PK: 'USER#U', SK: 'A#1' } } }] } });
  });

  it('leaves out an entry that the mark refuses, and fails on anything else', async () => {
    const cancelled = (...codes: string[]) => Object.assign(new Error('cancelled'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => ({ Code })) });
    const put = (error: Error) =>
      new DynamoTimeline({ send: () => Promise.reject(error) }, 'table').put({ userId: 'U' }, { id: 'E', at: '2026-12-24T00:00:00.000Z', type: 'account', event: 'SignedIn', actorType: 'user' });
    await expect(put(cancelled('ConditionalCheckFailed', 'None'))).resolves.toBeUndefined();
    // Two writes at the same time: tried again at once, and by the queue only if they never stop meeting.
    let sends = 0;
    const busy = new DynamoTimeline({ send: () => (++sends < 3 ? Promise.reject(cancelled('TransactionConflict', 'None')) : Promise.resolve({})) }, 'table');
    await busy.put({ userId: 'U' }, { id: 'E', at: '2026-12-24T00:00:00.000Z', type: 'account', event: 'SignedIn', actorType: 'user' });
    expect(sends).toBe(3);
    await expect(put(cancelled('TransactionConflict', 'None'))).rejects.toThrow('cancelled');
    await expect(put(new Error('throttled'))).rejects.toThrow('throttled');
  });
});
