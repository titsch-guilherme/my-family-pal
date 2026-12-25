import { describe, expect, it } from 'vitest';
import { buyingMeasure, shownAmount } from '../src/domain/shopping.ts';
import { CURRY_TWICE, SATURDAY, TUESDAY, WEEK, makeShopping } from './shopping-helpers.ts';

describe('RF-ALI-COMPRAS-002 Receber na lista os ingredientes do cardápio aprovado', () => {
  it('[RF-ALI-COMPRAS-002] C01 Aprovar o cardápio preenche a lista', async () => {
    const s = await makeShopping();
    await s.write('Parmesão');
    await s.approve(s.draft(CURRY_TWICE));
    expect(s.toBuy()).toEqual(['Parmesão', 'Cebola: 2 grande', 'Arroz branco cru: 325 g', 'Peito de frango: 875 g']);
  });

  it('[RF-ALI-COMPRAS-002] C02 Rascunho não mexe na lista', async () => {
    const s = await makeShopping();
    await s.write('Parmesão');
    const { version } = s.record()!;
    const menuId = s.draft(CURRY_TWICE);
    await s.changeMeal(menuId, { date: SATURDAY, recipeId: s.recipes['Sopa de abobrinha'] });
    await s.h.ok({ userId: 'U-GUILHERME', role: 'admin' }, 'GenerateWeeklyMenu', { familyId: s.record()!.familyId, weekStart: WEEK, replaceExisting: true });
    expect(s.toBuy()).toEqual(['Parmesão']);
    expect(s.record()!.version).toBe(version);
  });

  it('[RF-ALI-COMPRAS-002] C03 O mesmo alimento em duas receitas', async () => {
    const s = await makeShopping();
    await s.approve(s.draft([...CURRY_TWICE, { date: '2026-12-17', recipe: 'Arroz com frango grelhado' }]));
    expect(s.toBuy().filter((l) => l.startsWith('Peito de frango'))).toEqual(['Peito de frango: 1400 g']);
  });

  it('[RF-ALI-COMPRAS-002] C04 Aprovar no meio da semana', async () => {
    const s = await makeShopping('2026-12-16T15:00:00.000Z');
    await s.approve(s.draft(CURRY_TWICE));
    expect(s.toBuy()).toContain('Peito de frango: 440 g');
  });

  it('[RF-ALI-COMPRAS-002] C05 Ingrediente flexível ajustado', async () => {
    const s = await makeShopping();
    const rice = s.foods['Arroz branco cru'];
    await s.approve(s.draft([{ date: TUESDAY, recipe: 'Frango ao curry com arroz', ingredientAmounts: [{ [rice]: 60 }, { [rice]: 60 }, { [rice]: 46 }] }]));
    const line = s.record()!.toBuy.find((i) => i.kind === 'menu' && i.foodId === rice);
    expect(line).toMatchObject({ weeks: { [WEEK]: 166 } });
  });

  it('[RN-ALI-COMPRAS-006] arredonda sempre para cima, e não compra por medida de cozinha', () => {
    expect([shownAmount(323.75, null), shownAmount(437.5, null), shownAmount(1000, null), shownAmount(1001, null)]).toEqual([325, 440, 1000, 1010]);
    expect(buyingMeasure({ measureId: 'm', measureName: 'xícara', baseAmount: 200 })).toBeNull();
    expect(buyingMeasure({ measureId: 'gram', measureName: 'g', baseAmount: 1 })).toBeNull();
    expect(buyingMeasure({ measureId: 'm', measureName: 'caixinha', baseAmount: 200 })).not.toBeNull();
  });

  it('[RN-ALI-COMPRAS-011] alimento novo entra no fim, sem mexer na ordem da família', async () => {
    const s = await makeShopping();
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    await s.ok('UpdateShoppingItem', { itemId: s.idOf('Peito de frango'), beforeItemId: s.idOf('Cebola') });
    await s.changeMeal(menuId, { date: SATURDAY, recipeId: s.recipes['Sopa de abobrinha'] });
    expect(s.toBuy().map((l) => l.split(':')[0])).toEqual(['Peito de frango', 'Cebola', 'Arroz branco cru', 'Abobrinha']);
  });
});
