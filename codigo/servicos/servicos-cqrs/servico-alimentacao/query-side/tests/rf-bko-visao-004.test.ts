// What a member has in this module, for the operators (RF-BKO-VISAO-004), and what a reveal opens (RF-BKO-VISAO-005).
import AdminGetMemberData from '@mfp/contracts/nutrition/admin/queries/AdminGetMemberData.v1.json' with { type: 'json' };
import type { OperatorAccounts } from '@mfp/admin-kit';
import { DEV_CLAIMS_HEADER, LOCAL_OPERATORS, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { ulid } from '@mfp/service-kit';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { addDays } from '../src/domain/dates.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { registerAdminQueries } from '../src/adapters/inbound/http/admin-routes.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import type { CloudEvent } from '@mfp/contracts';
import type { MirroredKind } from '../src/ports/read-model.ts';
import { FAMILY, MEMBERS, NOW, familyFood, foodEvent, makeHarness, queryUrl, testConfig } from './helpers.ts';

const REASON = { category: 'support', text: 'Caso 4821' };
const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(AdminGetMemberData.properties.result);

/** The local team has no one who only reads. */
const operators: OperatorAccounts = {
  ofAccount: async (id) => (id === 'leo' ? { ...LOCAL_OPERATORS[0]!, operatorId: 'leo', name: 'Leo', roles: ['read-only'] } : localOperatorAccounts.ofAccount(id)),
};

const setup = async () => {
  const h = await makeHarness([familyFood()]);
  const clock = { current: new Date(NOW), now: () => new Date(clock.current) };
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      views: h.views,
      baseCatalog: new MemoryBaseCatalog([]),
      admin: { claims: headerClaims, operators, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => ulid() } },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  const put = (kind: MirroredKind, id: string, data: object) => h.views.putRecordIfNewer({ familyId: FAMILY, kind, id, version: 1, data });
  const menu = (weekStart: string, status: string, days: number) =>
    put('menu', weekStart, { weekStart, status, meals: Array.from({ length: days * 2 }, (_, i) => ({ date: addDays(weekStart, Math.floor(i / 2)), meal: i % 2 ? 'dinner' : 'lunch' })) });
  await menu('2026-12-07', 'approved', 6);
  await menu('2026-11-30', 'approved', 7);
  await menu('2026-12-14', 'draft', 1);
  await put('recipe', 'R1', { name: 'Feijoada da casa' });
  await put('targets', MEMBERS.marina, { targets: { kcal: null, proteinG: 110, carbsG: 200, fatG: 60 } });
  await put('restrictions', MEMBERS.marina, { diet: 'vegetarian', restrictions: ['lactose-free'], excludedAllergens: ['milk'] });
  await put('entry', `${MEMBERS.marina}#2026-12-08#D1`, { values: { kcal: 840, proteinG: 30, carbsG: 90, fatG: 20 }, name: 'Moqueca' });
  await put('entry', `${MEMBERS.marina}#2026-12-08#D2`, { values: { kcal: 400, proteinG: 10, carbsG: 50, fatG: 10 }, name: 'Tapioca' });
  await put('entry', `${MEMBERS.marina}#2026-12-07#D3`, { values: { kcal: 999, proteinG: 1, carbsG: 1, fatG: 1 }, name: 'Ontem' });
  const ask = async (memberId: string = MEMBERS.marina, as = 'bia', reason: object | null = REASON) => {
    const answer = await app.inject({
      method: 'GET',
      url: queryUrl('AdminGetMemberData', { familyId: FAMILY, memberId }),
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, clock.now()), ...(reason ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify({ reason })).toString('base64url') } : {}) },
    });
    const body = answer.json();
    if (answer.statusCode === 200) expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
    return { status: answer.statusCode, body, values: Object.fromEntries((body.items ?? []).map((i: { key: string; value: unknown }) => [i.key, i.value])) };
  };
  const reveal = (operatorId: string, minutes = 30, memberId: string = MEMBERS.marina) =>
    h.container.project({
      ...foodEvent('FoodCreated', 'x'),
      type: 'mfp.family.SensitiveDataRevealed.v1',
      data: { familyId: FAMILY, memberId, operatorId, revealedUntil: new Date(NOW.getTime() + minutes * 60_000).toISOString() },
    } satisfies CloudEvent);
  return { trail, logs, ask, reveal, clock };
};

const hiddenFor = (memberId: string) => ({ hidden: true, reveal: { command: 'CMD-AdminRevealSensitiveData', memberId } });

