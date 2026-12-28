import { describe, expect, it } from 'vitest';
import { DEFINITIONS } from '../src/adapters/outbound/assistant/tool-definitions.ts';
import { MemoryMemberStore } from '../src/adapters/outbound/memory/memory-member-store.ts';
import { highest } from '../src/domain/confirmation.ts';
import { accepted, call, connect, makeWorld, type World } from './helpers.ts';

const RECIPE = { recipeId: 'r1' };
const later = (world: World, ms: number) => {
  world.clock.now = new Date(world.clock.now.getTime() + ms);
};

describe('two steps', () => {
  it('[RF-IA-MCP-005] C01 Prévia primeiro: what goes away, in the words of the app, and nothing changes', async () => {
    const world = makeWorld();
    const answer = await call(await connect(world), 'delete_recipe', RECIPE);
    expect(answer).toMatchObject({ kind: 'preview', data: { effect: expect.stringContaining('Bolo de cenoura'), details: [{ label: 'effect', value: expect.any(String) }], confirmation_id: expect.any(String), expiresAt: '2026-12-28T15:05:00.000Z' } });
    expect(world.services.commands()).toEqual([]);
    // Not even by mistake: the token of a preview only reads.
    expect(world.issued).toEqual([{}]);
  });

  it('[RF-IA-MCP-005] C02 Confirmar: made once', async () => {
    const world = makeWorld();
    const client = await connect(world);
    const { confirmation_id } = (await call(client, 'delete_recipe', RECIPE)).data;
    later(world, 4 * 60_000);
    const answers = await Promise.all([1, 2].map(() => call(client, 'delete_recipe', { ...RECIPE, confirmation_id })));
    expect(answers.map(({ kind, code }) => kind ?? code).toSorted()).toEqual(['confirmation_invalid', 'done']);
    const commands = world.services.commands();
    expect(commands.map(({ operation, body }) => [operation, body])).toEqual([['DeleteRecipe', { familyId: 'f1', recipeId: 'r1' }]]);
    expect(commands[0]?.headers.get('idempotency-key')).toBe(`mcp-${String(confirmation_id)}`);
  });

  it('[RF-IA-MCP-005] C03 Confirmação que não vale: late, of another client, person or data', async () => {
    const world = makeWorld();
    const client = await connect(world, 'guilherme.phone');
    const preview = async () => (await call(client, 'delete_recipe', RECIPE)).data.confirmation_id;
    const id = await preview();
    const invalid = { isError: true, code: 'confirmation_invalid' };
    expect(await call(await connect(world, 'guilherme.laptop'), 'delete_recipe', { ...RECIPE, confirmation_id: id })).toMatchObject(invalid);
    expect(await call(await connect(world, 'marina.phone'), 'delete_recipe', { ...RECIPE, confirmation_id: id })).toMatchObject(invalid);
    expect(await call(client, 'delete_recipe', { recipeId: 'r2', confirmation_id: id })).toMatchObject(invalid);
    expect(await call(client, 'delete_food', { foodId: 'r1', confirmation_id: id })).toMatchObject(invalid);
    later(world, 5 * 60_000);
    expect(await call(client, 'delete_recipe', { ...RECIPE, confirmation_id: id })).toMatchObject(invalid);
    expect(world.services.commands()).toEqual([]);
  });

  it('[RF-IA-MCP-005] C03 asks again when what is there is no longer what the person saw', async () => {
    let name = 'Bolo de cenoura';
    const world = makeWorld({ GetRecipe: () => ({ body: { recipeId: 'r1', name } }) });
    const client = await connect(world);
    const { confirmation_id } = (await call(client, 'delete_recipe', RECIPE)).data;
    name = 'Bolo da avó';
    expect(await call(client, 'delete_recipe', { ...RECIPE, confirmation_id })).toMatchObject({ code: 'confirmation_invalid' });
    expect(world.services.commands()).toEqual([]);
  });

  it('[RF-IA-MCP-005] C04 Só no app: says where, and reads only who the person is', async () => {
    const world = makeWorld();
    const client = await connect(world);
    for (const { name } of DEFINITIONS.filter(({ confirmation }) => confirmation === 'reinforced')) {
      expect(await call(client, name, { memberId: 'm-marina', confirmation_id: 'x' })).toMatchObject({ code: 'open_in_app', nextStep: 'open-app', openInApp: { url: 'http://localhost:4030/app/family', path: expect.stringContaining('Family >') } });
    }
    expect(new Set(world.services.received.map(({ operation }) => operation))).toEqual(new Set(['GetMyContext', 'GetMyPreferences']));
  });

  it('[RF-IA-MCP-005] C06 Exigência a mais da equipe: only ever raises the level', async () => {
    const world = makeWorld({ LogFood: () => accepted({ entryIds: ['e1'], warnings: [] }) });
    const client = await connect(world);
    const args = { date: '2026-12-28', meal: 'lunch', items: [{ kind: 'recipe', recipeId: 'r1', quantity: 1 }] };
    world.controls.levels = { log_food: 'simple', delete_recipe: 'none' };
    const { confirmation_id } = (await call(client, 'log_food', args)).data;
    expect(world.services.commands()).toEqual([]);
    // The level was known before: the preview could not write.
    expect(world.issued).toEqual([{}]);
    expect(await call(client, 'delete_recipe', RECIPE)).toMatchObject({ kind: 'preview' });
    expect(await call(client, 'log_food', { ...args, confirmation_id })).toMatchObject({ kind: 'done' });
    world.controls.levels = { log_food: 'reinforced' };
    expect(await call(client, 'log_food', args)).toMatchObject({ code: 'open_in_app' });
    expect(highest('simple', undefined)).toBe('simple');
    expect(highest('none', 'reinforced')).toBe('reinforced');
  });

  it('[RF-IA-MCP-005] C07 Muitas alterações seguidas: the 6th in 5 minutes has a preview, over all the clients', async () => {
    const world = makeWorld({ LogFood: () => accepted({ entryIds: ['e1'], warnings: [] }) });
    const [phone, laptop] = [await connect(world, 'guilherme.phone'), await connect(world, 'guilherme.laptop')];
    const args = { date: '2026-12-28', meal: 'lunch', items: [{ kind: 'recipe', recipeId: 'r1', quantity: 1 }] };
    const { confirmation_id: first } = (await call(phone, 'delete_recipe', RECIPE)).data;
    expect(await call(phone, 'delete_recipe', { ...RECIPE, confirmation_id: first })).toMatchObject({ kind: 'done' });
    for (let index = 0; index < 4; index += 1) expect(await call(index % 2 ? phone : laptop, 'log_food', args)).toMatchObject({ kind: 'done' });
    const sixth = await call(laptop, 'log_food', args);
    expect(sixth).toMatchObject({ kind: 'preview' });
    expect(world.services.commands()).toHaveLength(5);
    expect(await call(laptop, 'log_food', { ...args, confirmation_id: sixth.data.confirmation_id })).toMatchObject({ kind: 'done' });
    later(world, 5 * 60_000);
    expect(await call(phone, 'log_food', args)).toMatchObject({ kind: 'done' });
  });

  it('[RF-IA-MCP-005] C01 no tool of simple or reinforced confirmation sends a command on its first call (RNF-MCPMEM-SEG-004)', async () => {
    const world = makeWorld();
    const sensitive = DEFINITIONS.filter(({ confirmation }) => confirmation === 'simple' || confirmation === 'reinforced');
    expect(sensitive.length).toBeGreaterThan(20);
    const client = await connect(world);
    for (const { name, inputSchema } of sensitive) {
      later(world, 60_000);
      const args: Record<string, unknown> = Object.fromEntries(inputSchema.required.map((param) => [param, /date|week/i.test(param) ? '2026-12-28' : 'm-lia']));
      expect((await call(client, name, args)).kind, name).not.toBe('done');
    }
    // Whatever the data is, the token of a first call takes no command.
    expect(world.issued.length).toBeGreaterThan(15);
    expect(world.issued.filter(({ writes }) => writes)).toEqual([]);
    expect(world.services.commands()).toEqual([]);
  });

  it('shares the last free change between two calls at once', async () => {
    const store = new MemoryMemberStore();
    const now = new Date();
    const taken = await Promise.all(Array.from({ length: 8 }, () => store.takeFreeChange('p1', now)));
    expect(taken.filter(Boolean)).toHaveLength(5);
  });
});
