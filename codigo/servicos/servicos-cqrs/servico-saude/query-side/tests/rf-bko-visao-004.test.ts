// What a member has in this module, for the operators (RF-BKO-VISAO-004), and what a reveal opens (RF-BKO-VISAO-005).
import AdminGetMemberData from '@mfp/contracts/health/admin/queries/AdminGetMemberData.v1.json' with { type: 'json' };
import type { OperatorAccounts } from '@mfp/admin-kit';
import { DEV_CLAIMS_HEADER, LOCAL_OPERATORS, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { ulid } from '@mfp/service-kit';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { registerAdminQueries } from '../src/adapters/inbound/http/admin-routes.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { FAMILY, NOW, THEO, assessment, cloudEvent, entry, goal, makeHarness, plan, queryUrl, session, testConfig, workout } from './helpers.ts';

const REASON = { category: 'support', text: 'Caso 4821' };
const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(AdminGetMemberData.properties.result);

/** The local team has no one who only reads. */
const operators: OperatorAccounts = {
  ofAccount: async (id) => (id === 'leo' ? { ...LOCAL_OPERATORS[0]!, operatorId: 'leo', name: 'Leo', roles: ['read-only'] } : localOperatorAccounts.ofAccount(id)),
};

const setup = async () => {
  const h = await makeHarness();
  const { clock } = h;
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      read: h.read,
      admin: { claims: headerClaims, operators, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => ulid() } },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  await h.save(
    workout('W1', 'marina', 'Força A', [{ exerciseId: 'supino-reto' }]),
    workout('W2', 'marina', 'Força B', [{ exerciseId: 'supino-reto' }]),
    plan('P1', 'marina', { name: 'Força A/B', cycle: [{ workoutId: 'W1' }, { workoutId: 'W2' }, { workoutId: null }] }),
    session('S1', 'marina', '2026-12-07T10:00:00.000Z', []),
    session('S2', 'marina', '2026-10-01T10:00:00.000Z', []),
    session('S3', 'guilherme', '2026-12-08T10:00:00.000Z', []),
    goal('G1', 'marina', { title: 'Correr 10 km até março' }),
    goal('G2', 'marina', { title: 'Objetivo antigo', status: 'archived' }),
    entry('E1', 'marina', 65, '2026-11-10'),
    entry('E2', 'marina', 64.2, '2026-12-05'),
    assessment('A1', 'marina', '2026-11-20', []),
  );
  const ask = async (memberId = 'marina', as = 'bia', reason: object | null = REASON) => {
    const answer = await app.inject({
      method: 'GET',
      url: `${queryUrl('AdminGetMemberData')}?${new URLSearchParams({ familyId: FAMILY, memberId })}`,
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, clock.now()), ...(reason ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify({ reason })).toString('base64url') } : {}) },
    });
    const body = answer.json();
    if (answer.statusCode === 200) expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
    return { status: answer.statusCode, body, values: Object.fromEntries((body.items ?? []).map((i: { key: string; value: unknown }) => [i.key, i.value])) };
  };
  const reveal = (operatorId: string, minutes = 30, memberId = 'marina') =>
    h.container.project(cloudEvent('mfp.family.SensitiveDataRevealed.v1', { familyId: FAMILY, memberId, operatorId, revealedUntil: new Date(NOW.getTime() + minutes * 60_000).toISOString() }));
  return { h, trail, logs, ask, reveal, clock };
};

const hiddenFor = (memberId: string) => ({ hidden: true, reveal: { command: 'CMD-AdminRevealSensitiveData', memberId } });

