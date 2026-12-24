import { describe, expect, it } from 'vitest';
import { CURRY_TWICE, SATURDAY, makeShopping, portions } from './shopping-helpers.ts';

describe('RF-ALI-COMPRAS-007 Limpar os comprados', () => {
  it('[RF-ALI-COMPRAS-007] C01 Limpar e desfazer', async () => {
    const s = await makeShopping();
    await s.write('Alface', 'Azeite', 'Café', 'Pão', 'Leite');
    for (const name of ['Alface', 'Azeite', 'Café', 'Pão']) await s.check(name);
    const before = s.bought();
    const { itemIds } = await s.ok('ClearCheckedShoppingItems');
    expect(itemIds).toHaveLength(4);
    expect(s.bought()).toEqual([]);
    expect(s.toBuy()).toEqual(['Leite']);
    await s.ok('RestoreShoppingItems', { itemIds });
    expect(s.bought().toSorted()).toEqual(before.toSorted());
  });

  it('[RF-ALI-COMPRAS-007] C02 Limpar não pede tudo de novo', async () => {
    const s = await makeShopping();
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    await s.check('Peito de frango');
    await s.ok('ClearCheckedShoppingItems');
    // The same 3.5 portions, shared in another way.
    await s.changeMeal(menuId, { date: SATURDAY, servings: portions(1, 1.5, 1) });
    expect(s.toBuy()).toEqual(['Cebola: 2 grande', 'Arroz branco cru: 325 g']);
  });

  it('[RF-ALI-COMPRAS-007] C03 Comprado antigo some sozinho', async () => {
    const s = await makeShopping();
    await s.write('Café', 'Pão');
    await s.check('Café');
    s.clock.setUTCDate(s.clock.getUTCDate() + 30);
    await s.check('Pão');
    expect(s.bought()).toEqual(['Pão']);
  });
});
