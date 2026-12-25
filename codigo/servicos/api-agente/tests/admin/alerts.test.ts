import { describe, expect, it } from 'vitest';
import { DynamoUsageLedger } from '../../src/adapters/outbound/dynamodb/admin/dynamo-usage-ledger.ts';
import { DynamoUsageRepository } from '../../src/adapters/outbound/dynamodb/dynamo-usage-repository.ts';
import { alertsOf, type Signal } from '../../src/domain/alerts.ts';
import { makeChat } from '../chat.ts';
import { FakeTable } from '../fake-table.ts';
import { NOW } from '../helpers.ts';
import { call, say, ScriptedModel } from '../scripted-model.ts';
import { adminContractErrors } from './contract.ts';
import { CAP, makeAdmin } from './world.ts';

const CONTROLS = 'AdminListAssistantControls';

const signal = (time: string, counts: Partial<Signal> = {}): Signal => ({
  at: `2026-12-${time}:00.000Z`, familyId: 'fam-1', familyName: 'Família de Guilherme', userId: 'guilherme', userName: 'Guilherme', serviceRefusals: 0, executorBlocks: 0, limitedRequests: 0, ...counts,
});
const refusals = (time: string, serviceRefusals: number, who: Partial<Signal> = {}) => signal(time, { serviceRefusals, ...who });

describe('alerts of the assistant (ADR-0072 §4, RNF-AGENTE-SEG-018)', () => {
  it('5 refusals of the services in 10 minutes, wherever the 10 minutes begin', () => {
    expect(alertsOf([refusals('08T10:08', 2), refusals('08T10:12', 3)])).toMatchObject([{ kind: 'service-refusals', userId: 'guilherme', detectedAt: '2026-12-08T10:12:00.000Z', counts: { serviceRefusals: 5 } }]);
    expect(alertsOf([refusals('08T10:08', 2), refusals('08T10:18', 3)])).toEqual([]);
  });

  it('counts each person apart', () => {
    expect(alertsOf([refusals('08T10:08', 3), refusals('08T10:09', 3, { userId: 'ana', userName: 'Ana' })])).toEqual([]);
  });

  it('3 calls held by the gate in 10 minutes, and 3 requests cut in the same day', () => {
    expect(alertsOf([signal('08T10:00', { executorBlocks: 3 })])).toMatchObject([{ kind: 'executor-blocks' }]);
    const cut = (time: string) => signal(time, { limitedRequests: 1 });
    expect(alertsOf([cut('08T01:00'), cut('08T12:00'), cut('08T23:00')])).toMatchObject([{ kind: 'limited-requests', counts: { limitedRequests: 3 } }]);
    expect(alertsOf([cut('08T12:00'), cut('08T23:00'), cut('09T01:00')])).toEqual([]);
  });

  it('shows one alert of a kind for each person, at its worst', () => {
    expect(alertsOf([refusals('07T10:00', 7), refusals('08T10:00', 5)])).toMatchObject([{ detectedAt: '2026-12-07T10:00:00.000Z', counts: { serviceRefusals: 7 } }]);
  });

  it('a family over the cap before day 10', () => {
    expect(alertsOf([signal('09T10:00', { overCap: true }), signal('09T11:00', { overCap: true })])).toMatchObject([{ kind: 'early-monthly-cap', userId: null, userName: null, familyId: 'fam-1', detectedAt: '2026-12-09T10:00:00.000Z' }]);
    expect(alertsOf([signal('10T10:00', { overCap: true })])).toEqual([]);
  });
});

describe('RF-BKO-USOIA-007 Pausar e retomar o assistente de uma pessoa ou de uma família', () => {
  it('[RF-BKO-USOIA-007] C05 Vindo de um alerta', async () => {
    const admin = makeAdmin();
    const asked = Array.from({ length: 5 }, () => [call('get_family'), say('Você não pode ver isso.')]).flat();
    const chat = await makeChat(new ScriptedModel(...asked), { ...admin, service: () => new Response('{}', { status: 403 }) });
    for (let i = 0; i < 4; i += 1) await chat.send('segredo da conversa');
    expect((await admin.query('bia', CONTROLS)).body.alerts).toEqual([]);
    await chat.send('segredo da conversa');

    const { status, body } = await admin.query('bia', CONTROLS);
    expect(status).toBe(200);
    expect(adminContractErrors(CONTROLS, body)).toEqual([]);
    expect(body.alerts).toEqual([
      { kind: 'service-refusals', userId: 'guilherme', userName: 'Guilherme', familyId: 'fam-1', familyName: 'Família de Guilherme', detectedAt: NOW.toISOString(), counts: { serviceRefusals: 5, executorBlocks: 0, limitedRequests: 0 } },
    ]);
    expect(body.alertRules).toContainEqual({ kind: 'service-refusals', threshold: 5, window: 'ten-minutes' });
    expect(JSON.stringify(body)).not.toContain('segredo');
    // No alert pauses anyone by itself (PQ-349).
    expect(body.pauses).toEqual([]);
    expect((await admin.query('bia', CONTROLS, '?familyId=other')).body.alerts).toEqual([]);
    expect((await admin.query('caio', CONTROLS)).status).toBe(403);
  });

  it('a family that runs out of its month before day 10 raises one too', async () => {
    const admin = makeAdmin();
    const chat = await makeChat(new ScriptedModel({ ...say('Pronto.'), usage: { input: 3_000_000 } }), admin);
    await admin.change('rafa', CAP, { monthlyCapUsd: 2 });
    await chat.send('oi');
    await chat.send('oi');
    expect((await admin.query('bia', CONTROLS)).body.alerts).toMatchObject([{ kind: 'early-monthly-cap', userId: null, familyId: 'fam-1' }]);
  });
});

it('what the chat puts in the table is what the alerts are made of', async () => {
  const table = new FakeTable([], 1);
  const [usage, ledger] = [new DynamoUsageRepository(table, 'agente'), new DynamoUsageLedger(table, 'agente')];
  const [old, first, second] = [refusals('01T10:00', 1), refusals('08T10:00', 2), refusals('08T11:00', 3)];
  for (const each of [old, first, second]) await usage.addSignal(each);
  expect(await ledger.signalsSince('2026-12-05T00:00:00.000Z')).toEqual([first, second]);
});
