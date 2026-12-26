// Recipes of a family for the operators (RF-BKO-API-004): the family's own commands, with the team as author.
import { describe, expect, it } from 'vitest';
import { MemoryDirectory } from '../src/adapters/outbound/memory/memory-directory.ts';
import { MemoryBaseCatalog, MemoryWriteStore } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { adminRecipeCommands } from '../src/application/admin-recipe-commands.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, NOW, PEOPLE, exampleDirectory } from './helpers.ts';
import { ARROZ, FRANGO, RECIPE, recipeOf } from './recipe-helpers.ts';

const PANQUECA = { ...RECIPE, name: 'Panqueca de aveia', ingredients: [{ foodId: FRANGO, measureId: 'gram', quantity: 100 }, { foodId: ARROZ, measureId: 'gram', quantity: 200 }] };

const withRecipe = async () => {
  const h = await makeAdminHarness();
  const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', PANQUECA);
  return { ...h, recipeId };
};

describe('management of the recipes of a family', () => {
  it('[RF-BKO-API-004] C01 Corrigir ingrediente: recomputes the recipe exactly as the app does', async () => {
    const { ok, confirm, recipeId, trail, ...h } = await withRecipe();
    const ingredients = [{ foodId: FRANGO, measureId: 'gram', quantity: 250 }, PANQUECA.ingredients[1]];
    const twin = await ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { ...PANQUECA, name: 'Gêmea' });
    await ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId: twin.recipeId, ingredients });
    const others = [...h.store.records].filter(([key]) => !key.includes(recipeId) && !key.includes('#guard#'));

    const { status, body, effect } = await confirm('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, ingredients });

    expect(status, JSON.stringify(body)).toBe(200);
    const [mine, app] = [recipeOf(h as never, recipeId), recipeOf(h as never, twin.recipeId)];
    expect(mine).toMatchObject({ name: 'Panqueca de aveia', perServing: app?.['perServing'], ingredients: app?.['ingredients'], version: 2 });
    // Only the recipe: nothing else of the family (the generated menus included) is written.
    expect([...h.store.records].filter(([key]) => !key.includes(recipeId) && !key.includes('#guard#'))).toEqual(others);
    expect(h.eventTypes().at(-1)).toBe('RecipeUpdated');
    expect(h.store.outbox.at(-1)).toMatchObject({ actortype: 'admin' });
    expect(effect).toContain('cardápios já gerados não mudam');
    expect(effect).toContain('ingredientes de Peito de frango grelhado: 100 g para Peito de frango grelhado: 250 g');
    expect(trail.records.at(-1)).toMatchObject({
      operation: 'AdminUpdateRecipe',
      operatorId: 'bia',
      familyId: FAMILY,
      target: { type: 'family', id: FAMILY },
      reason: REASON,
      result: 'done',
      changes: [
        { field: 'recipe', before: 'Panqueca de aveia', after: 'Panqueca de aveia' },
        { field: 'ingredients', before: ['Peito de frango grelhado: 100 g'], after: ['Peito de frango grelhado: 250 g'] },
      ],
    });
  });

  it('[RF-BKO-API-004] C02 Criar receita em nome da equipe: the team is the author, never the operator', async () => {
    const { confirm, eventTypes, ...h } = await makeAdminHarness();
    const { status, body, effect } = await confirm('bia', 'AdminCreateRecipe', { ...RECIPE, name: 'Arroz integral' });
    expect(status, JSON.stringify(body)).toBe(200);
    const saved = recipeOf(h as never, body.result.recipeId);
    expect(saved).toMatchObject({ name: 'Arroz integral', createdBy: 'mfp-team', servings: 4 });
    expect(JSON.stringify([...h.store.records.values()])).not.toMatch(/bia|Caso 4821/);
    expect(eventTypes()).toEqual(['RecipeCreated']);
    expect(effect).toBe('A receita "Arroz integral" entra no catálogo da família, com o autor "Equipe My Family Pal".');
  });

  it('[RF-BKO-API-004] C03 Excluir: the rules of the app and the effect in the trail', async () => {
    const { confirm, preview, recipeId, trail, eventTypes, ...h } = await withRecipe();
    const { status, effect } = await confirm('rafa', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId });
    expect(status).toBe(200);
    expect(recipeOf(h as never, recipeId)).toBeUndefined();
    expect(eventTypes().at(-1)).toBe('RecipeDeleted');
    expect(effect).toBe('A receita "Panqueca de aveia" sai do catálogo da família. O diário e os cardápios já gerados não mudam.');
    expect(trail.records.at(-1)).toMatchObject({ operation: 'AdminDeleteRecipe', operatorId: 'rafa', reason: REASON, result: 'done', changes: [{ field: 'recipe', before: 'Panqueca de aveia' }] });
    expect(await preview('rafa', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId })).toMatchObject({ status: 404, body: { code: 'recipe-not-found' } });
  });

  it('[RF-BKO-API-004] C03 Excluir: the use case alone deletes on the version it read, and says what left', async () => {
    const store = new MemoryWriteStore();
    const data = { recipeId: 'R1', familyId: FAMILY, name: 'Panqueca de aveia', version: 3 };
    await store.commit({ puts: [{ record: { familyId: FAMILY, kind: 'recipe', id: 'R1', version: 3, data }, expectedVersion: 0 }], deletes: [], events: [], meta: {} as never });
    let seq = 0;
    const deps = { store, baseCatalog: new MemoryBaseCatalog([]), directory: new MemoryDirectory([exampleDirectory()]), clock: { now: () => NOW }, ids: { next: () => `ID${++seq}` } };
    const { deleteRecipe } = adminRecipeCommands(deps);
    const session = { operator: { operatorId: 'bia' } } as never;
    const call = { ctx: { correlationId: 'c', traceparent: '' }, idempotency: { recordFor: () => undefined } } as never;
    const body = { familyId: FAMILY, recipeId: 'R1' };
    await deleteRecipe.preview(body, session);
    expect(await store.get(FAMILY, 'recipe', 'R1')).toBeDefined();
    expect(await deleteRecipe.execute(body, session, call)).toMatchObject({ aggregateId: 'R1', changes: [{ field: 'recipe', before: 'Panqueca de aveia' }] });
    expect(await store.get(FAMILY, 'recipe', 'R1')).toBeUndefined();
  });

  it('writes nothing in the preview, and refuses there what the app refuses', async () => {
    const { preview, recipeId, store, eventTypes } = await withRecipe();
    const before = structuredClone([...store.records]);
    expect((await preview('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, servings: 8 })).body.result).toMatchObject({ target: { type: 'family', id: FAMILY }, effect: expect.stringContaining('porções de 4 para 8') });
    const refused = await preview('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, ingredients: [{ foodId: 'nao-existe', measureId: 'gram', quantity: 1 }] });
    expect(refused.status).toBeGreaterThanOrEqual(400);
    expect((await preview('bia', 'AdminCreateRecipe', { ...RECIPE, familyId: 'no-such-family' }))).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
    expect([...store.records]).toEqual(before);
    expect(eventTypes()).toEqual(['RecipeCreated']);
  });

  it('[RF-BKO-API-004] C01 Corrigir ingrediente: keeps the names in the language the operator asks for, and says so', async () => {
    const { ok, confirm, ...h } = await makeAdminHarness(seedBaseFoods().map((f) => (f.foodId === ARROZ ? { ...f, name: 'Rice, cooked', names: { 'pt-BR': f.name } } : f)));
    const { recipeId } = await ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', PANQUECA);
    const rice = () => recipeOf(h as never, recipeId)?.['ingredients'].find((i: { foodId: string }) => i.foodId === ARROZ).name;
    expect(rice()).toBe('Rice, cooked');
    const { effect } = await confirm('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, locale: 'pt-BR' });
    expect(rice()).toBe('Arroz branco cozido');
    expect(effect).toContain('ingredientes de Rice, cooked: 200 g para Arroz branco cozido: 200 g');
  });

  it('says that only the measure of an ingredient changed, though the grams are the same', async () => {
    const { ok, confirm, trail } = await makeAdminHarness();
    const spoon = { foodId: ARROZ, measureId: 'medida-escumadeira', quantity: 1 };
    const { recipeId } = await ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { ...PANQUECA, ingredients: [spoon] });
    const { effect } = await confirm('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, ingredients: [{ foodId: ARROZ, measureId: 'gram', quantity: 90 }] });
    expect(effect).toMatch(/ingredientes de .*: 1 escumadeira \(90 g\) para .*: 90 g\./);
    expect(trail.records.at(-1)?.changes).toEqual([
      expect.objectContaining({ field: 'recipe' }),
      { field: 'ingredients', before: [expect.stringMatching(/1 escumadeira \(90 g\)$/)], after: [expect.stringMatching(/: 90 g$/)] },
    ]);
  });

  it('keeps the instructions out of the trail, and the reason out of the logs', async () => {
    const { confirm, recipeId, trail, logs } = await withRecipe();
    const { effect } = await confirm('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, name: 'Panqueca', instructions: 'Texto novo do preparo.' });
    expect(effect).toContain('Mudam: nome para "Panqueca"; modo de preparo.');
    expect(trail.records.at(-1)?.changes).toEqual([{ field: 'recipe', before: 'Panqueca de aveia', after: 'Panqueca' }, { field: 'instructions' }]);
    expect(logs.join('')).not.toMatch(/Caso 4821|Texto novo/);
  });

  it('is for the platform administrator and the support only, and always with a reason', async () => {
    const { admin, preview, recipeId } = await withRecipe();
    expect((await preview('caio', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId })).status).toBe(403);
    expect((await admin('bia', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId, dryRun: true })).status).toBe(400);
    expect((await admin('bia', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId, reason: REASON })).status).toBe(400);
  });

  it('repeats the answer of the same key instead of creating twice', async () => {
    const { admin, preview, store } = await makeAdminHarness();
    const { confirmationId } = (await preview('bia', 'AdminCreateRecipe', RECIPE)).body.result;
    const body = { ...RECIPE, reason: REASON, confirmationId };
    const first = await admin('bia', 'AdminCreateRecipe', body, 'the-same-key-1');
    expect(await admin('bia', 'AdminCreateRecipe', body, 'the-same-key-1')).toEqual(first);
    expect([...store.records.keys()].filter((key) => key.includes('#recipe#'))).toHaveLength(1);
  });
});

describe('trail of the refusals', () => {
  it('[RF-BKO-AUDIT-001] C04 Falha também é registrada: refused by the role and by a rule of the domain, with the code', async () => {
    const { preview, recipeId, trail } = await withRecipe();
    expect((await preview('caio', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId })).status).toBe(403);
    expect(trail.records.at(-1)).toMatchObject({ operatorId: 'caio', operation: 'AdminDeleteRecipe', result: 'refused', code: 'role_not_allowed' });
    expect((await preview('bia', 'AdminDeleteRecipe', { familyId: FAMILY, recipeId: 'nope' })).status).toBe(404);
    expect(trail.records.at(-1)).toMatchObject({ operatorId: 'bia', operation: 'AdminDeleteRecipe', familyId: FAMILY, result: 'refused', code: 'recipe-not-found' });
  });

  it('[RF-BKO-AUDIT-001] C04 Falha também é registrada: the use case refuses with a code for the trail', async () => {
    const deps = { store: new MemoryWriteStore(), baseCatalog: new MemoryBaseCatalog([]), directory: new MemoryDirectory([exampleDirectory()]), clock: { now: () => NOW }, ids: { next: () => 'ID' } };
    const refusal = adminRecipeCommands(deps).deleteRecipe.preview({ familyId: FAMILY, recipeId: 'nope' }, { operator: { operatorId: 'bia' } } as never);
    await expect(refusal).rejects.toMatchObject({ code: 'recipe-not-found' });
  });
});