describe('member data of the health module', () => {
  it('[RF-BKO-VISAO-004] C02 C03 hides every health item, and says how to reveal them', async () => {
    const { ask, trail, logs } = await setup();
    const { status, body, values } = await ask();
    expect(status).toBe(200);
    expect(Object.keys(values)).toEqual(['workoutPlan', 'workouts', 'recentSessions', 'goals', 'lastProgress', 'bodyAssessments']);
    expect(body.items.every((i: { sensitive: boolean }) => i.sensitive)).toBe(true);
    for (const value of Object.values(values)) expect(value).toEqual(hiddenFor('marina'));
    expect(JSON.stringify(body)).not.toMatch(/Força|64\.2|Correr/);
    expect(trail.records).toMatchObject([{ operation: 'AdminGetMemberData', target: { type: 'member', id: 'marina' }, familyId: FAMILY, reason: REASON, result: 'done' }]);
    expect(logs.join('')).not.toMatch(/Caso 4821|Força/);
  });

  it('[RF-BKO-VISAO-004] C05 has no item with a conversation of the assistant', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia');
    expect(JSON.stringify((await ask()).body)).not.toMatch(/conversation|assistant|message/i);
  });

  it('[RF-BKO-VISAO-005] [RF-BKO-API-002] C01 opens the data of that member to that operator only', async () => {
    const { ask, reveal } = await setup();
    expect(await reveal('bia')).toBe('applied');
    expect((await ask()).values).toEqual({
      workoutPlan: { name: 'Força A/B', model: 'cycle', workouts: 2 },
      workouts: { count: 2 },
      recentSessions: { days: 30, count: 1, lastDate: '2026-12-07' },
      goals: [{ title: 'Correr 10 km até março', measureId: 'body-weight', performanceName: null, targetValue: 78, unit: 'kg', percentComplete: 0 }],
      lastProgress: { measureId: 'body-weight', performanceName: null, value: 64.2, unit: 'kg', date: '2026-12-05' },
      bodyAssessments: { count: 1, lastDate: '2026-11-20' },
    });
    expect((await ask(THEO)).values.goals).toEqual(hiddenFor(THEO));
    expect((await ask('marina', 'rafa')).values.goals).toEqual(hiddenFor('marina'));
  });

  it('[RF-BKO-VISAO-005] C01 the last session is the last in time, also when it came with another offset', async () => {
    const { h, ask, reveal } = await setup();
    // Both on the 8th by their text, and the first one later: in Sao Paulo it was still the 7th.
    await h.save(session('S-LAST', 'marina', '2026-12-08T04:00:00Z', []), session('S-FIRST', 'marina', '2026-12-08T09:00:00+09:00', []));
    await reveal('bia');
    expect((await ask()).values.recentSessions).toEqual({ days: 30, count: 3, lastDate: '2026-12-08' });
  });

  it('[RF-BKO-VISAO-005] C02 opens the data of a dependent only with a reveal of that dependent', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia', 30, 'marina');
    expect((await ask(THEO)).values.workouts).toEqual(hiddenFor(THEO));
    await reveal('bia', 30, THEO);
    expect((await ask(THEO)).values.workouts).not.toMatchObject({ hidden: true });
  });

  it('[RF-BKO-VISAO-005] C03 shows nothing to who only reads, even with a reveal', async () => {
    const { ask, reveal } = await setup();
    await reveal('leo');
    expect((await ask('marina', 'leo')).values.goals).toEqual({ hidden: true });
  });

  it('[RF-BKO-VISAO-005] C04 hides them again when the time is over, also after a late copy of an older reveal', async () => {
    const { ask, reveal, clock } = await setup();
    await reveal('bia', 30);
    await reveal('bia', 10);
    clock.current = new Date(NOW.getTime() + 29 * 60_000);
    expect((await ask()).values.workouts).toEqual({ count: 2 });
    clock.current = new Date(NOW.getTime() + 30 * 60_000);
    expect((await ask()).values.workouts).toEqual(hiddenFor('marina'));
  });

  it('[RF-BKO-API-002] C02 refuses it without a reason, and answers 404 for who is not in the family', async () => {
    const { ask } = await setup();
    expect(await ask('marina', 'bia', null)).toMatchObject({ status: 400, body: { code: 'reason_required' } });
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
    expect(JSON.stringify((await ask()).body)).toMatch(/Força|64\.2|Correr/);
    expect(trail.records).toMatchObject([{ operation: 'AdminGetMemberData', operatorId: 'bia', target: { type: 'member', id: 'marina' }, familyId: FAMILY, reason: REASON, result: 'done' }]);
    expect(JSON.stringify(trail.records)).not.toMatch(/Força|64\.2|Correr/);
  });

  it('[RF-BKO-AUDIT-001] C03 Revelação: what the route gives to the trail is the member, whatever the answer has', () => {
    const subjects = new Map<string, (query: object, result?: object) => object>();
    const admin = { query: ({ title }: { title: string }, _handle: unknown, subjectOf: (query: object, result?: object) => object) => void subjects.set(title, subjectOf) };
    registerAdminQueries(admin as never, {} as never);
    const answer = { items: [{ key: 'goals', sensitive: true, value: 64.2 }] };
    expect(subjects.get('AdminGetMemberData')?.({ familyId: FAMILY, memberId: 'm-1' }, answer)).toEqual({ target: { type: 'member', id: 'm-1' }, familyId: FAMILY });
  });
});