describe('member data of the nutrition module', () => {
  it('[RF-BKO-VISAO-004] [RF-BKO-API-002] C01 shows the menu of the week with its state, the recipes and the foods of the family', async () => {
    const { ask, trail } = await setup();
    const { status, body, values } = await ask();
    expect(status).toBe(200);
    expect(values).toMatchObject({
      weeklyMenu: { weekStart: '2026-12-07', status: 'approved', plannedDays: 6, days: 7, previousWeeks: 1 },
      recipes: { count: 1 },
      familyFoods: { count: 1 },
    });
    expect(body.items.filter((i: { sensitive: boolean }) => !i.sensitive)).toHaveLength(3);
    expect(trail.records).toMatchObject([{ operation: 'AdminGetMemberData', target: { type: 'member', id: MEMBERS.marina }, familyId: FAMILY, reason: REASON, result: 'done' }]);
  });

  it('[RF-BKO-VISAO-004] [RF-BKO-API-002] C02 C03 hides the targets, the restrictions and the diary, and says how to reveal them', async () => {
    const { ask, logs } = await setup();
    const { body, values } = await ask();
    for (const key of ['macroTargets', 'dietaryRestrictions', 'foodDiaryToday']) expect(values[key]).toEqual(hiddenFor(MEMBERS.marina));
    expect(JSON.stringify(body)).not.toMatch(/110|lactose|1240/);
    expect(logs.join('')).not.toMatch(/Caso 4821/);
  });

  it('[RF-BKO-VISAO-004] C05 has no item with a conversation of the assistant', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia');
    expect(JSON.stringify((await ask()).body)).not.toMatch(/conversation|assistant|message/i);
  });

  it('[RF-BKO-VISAO-005] [RF-BKO-API-002] C01 C04 opens the data of that member to that operator only', async () => {
    const { ask, reveal } = await setup();
    expect(await reveal('bia')).toBe('applied');
    const { values, body } = await ask();
    expect(values).toMatchObject({
      macroTargets: { kcal: 1780, proteinG: 110, carbsG: 200, fatG: 60 },
      dietaryRestrictions: { diet: 'vegetarian', restrictions: ['lactose-free'], excludedAllergens: ['milk'] },
      foodDiaryToday: { date: '2026-12-08', entries: 2, kcal: 1240 },
    });
    // How much, never what the person ate.
    expect(JSON.stringify(body)).not.toMatch(/Moqueca|Tapioca/);
    expect((await ask(MEMBERS.theo)).values.macroTargets).toEqual(hiddenFor(MEMBERS.theo));
    expect((await ask(MEMBERS.marina, 'rafa')).values.macroTargets).toEqual(hiddenFor(MEMBERS.marina));
  });

  it('[RF-BKO-VISAO-005] C02 opens the data of a dependent only with a reveal of that dependent', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia', 30, MEMBERS.marina);
    expect((await ask(MEMBERS.theo)).values.macroTargets).toEqual(hiddenFor(MEMBERS.theo));
    await reveal('bia', 30, MEMBERS.theo);
    expect((await ask(MEMBERS.theo)).values.macroTargets).not.toMatchObject({ hidden: true });
  });

  it('[RF-BKO-VISAO-005] C03 shows nothing to who only reads, even with a reveal', async () => {
    const { ask, reveal } = await setup();
    await reveal('leo');
    expect((await ask(MEMBERS.marina, 'leo')).values.macroTargets).toEqual({ hidden: true });
  });

  it('[RF-BKO-VISAO-005] C04 hides them again when the time is over, also after a late copy of an older reveal', async () => {
    const { ask, reveal, clock } = await setup();
    await reveal('bia', 30);
    await reveal('bia', 10);
    clock.current = new Date(NOW.getTime() + 29 * 60_000);
    expect((await ask()).values.foodDiaryToday).toMatchObject({ entries: 2 });
    clock.current = new Date(NOW.getTime() + 30 * 60_000);
    expect((await ask()).values.foodDiaryToday).toEqual(hiddenFor(MEMBERS.marina));
  });

  it('[RF-BKO-API-002] C02 refuses it without a reason, and answers 404 for who is not in the family', async () => {
    const { ask } = await setup();
    expect(await ask(MEMBERS.marina, 'bia', null)).toMatchObject({ status: 400, body: { code: 'reason_required' } });
    expect(await ask('nobody')).toMatchObject({ status: 404 });
  });

  it('keeps a reveal until its deadline in DynamoDB, and never shortens it', async () => {
    const sent: { input: Record<string, unknown> }[] = [];
    const client = { send: async (command: unknown) => void sent.push(command as { input: Record<string, unknown> }) };
    const model = new DynamoReadModel(client as never, 'read');
    await model.putReveal({ familyId: FAMILY, memberId: 'marina', operatorId: 'bia', revealedUntil: '2026-12-08T12:30:00.000Z' });
    expect(sent[0]?.input).toMatchObject({
      Item: { PK: `FAMILY#${FAMILY}`, SK: 'REVEAL#marina#bia', expiresAt: Date.parse('2026-12-08T12:30:00.000Z') / 1000 },
      ConditionExpression: 'attribute_not_exists(PK) OR revealedUntil < :until',
    });
  });
});

describe('trail of a revealed reading', () => {
  it('[RF-BKO-AUDIT-001] C03 Revelação: keeps who read which member and why, never the values', async () => {
    const { ask, reveal, trail } = await setup();
    await reveal('bia');
    expect(JSON.stringify((await ask()).body)).toMatch(/lactose|vegetarian/);
    expect(trail.records).toMatchObject([{ operation: 'AdminGetMemberData', operatorId: 'bia', target: { type: 'member', id: MEMBERS.marina }, familyId: FAMILY, reason: REASON, result: 'done' }]);
    expect(JSON.stringify(trail.records)).not.toMatch(/lactose|vegetarian/);
  });

  it('[RF-BKO-AUDIT-001] C03 Revelação: what the route gives to the trail is the member, whatever the answer has', () => {
    const subjects = new Map<string, (query: object, result?: object) => object>();
    const admin = { query: ({ title }: { title: string }, _handle: unknown, subjectOf: (query: object, result?: object) => object) => void subjects.set(title, subjectOf) };
    registerAdminQueries(admin as never, {} as never);
    const answer = { items: [{ key: 'goals', sensitive: true, value: 64.2 }] };
    expect(subjects.get('AdminGetMemberData')?.({ familyId: FAMILY, memberId: 'm-1' }, answer)).toEqual({ target: { type: 'member', id: 'm-1' }, familyId: FAMILY });
  });
});
