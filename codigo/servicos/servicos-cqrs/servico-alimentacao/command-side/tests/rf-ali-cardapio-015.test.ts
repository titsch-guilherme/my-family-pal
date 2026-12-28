import PreviewMenuDay from '@mfp/contracts/nutrition/queries/PreviewMenuDay.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { BOTH, CURRY, SATURDAY, makeWorld } from './flexible-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, devActor } from './helpers.ts';
import { menuOf } from './menu-helpers.ts';

const { guilherme, marina } = MEMBERS;
const matchesContract = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 }).compile(PreviewMenuDay.properties.result);
type World = Awaited<ReturnType<typeof makeWorld>>;

const adjust = async (w: World, change: object) => {
  const res = await w.h.app.inject({
    method: 'POST',
    url: '/api/nutrition/v1/queries/PreviewMenuDay',
    headers: { 'x-dev-actor': devActor(PEOPLE.guilherme.userId, { [FAMILY]: 'admin' }) },
    payload: { familyId: FAMILY, date: SATURDAY, choices: [], adjust: change },
  });
  const body = res.json();
  expect(res.statusCode, JSON.stringify(body)).toBe(200);
  expect(matchesContract(body), JSON.stringify(matchesContract.errors)).toBe(true);
  return body.adjusted as Record<string, any>;
};
const riceOf = (w: World, memberId: string) => w.changed('lunch', memberId)['Arroz branco cru'];

const world = async () => {
  const w = await makeWorld(BOTH);
  await w.targets(guilherme, { carbsG: 236 });
  await w.targets(marina, { carbsG: 220 });
  await w.generate();
  return w;
};

describe('RF-ALI-CARDAPIO-015 Ajustar a refeição pela barra e ver o impacto no dia de cada pessoa', () => {
  it('[RF-ALI-CARDAPIO-015] C02 Trocar de pessoa sem perder o ajuste: as duas mudanças entram juntas', async () => {
    const w = await world();
    const rice = w.foods['Arroz branco cru'];
    await w.change({ meal: 'lunch', ingredientAmounts: [{ memberId: guilherme, foodId: rice, amount: 100 }, { memberId: marina, foodId: rice, amount: 50 }] });
    expect([riceOf(w, guilherme), riceOf(w, marina)]).toEqual([100, 50]);
    // Who was not touched stays with what the menu calculated.
    expect(riceOf(w, MEMBERS.lia)).toBeUndefined();
  });

  it('[RF-ALI-CARDAPIO-015] C06 Voltar ao calculado', async () => {
    const w = await world();
    const rice = w.foods['Arroz branco cru'];
    const calculated = [riceOf(w, guilherme), riceOf(w, marina)];
    await w.change({ meal: 'lunch', servings: [{ memberId: marina, servings: 2 }], ingredientAmounts: [{ memberId: marina, foodId: rice, amount: 10 }, { memberId: guilherme, foodId: rice, amount: 15 }] });
    const before = structuredClone(menuOf(w.h));
    const { meal } = await adjust(w, { meal: 'lunch', recalculate: [marina] });
    const members = meal.flexibleIngredients[0].members;
    expect(members.find((m: any) => m.memberId === marina)).toMatchObject({ amount: calculated[1], manual: false });
    // Only hers: what Guilherme set by hand stays. And nothing was saved yet.
    expect(members.find((m: any) => m.memberId === guilherme)).toMatchObject({ amount: 15, manual: true });
    expect(menuOf(w.h)).toEqual(before);
    await w.change({ meal: 'lunch', recalculate: [marina] });
    expect([riceOf(w, guilherme), riceOf(w, marina)]).toEqual([15, calculated[1]]);
    expect(w.serving('lunch', marina)).toMatchObject({ servings: 1, manual: false });
  });

  it('[RN-ALI-CARDAPIO-020] a prévia da troca é o que a troca salva', async () => {
    const w = await world();
    const { meal, dayTotals } = await adjust(w, { meal: 'dinner', recipeId: w.recipes[CURRY] });
    expect(meal).toMatchObject({ recipeName: CURRY, itemKind: 'recipe', ingredients: expect.arrayContaining([expect.objectContaining({ name: 'Arroz branco cru', flexible: true, amountPerServing: 46.25 })]) });
    expect(dayTotals.map((t: any) => t.memberId)).toEqual(expect.arrayContaining([guilherme, marina, MEMBERS.lia]));
    await w.change({ meal: 'dinner', recipeId: w.recipes[CURRY] });
    const saved = w.changed('dinner', guilherme)['Arroz branco cru'];
    expect(meal.flexibleIngredients[0].members.find((m: any) => m.memberId === guilherme).amount).toBeCloseTo((saved as number) ?? 46.25, 1);
  });

  it('[RN-ALI-CARDAPIO-009] sem ingrediente flexível, a porção da troca mantém as calorias', async () => {
    const w = await world();
    // From a dinner of 600 kcal to a snack of 200 kcal: three servings for who has a target.
    const swapped = await adjust(w, { meal: 'dinner', recipeId: w.recipes['Lanche'] });
    const servings = Object.fromEntries(swapped.meal.servings.map((s: any) => [s.memberId, s.servings]));
    expect(servings[guilherme]).toBe(Math.min(3, 3 * w.serving('dinner', guilherme).servings));
    expect(servings[MEMBERS.lia]).toBe(1);
  });
});
