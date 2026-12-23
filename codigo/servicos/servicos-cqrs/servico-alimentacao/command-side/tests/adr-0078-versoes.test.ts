// ADR-0078, amendment of 2026-12-20 (DEC-900): in nutrition the aggregate is the document. Every accepted command answers
// `versions` with each document it wrote or removed, as `<kind>/<id>`, and the idempotent replay answers the same.
import { Headers } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { BOLO, FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Versions = ReadonlyArray<{ aggregateId: string; version: number }>;
const versionsOf = (body: object) => (body as { versions?: Versions }).versions ?? [];
const TODAY = '2026-12-08';
const WEEK = '2026-12-07';
/** What `versions` of a query takes for an id (contract pattern): neither `/`, `:` nor `,`. */
const PAIR = /^[a-z]+\/[^/:,]+$/;

const setup = async () => {
  const h = await makeHarness();
  const send = async (name: string, payload: object, key?: string) => {
    const reply = await h.send(PEOPLE.guilherme, name, { familyId: FAMILY, ...payload }, key ? { [Headers.idempotencyKey]: key } : {});
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
    for (const v of versionsOf(reply.body)) expect(v.aggregateId, name).toMatch(PAIR);
    return reply.body;
  };
  const { foodId } = (await send('CreateFood', BOLO)).result as { foodId: string };
  const recipeOf = (name: string) => ({ name, servings: 2, meals: ['breakfast'], ingredients: [{ foodId, measureId: 'gram', quantity: 100 }] });
  return { h, send, foodId, recipeOf };
};

describe('ADR-0078 versions nos commands da alimentação (DEC-900)', () => {
  it('[RF-APP-DADOS-006] a food changed answers itself and each recipe recomputed with it, without the uniqueness markers', async () => {
    const { send, foodId, recipeOf } = await setup();
    const created = await send('CreateRecipe', recipeOf('Torrada'));
    const recipeId = created.aggregateId as string;
    expect(versionsOf(created)).toEqual([{ aggregateId: `recipe/${recipeId}`, version: 1 }]);
    const changed = await send('UpdateFood', { foodId, name: 'Pão da esquina' });
    expect(versionsOf(changed)).toEqual([
      { aggregateId: `food/${foodId}`, version: 2 },
      { aggregateId: `recipe/${recipeId}`, version: 2 },
    ]);
  });

  it('[RF-APP-DADOS-006] a change that writes nothing answers no version', async () => {
    const { send, foodId } = await setup();
    expect(versionsOf(await send('UpdateFood', { foodId, name: BOLO.name }))).toEqual([]);
  });

  it('[RF-APP-DADOS-006] logging answers each entry, and deleting it the version after the last one', async () => {
    const { send, foodId } = await setup();
    const logged = await send('LogFood', { memberId: MEMBERS.guilherme, date: TODAY, meal: 'breakfast', items: [{ kind: 'food', foodId, measureId: 'gram', quantity: 50 }, { kind: 'food', foodId, measureId: 'gram', quantity: 20 }] });
    const { entryIds } = logged.result as unknown as { entryIds: string[] };
    const idOf = (entryId: string) => `entry/${MEMBERS.guilherme}#${TODAY}#${entryId}`;
    expect(versionsOf(logged)).toEqual(entryIds.map((e) => ({ aggregateId: idOf(e), version: 1 })));
    const first = entryIds[0]!;
    expect(versionsOf(await send('UpdateDiaryEntry', { entryId: first, quantity: 60 }))).toEqual([{ aggregateId: idOf(first), version: 2 }]);
    expect(versionsOf(await send('DeleteDiaryEntry', { entryId: first }))).toEqual([{ aggregateId: idOf(first), version: 3 }]);
  });

  it('[RF-APP-DADOS-006] targets, restrictions, favorite, menu and guide answer the document each one writes', async () => {
    const { send, foodId, recipeOf } = await setup();
    const targets = { mode: 'grams', proteinG: 100, carbsG: 200, fatG: 60, origin: 'manual' };
    // The version of the history goes with the target (DEC-317): it is not a document to wait for.
    expect(versionsOf(await send('SetMemberMacroTargets', { memberId: MEMBERS.guilherme, targets }))).toEqual([{ aggregateId: `targets/${MEMBERS.guilherme}`, version: 1 }]);
    expect(versionsOf(await send('DeleteMemberMacroTargets', { memberId: MEMBERS.guilherme }))).toEqual([{ aggregateId: `targets/${MEMBERS.guilherme}`, version: 2 }]);
    expect(versionsOf(await send('SetDietaryRestrictions', { memberId: MEMBERS.guilherme, diet: 'vegetarian', restrictions: [] }))).toEqual([{ aggregateId: `restrictions/${MEMBERS.guilherme}`, version: 1 }]);
    expect(versionsOf(await send('SetFavoriteItem', { memberId: MEMBERS.guilherme, itemKind: 'food', itemId: foodId, favorite: true }))).toEqual([{ aggregateId: `favorite/${MEMBERS.guilherme}#food#${foodId}`, version: 1 }]);
    await send('CreateRecipe', recipeOf('Torrada'));
    expect(versionsOf(await send('GenerateWeeklyMenu', { weekStart: WEEK }))).toEqual([{ aggregateId: `menu/${WEEK}`, version: 1 }]);
    expect(versionsOf(await send('DismissMenuSetupGuide', {}))).toEqual([{ aggregateId: `guide/${MEMBERS.guilherme}#menu`, version: 1 }]);
  });

  it('[RF-APP-DADOS-006] removing a food and a recipe answers them, and the replay repeats the same versions', async () => {
    const { send, foodId, recipeOf } = await setup();
    const recipeId = (await send('CreateRecipe', recipeOf('Torrada'))).aggregateId as string;
    const removed = await send('DeleteRecipe', { recipeId }, 'key-replay-0001');
    expect(versionsOf(removed)).toEqual([{ aggregateId: `recipe/${recipeId}`, version: 2 }]);
    expect(versionsOf(await send('DeleteRecipe', { recipeId }, 'key-replay-0001'))).toEqual(versionsOf(removed));
    expect(versionsOf(await send('DeleteFood', { foodId }))).toEqual([{ aggregateId: `food/${foodId}`, version: 2 }]);
  });
});
