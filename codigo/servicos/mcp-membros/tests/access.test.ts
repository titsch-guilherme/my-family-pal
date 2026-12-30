import { describe, expect, it } from 'vitest';
import type { Access } from '../src/ports/member-access.ts';
import { DEFINITIONS } from '../src/adapters/outbound/assistant/tool-definitions.ts';
import { call, connect, makeWorld, namesOf } from './helpers.ts';

describe('access to the server, on every call', () => {
  it('[RF-IA-MCP-001] C01 Nasce desligado: no tool reads or changes anything', async () => {
    const world = makeWorld();
    const client = await connect(world, 'marina');
    world.access.set('marina', { state: 'not_granted' });
    for (const { name } of DEFINITIONS) expect(await call(client, name), name).toMatchObject({ isError: true, code: 'access_not_granted' });
    await expect(client.listTools()).rejects.toThrow('does not have access');
    expect(world.services.received).toEqual([]);
    expect(world.issued).toEqual([]);
  });

  it('[RF-IA-MCP-001] C02 Liberar um membro não libera a família', async () => {
    const world = makeWorld();
    world.access.set('marina', { state: 'not_granted' });
    expect(await call(await connect(world, 'guilherme'), 'get_family')).toMatchObject({ kind: 'result' });
    expect(await call(await connect(world, 'marina'), 'get_family')).toMatchObject({ code: 'access_not_granted' });
  });

  it('[RF-IA-MCP-001] C04 Acesso retirado: the next call is refused, with the same login', async () => {
    const world = makeWorld();
    const client = await connect(world);
    expect((await call(client, 'get_family')).isError).toBe(false);
    world.access.set('guilherme', { state: 'not_granted' });
    expect(await call(client, 'get_family')).toMatchObject({ code: 'access_not_granted' });
  });

  it('[RF-IA-MCP-001] C06 the access does not go to another family', async () => {
    const world = makeWorld();
    const client = await connect(world);
    world.access.set('guilherme', { state: 'granted', familyId: 'the-family-before' });
    expect(await call(client, 'get_family')).toMatchObject({ code: 'access_not_granted' });
    await expect(client.listTools()).rejects.toThrow('does not have access');
    expect(world.services.received.map(({ operation }) => operation)).not.toContain('GetFamily');
  });

  it('[RF-IA-MCP-001] C05 Dependente não entra, even if the access were on record', async () => {
    const world = makeWorld();
    const client = await connect(world, 'lia');
    expect(await call(client, 'get_family')).toMatchObject({ code: 'access_not_granted' });
    expect(world.services.received.map(({ operation }) => operation)).not.toContain('GetFamily');
  });

  it('[RF-IA-MCP-001] C07 Assistente pausado: nothing is read, and the same client goes on after the pause', async () => {
    const world = makeWorld();
    const client = await connect(world);
    world.controls.paused = true;
    expect(await call(client, 'get_family')).toMatchObject({ code: 'assistant_paused' });
    expect(world.services.received).toEqual([]);
    world.controls.paused = false;
    expect(await call(client, 'get_family')).toMatchObject({ kind: 'result' });
  });

  it('[RF-IA-MCP-002] C09 Conta de e-mail e senha: with the Google of another e-mail, the client hears that there is no access', async () => {
    const world = makeWorld();
    world.access.set('someone', { state: 'not_granted' });
    expect(await call(await connect(world, 'someone'), 'get_family')).toMatchObject({ code: 'access_not_granted', message: expect.stringContaining('support@my-family-pal.com') });
  });

  it('[RF-IA-MCP-003] C02 Sem aceite não funciona: says where the notice is in the app', async () => {
    const world = makeWorld();
    const client = await connect(world);
    world.access.set('guilherme', { state: 'consent_required' });
    expect(await call(client, 'get_food_diary', { date: '2026-12-28' })).toMatchObject({ code: 'consent_required', nextStep: 'open-app', openInApp: { url: 'http://localhost:4030/app/assistant' } });
    expect(world.services.received).toEqual([]);
  });

  it('[RF-IA-MCP-010] C03 Período terminado: says where the person allows this client', async () => {
    const world = makeWorld();
    const client = await connect(world);
    world.access.set('guilherme', { state: 'approval_required' });
    expect(await call(client, 'get_food_diary', { date: '2026-12-28' })).toMatchObject({ code: 'client_approval_required', nextStep: 'open-app', openInApp: { url: 'http://localhost:4030/app/assistant/mcp' } });
    expect(world.services.received).toEqual([]);
  });

  it.each(['[RF-IA-MCP-003] C04 Voltar atrás', '[RF-IA-MCP-007] C02 Desconectar'])('%s: an ended connection has to sign in again', async () => {
    const access = new Map<string, Access>([['phone', { state: 'ended' }]]);
    const world = makeWorld({}, { access: { check: ({ connectionId }) => Promise.resolve(access.get(connectionId) ?? { state: 'granted', familyId: 'f1' }) } });
    await expect(connect(world, 'guilherme.phone').then((client) => call(client, 'get_family'))).rejects.toThrow();
    expect(world.services.received).toEqual([]);
    const response = await world.app.inject({
      method: 'POST',
      url: '/mcp',
      headers: { authorization: 'Bearer guilherme.phone', 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      payload: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_family', arguments: {} } },
    });
    expect(response.statusCode).toBe(401);
    expect(response.headers['www-authenticate']).toContain('resource_metadata=');
    // The access goes on: another connection of the same person is not affected.
    expect(await call(await connect(world, 'guilherme.laptop'), 'get_family')).toMatchObject({ kind: 'result' });
  });
});

describe('tools of the assistant', () => {
  it('[RF-IA-MCP-004] C03 Lista conforme o papel', async () => {
    const world = makeWorld();
    const [admin, member] = [await namesOf(await connect(world, 'guilherme')), await namesOf(await connect(world, 'marina'))];
    const onlyAdmin = ['create_invite', 'promote_member_to_admin', 'rename_family', 'revoke_admin_role'];
    expect(admin).toEqual(expect.arrayContaining(onlyAdmin));
    expect(admin.filter((name) => !member.includes(name))).toEqual(onlyAdmin);
  });

  it('[RF-IA-MCP-004] C06 Ferramentas de proposta ficam de fora, and nothing speaks of them', async () => {
    const { tools } = await (await connect(makeWorld())).listTools();
    expect(JSON.stringify(tools)).not.toContain('propose_');
    const names = tools.map(({ name }) => name);
    expect(names).toEqual(expect.arrayContaining(['log_food', 'create_recipe', 'create_workout', 'set_workout_plan']));
    for (const own of ['ask_to_choose', 'pick_photo', 'list_my_assistant_actions']) expect(names).not.toContain(own);
  });
});
