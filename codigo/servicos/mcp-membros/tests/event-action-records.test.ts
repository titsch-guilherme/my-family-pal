import type { PutEventsCommand } from '@aws-sdk/client-eventbridge';
import MemberActionRecorded from '@mfp/contracts/mcp/events/MemberActionRecorded.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { EventActionRecords } from '../src/adapters/outbound/eventbridge/event-action-records.ts';
import type { ActionRecord } from '../src/ports/action-records.ts';
import { call, connect, makeWorld, problem } from './helpers.ts';

const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(MemberActionRecorded);

const bus = (FailedEntryCount = 0) => {
  const sent: PutEventsCommand['input'][] = [];
  return { sent, records: new EventActionRecords({ send: async ({ input }) => (sent.push(input), { FailedEntryCount }) }, 'the-bus', () => 'E1') };
};

const RECORD: ActionRecord = { actionId: 'A1', kind: 'change', occurredAt: '2026-12-28T15:00:00.000Z', userId: 'u-1', requestedBy: 'Guilherme', familyId: 'f1', client: { name: 'Claude' }, tool: 'delete_recipe', summary: 'Excluir a receita', confirmation: 'confirmed' };

describe('the record of the actions, on the bus', () => {
  it('goes as an event of this server, that says the client', async () => {
    const { sent, records } = bus();
    await records.write(RECORD);
    expect(sent).toEqual([{ Entries: [{ EventBusName: 'the-bus', Source: 'mfp/mcp-membros', DetailType: 'mfp.mcp.MemberActionRecorded.v1', Detail: expect.any(String) }] }]);
    expect(JSON.parse(sent[0]?.Entries?.[0]?.Detail ?? '')).toMatchObject({ specversion: '1.0', id: 'E1', type: 'mfp.mcp.MemberActionRecorded.v1', familyid: 'f1', actortype: 'user', actorid: 'u-1', actorvia: 'mcp', actorclient: 'Claude', data: RECORD });
  });

  it('is not written when the bus did not take it', async () => {
    await expect(bus(1).records.write(RECORD)).rejects.toThrow('did not take');
  });

  it('every record of a call follows the contract', async () => {
    const { sent, records } = bus();
    const world = makeWorld({ RecordProgress: () => problem(422, 'x', 'x') }, { records });
    const client = await connect(world);
    const { confirmation_id } = (await call(client, 'delete_recipe', { recipeId: 'r1' })).data;
    await call(client, 'delete_recipe', { recipeId: 'r1', confirmation_id });
    await call(client, 'record_progress', { measureId: 'weight', value: 81.4, unit: 'kg' });
    await call(client, 'get_food_diary', { date: '2026-12-28', memberId: 'm-lia' });
    await call(client, 'remove_member', { memberId: 'm-marina' });
    expect(sent).toHaveLength(6);
    for (const { Entries } of sent) expect(validate((JSON.parse(Entries?.[0]?.Detail ?? '') as { data: unknown }).data), JSON.stringify(validate.errors)).toBe(true);
  });
});
