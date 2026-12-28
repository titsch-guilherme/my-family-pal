// What an AI client did by the MCP, from its event to "Ações do assistente" (RN-IA-MCP-008, ADR-0084 §8).
import type { CloudEvent } from '@mfp/contracts';
import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createMcpActionsHandler } from '../../src/adapters/inbound/sqs/mcp-actions-handler.ts';
import { DynamoActionLog } from '../../src/adapters/outbound/dynamodb/dynamo-action-log.ts';
import { MemoryActionLog } from '../../src/adapters/outbound/memory/memory-action-log.ts';
import { createMcpActionRecorder } from '../../src/application/record-mcp-action.ts';
import { createMcpControls } from '../../src/application/mcp-controls.ts';
import type { Pause } from '../../src/domain/team-controls.ts';
import { makeChat, type Service } from '../chat.ts';
import { contractErrors } from '../contract.ts';
import { FakeTable } from '../fake-table.ts';
import { NOW } from '../helpers.ts';
import { ScriptedModel } from '../scripted-model.ts';

const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active' },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult', role: 'member', status: 'active' },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent', role: null, status: 'active', isGuardianOf: true },
];
const family: Service = ({ query }) => Response.json(query === 'ListFamilyMembers' ? { items: MEMBERS } : { result: {} });

const ACTION = {
  actionId: 'A1', kind: 'change', occurredAt: NOW.toISOString(), userId: 'guilherme', requestedBy: 'Guilherme', familyId: 'fam-1',
  client: { name: 'Claude' }, tool: 'delete_recipe', summary: 'Excluir a receita "Bolo de cenoura"', confirmation: 'confirmed', outcome: 'done',
};

const eventOf = (data: object, type = 'mfp.mcp.MemberActionRecorded.v1') => ({ specversion: '1.0', id: 'E1', source: 'mfp/mcp-membros', type, time: NOW.toISOString(), familyid: 'fam-1', data }) as unknown as CloudEvent;

const chatOf = async (...actions: object[]) => {
  const log = new MemoryActionLog();
  const record = createMcpActionRecorder(log);
  for (const action of actions) await record(eventOf({ ...ACTION, ...action }));
  const { actionsOf } = await makeChat(new ScriptedModel(), { service: family, actions: log });
  return { actionsOf, log };
};

describe('[RF-IA-MCP-006] what was done by the MCP, in the actions of the assistant', () => {
  it('[RF-IA-MCP-006] C01 Ação com o nome do cliente', async () => {
    const page = await (await chatOf({})).actionsOf();
    expect(page.items).toEqual([{ actionId: 'A1', occurredAt: NOW.toISOString(), tool: 'delete_recipe', summary: ACTION.summary, outcome: 'done', confirmation: 'confirmed', client: { name: 'Claude' } }]);
    expect(contractErrors('ListMyAssistantActions', page)).toEqual([]);
  });

  it('[RF-IA-MCP-006] C02 Ação sobre um dependente: who is responsible sees who asked', async () => {
    const lia = { targetMemberId: 'lia', targetName: 'Lia' };
    const { items } = await (await chatOf({ userId: 'marina', requestedBy: 'Marina', ...lia }, { actionId: 'A2', userId: 'marina', requestedBy: 'Marina' })).actionsOf();
    expect(items).toMatchObject([{ actionId: 'A1', requestedBy: 'Marina', target: { memberId: 'lia', displayName: 'Lia' }, client: { name: 'Claude' } }]);
  });

  it('[RF-IA-MCP-006] C03 Sem valores de saúde: keeps only what the contract has', async () => {
    const log = new MemoryActionLog();
    await createMcpActionRecorder(log)(eventOf({ ...ACTION, summary: 'Registrar o peso', value: 81.4, args: { value: 81.4 } }));
    expect(log.all).toHaveLength(1);
    expect(JSON.stringify(log.all)).not.toContain('81.4');
  });

  it('[RF-IA-MCP-006] C04 Tentativa recusada', async () => {
    const { items } = await (await chatOf({ outcome: 'declined' })).actionsOf();
    expect(items).toMatchObject([{ outcome: 'declined', summary: ACTION.summary }]);
  });

  it('what was looked up is on record, and not in the list', async () => {
    const chat = await chatOf({ kind: 'lookup' });
    expect(chat.log.all).toHaveLength(1);
    expect((await chat.actionsOf()).items).toEqual([]);
  });
});

describe('the queue', () => {
  const setup = () => {
    const table = new FakeTable([]);
    const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write() {} } });
    return { table, handler: createMcpActionsHandler(createMcpActionRecorder(new DynamoActionLog(table, 'agente')), worker) };
  };
  const sqs = (...events: object[]) => ({ Records: events.map((detail, i) => ({ messageId: `m${i}`, body: JSON.stringify({ detail }) })) });
  const { outcome: _none, ...SENT } = ACTION;

  it('may give the two records of a change in any order, and more than once', async () => {
    for (const order of [[SENT, ACTION], [ACTION, SENT], [ACTION, SENT, ACTION, SENT]]) {
      const { table, handler } = setup();
      expect(await handler(sqs(...order.map((data) => eventOf({ ...data, targetMemberId: 'lia', targetName: 'Lia' }))))).toEqual({ batchItemFailures: [] });
      expect(table.items.map(({ PK, SK, outcome, channel }) => [PK, SK, outcome, channel])).toEqual([
        ['USER#guilherme#ACTIONS', 'A1', 'done', 'mcp'],
        ['FAMILY#fam-1#MEMBER#lia#ACTIONS', 'A1', 'done', 'mcp'],
      ]);
    }
  });

  it('gets back what failed or does not follow the contract, and other events pass', async () => {
    const { table, handler } = setup();
    table.conflicts = 1;
    expect(await handler(sqs(eventOf(SENT), eventOf({ ...ACTION, client: undefined }), eventOf({}, 'mfp.mcp.Other.v1')))).toEqual({ batchItemFailures: [{ itemIdentifier: 'm0' }, { itemIdentifier: 'm1' }] });
    expect(table.items).toEqual([]);
  });
});

describe('what the team set, for the MCP', () => {
  const read = (...pauses: Array<Partial<Pause>>) =>
    createMcpControls({ clock: { now: () => NOW }, controls: { controlsOf: async () => ({ exception: undefined, pauses: pauses as Pause[] }) } })({ familyId: 'fam-1', personId: 'guilherme' });

  it('a pause in force stops it, and one that is over does not', async () => {
    expect(await read()).toEqual({ paused: false, levels: {} });
    expect(await read({ until: null })).toEqual({ paused: true, levels: {} });
    expect(await read({ until: '2020-01-01' })).toEqual({ paused: false, levels: {} });
  });
});
