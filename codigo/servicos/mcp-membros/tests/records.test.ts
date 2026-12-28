import { describe, expect, it } from 'vitest';
import { accepted, call, connect, makeWorld, problem } from './helpers.ts';

const LOG = { date: '2026-12-28', meal: 'lunch', items: [{ kind: 'recipe', recipeId: 'r1', quantity: 1 }] };

describe('what goes on record', () => {
  it('[RF-IA-MCP-006] C01 Ação com o nome do cliente: before it goes out, and with what came of it', async () => {
    const world = makeWorld();
    const client = await connect(world);
    const { confirmation_id } = (await call(client, 'delete_recipe', { recipeId: 'r1' })).data;
    expect(world.records).toEqual([]);
    await call(client, 'delete_recipe', { recipeId: 'r1', confirmation_id });
    const made = { actionId: confirmation_id, kind: 'change', client: { name: 'Claude' }, tool: 'delete_recipe', summary: expect.stringContaining('Bolo de cenoura'), confirmation: 'confirmed', userId: 'guilherme', requestedBy: 'Guilherme', familyId: 'f1' };
    expect(world.records).toEqual([expect.objectContaining(made), expect.objectContaining({ ...made, outcome: 'done' })]);
    expect(world.records[0]).not.toHaveProperty('outcome');
  });

  it('does not make a change that cannot be recorded', async () => {
    const world = makeWorld({}, { records: { write: () => Promise.reject(new Error('down')) } });
    expect(await call(await connect(world), 'log_food', LOG)).toMatchObject({ code: 'service_unavailable', message: expect.stringContaining('Nothing was changed') });
    expect(world.services.commands()).toEqual([]);
  });

  it('[RF-IA-MCP-006] C03 Sem valores de saúde: the client gets the value, and the record does not', async () => {
    const world = makeWorld({ RecordProgress: () => accepted({ entryId: 'p1' }) });
    const answer = await call(await connect(world), 'record_progress', { measureId: 'weight', value: 81.4, unit: 'kg', date: '2026-12-28' });
    expect(answer).toMatchObject({ kind: 'done' });
    expect(JSON.stringify(answer)).toContain('81,4');
    expect(world.records).toHaveLength(2);
    expect(JSON.stringify(world.records)).not.toMatch(/81[.,]4/);
  });

  it('[RF-IA-MCP-006] C04 Tentativa recusada: by the service, before or after the preview', async () => {
    const world = makeWorld({ LogFood: () => problem(422, 'x', 'x') });
    const client = await connect(world);
    await call(client, 'log_food', LOG);
    expect(world.records.at(-1)).toMatchObject({ tool: 'log_food', outcome: 'declined', confirmation: 'none', summary: expect.any(String) });
    await call(client, 'log_food', { ...LOG, memberId: 'm-other' });
    expect(world.records.at(-1)).toMatchObject({ tool: 'log_food', outcome: 'declined', targetMemberId: 'm-other' });
  });

  it('[RF-IA-MCP-006] C04 Tentativa recusada: also what this channel did not let through', async () => {
    const world = makeWorld({ LogFood: () => accepted({ entryIds: ['e1'], warnings: [] }) });
    const client = await connect(world);
    await call(client, 'remove_member', { memberId: 'm-marina' });
    expect(world.records).toMatchObject([{ kind: 'change', tool: 'remove_member', outcome: 'declined', targetMemberId: 'm-marina' }]);
    await call(client, 'delete_recipe', { recipeId: 'r1', confirmation_id: 'made-up' });
    expect(world.records.at(-1)).toMatchObject({ tool: 'delete_recipe', outcome: 'declined', confirmation: 'none', summary: expect.stringContaining('Bolo de cenoura') });
    expect(world.records.at(-1)?.actionId).not.toBe('made-up');
    world.controls.levels = { log_food: 'reinforced' };
    await call(client, 'log_food', LOG);
    expect(world.records.at(-1)).toMatchObject({ tool: 'log_food', outcome: 'declined' });
    // What the client sent for a member may be anything, and only an id goes on record.
    await call(client, 'remove_member', { memberId: 'peso 81.4 da Lia' });
    expect(world.records.at(-1)).not.toHaveProperty('targetMemberId');
  });

  it('records what was looked up of someone else, and not of the person', async () => {
    const world = makeWorld();
    const client = await connect(world);
    await call(client, 'get_food_diary', { date: '2026-12-28' });
    expect(world.records).toEqual([]);
    await call(client, 'get_food_diary', { date: '2026-12-28', memberId: 'm-lia' });
    expect(world.records).toMatchObject([{ kind: 'lookup', tool: 'get_food_diary', targetMemberId: 'm-lia', outcome: 'done' }]);
  });

  it('never logs a parameter, an answer or the derived token (RNF-MCPMEM-OBS-001, RNF-MCPMEM-SEG-003)', async () => {
    const world = makeWorld({ GetFoodDiary: () => ({ body: { note: 'texto-da-familia' } }) });
    const client = await connect(world);
    const answers = [await call(client, 'get_food_diary', { date: '2026-12-28', memberId: 'm-lia' }), await call(client, 'record_progress', { measureId: 'weight', value: 81.4, unit: 'kg' })];
    const logs = world.logs.join('\n');
    expect(logs).toContain('get_food_diary');
    for (const secret of ['texto-da-familia', 'm-lia', '81.4', '81,4', 'derived-']) expect(logs, secret).not.toContain(secret);
    expect(JSON.stringify(answers)).not.toContain('derived-');
  });
});

describe('something nobody expected', () => {
  it('stays in the logs, without its message', async () => {
    const world = makeWorld({}, { controls: { read: () => Promise.reject(new Error('peso 81.4 da Lia')) } });
    const answer = await call(await connect(world), 'get_family');
    expect(answer).toMatchObject({ isError: true, code: 'internal_error' });
    const logs = world.logs.join('\n');
    expect(logs).toContain('tool failed');
    for (const text of [logs, JSON.stringify(answer)]) expect(text).not.toContain('81.4');
  });
});
