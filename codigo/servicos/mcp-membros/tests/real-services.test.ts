import { describe, expect, it } from 'vitest';
// The real services, in memory: the same world where the conversations of the assistant are tested (ADR-0085 §3).
import { PEOPLE, makeWorld as makeServices } from '../../api-agente/tests/conversations/world.ts';
import { ScriptedModel } from '../../api-agente/tests/scripted-model.ts';
import { call, connect, makeWorld, namesOf, type Said } from './helpers.ts';

const NOW = new Date('2026-12-08T13:30:00.000Z');
const TODAY = '2026-12-08';

const setup = async () => {
  const world = await makeServices(new ScriptedModel());
  const person = (name: string): string => PEOPLE[name as 'guilherme'].userId;
  const access = { check: () => Promise.resolve({ state: 'granted', familyId: world.family.familyId } as const) };
  const mcp = makeWorld({}, { fetcher: world.fetcher, access, tokens: { issue: ({ personId }) => Promise.resolve(`token-of-${person(personId)}`) }, now: () => NOW });
  return { ...world, mcp, guilherme: await connect(mcp), marina: await connect(mcp, 'marina') };
};

const confirmed = async (client: Parameters<typeof call>[0], tool: string, args: Record<string, unknown>): Promise<Said> => {
  const preview = await call(client, tool, args);
  expect(preview).toMatchObject({ kind: 'preview' });
  return await call(client, tool, { ...args, confirmation_id: preview.data.confirmation_id });
};

describe('over the real services', () => {
  it('[RF-IA-MCP-004] C02 Alterar: what is logged is in the diary', async () => {
    const { guilherme } = await setup();
    const { items } = (await call(guilherme, 'search_foods', { text: 'ovo' })).data as { items: Array<{ foodId: string }> };
    const foodId = items[0]?.foodId;
    expect(await call(guilherme, 'log_food', { date: TODAY, meal: 'breakfast', items: [{ kind: 'food', foodId, measureId: 'gram', quantity: 100 }] })).toMatchObject({ kind: 'done' });
    expect(JSON.stringify((await call(guilherme, 'get_food_diary', { date: TODAY })).data)).toContain(foodId);
  });

  it('[RF-IA-MCP-005] C02 Confirmar: a recipe created here is deleted once', async () => {
    const { guilherme } = await setup();
    const { items } = (await call(guilherme, 'search_foods', { text: 'ovo' })).data as { items: Array<{ foodId: string }> };
    const created = await call(guilherme, 'create_recipe', { name: 'Omelete', servings: 1, meals: ['breakfast'], ingredients: [{ foodId: items[0]?.foodId, measureId: 'gram', quantity: 100 }] });
    const { id } = created.data.item as { id: string };
    expect(await call(guilherme, 'get_recipe', { recipeId: id })).toMatchObject({ data: { name: 'Omelete' } });
    expect(await confirmed(guilherme, 'delete_recipe', { recipeId: id })).toMatchObject({ kind: 'done' });
    expect(await call(guilherme, 'get_recipe', { recipeId: id })).toMatchObject({ code: 'not_found' });
  });

  it('[RF-IA-MCP-004] C04 O serviço dá a palavra final', async () => {
    const { guilherme, marina, mcp } = await setup();
    expect(await namesOf(marina)).not.toContain('promote_member_to_admin');
    expect(await call(marina, 'create_invite', { invitedName: 'Rafa' })).toMatchObject({ isError: true });
    expect(mcp.records.at(-1)).toMatchObject({ tool: 'create_invite', outcome: 'declined' });
    expect(await confirmed(marina, 'rename_family', { name: 'Outra' })).toMatchObject({ isError: true });
    expect(mcp.records.at(-1)).toMatchObject({ tool: 'rename_family', outcome: 'declined' });
    expect(JSON.stringify((await call(guilherme, 'get_family')).data)).not.toContain('Outra');
  });

  it('[RF-IA-MCP-004] C05 Outra família', async () => {
    const { guilherme } = await setup();
    for (const tool of ['get_member_profile', 'list_goals', 'get_dietary_restrictions']) expect(await call(guilherme, tool, { memberId: 'someone-else' }), tool).toMatchObject({ code: 'not_found' });
  });

  it('[RF-IA-MCP-004] C07 Ação que depende do aparelho', async () => {
    const { guilherme } = await setup();
    const answer = await call(guilherme, 'create_invite', { invitedName: 'Rafa' });
    expect(answer).toMatchObject({ kind: 'done', data: { openInApp: { path: expect.stringContaining('Share') } } });
    expect(JSON.stringify(answer)).not.toMatch(/\/invite\//);
  });
});
