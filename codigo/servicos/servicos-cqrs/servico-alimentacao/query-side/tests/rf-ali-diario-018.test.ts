import GetFoodDiary from '@mfp/contracts/nutrition/queries/GetFoodDiary.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { expectResult } from './contract.ts';
import { TODAY, entry, seedEntries } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const day = { memberId: MEMBERS.marina, date: TODAY };
const values = (kcal: number, proteinG: number, carbsG: number, fatG: number) => ({ kcal, proteinG, carbsG, fatG });

/** One serving of the curry with 80 g of rice instead of 46.25 g, and without the coconut milk. */
const curry = () =>
  entry({
    meal: 'lunch',
    kind: 'recipe',
    sourceId: 'R-CURRY',
    name: 'Frango ao curry com arroz',
    values: values(495.8, 44.4, 64, 4.9),
    ingredients: [
      { foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g', measure: null, flexible: true, recipeAmount: 46.25, amount: 80, values: values(167.425, 3.2375, 37, 0.23125) },
      { foodId: 'F-CHICKEN', name: 'Peito de frango', unit: 'g', measure: { measureId: 'fillet', measureName: 'filé', baseAmount: 125 }, flexible: false, recipeAmount: 125, amount: 125, values: values(206.25, 38.75, 0, 4.5) },
      { foodId: 'F-COCO', name: 'Leite de coco', unit: 'mL', measure: null, flexible: false, recipeAmount: 150, amount: 0, values: values(285, 3, 4.5, 28.5) },
    ],
  });

describe('RF-ALI-DIARIO-018 Ver no diário os ingredientes de cada prato', () => {
  it('[RF-ALI-DIARIO-018] C01 Receita registrada mostra os ingredientes', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, curry());
    const { body } = await h.get<Record<string, any>>(PEOPLE.marina, 'GetFoodDiary', day);
    expectResult(GetFoodDiary, body);
    expect(body.entries[0].ingredients).toEqual([
      { foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g', flexible: true, recipeAmount: 46.25, amount: 80, recipeValues: values(167.4, 3.2, 37, 0.2), values: values(289.6, 5.6, 64, 0.4) },
      { foodId: 'F-CHICKEN', name: 'Peito de frango', unit: 'g', measure: { measureId: 'fillet', measureName: 'filé', baseAmount: 125 }, flexible: false, recipeAmount: 125, amount: 125, recipeValues: values(206.3, 38.8, 0, 4.5), values: values(206.3, 38.8, 0, 4.5) },
      // Taken out of the entry: it comes at 0, so "Alterar" can put it back.
      { foodId: 'F-COCO', name: 'Leite de coco', unit: 'mL', flexible: false, recipeAmount: 150, amount: 0, recipeValues: values(285, 3, 4.5, 28.5), values: values(0, 0, 0, 0) },
    ]);
  });

  it('[RF-ALI-DIARIO-018] C06 Registro de antes da mudança', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry({ kind: 'recipe', sourceId: 'R-OLD', name: 'Omelete de legumes' }));
    const { body } = await h.get<Record<string, any>>(PEOPLE.marina, 'GetFoodDiary', day);
    expect(body.entries[0]).not.toHaveProperty('ingredients');
  });
});
