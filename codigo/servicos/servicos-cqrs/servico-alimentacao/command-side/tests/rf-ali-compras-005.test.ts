import { describe, expect, it } from 'vitest';
import { PEOPLE } from './helpers.ts';
import { CURRY_TWICE, SATURDAY, makeShopping, portions } from './shopping-helpers.ts';

describe('RF-ALI-COMPRAS-005 Marcar como comprado e desmarcar', () => {
  it('[RF-ALI-COMPRAS-005] C01 Marcar um item', async () => {
    const s = await makeShopping();
    await s.write('Parmesão', 'Leite', 'Pão');
    await s.check('Leite');
    await s.check('Parmesão');
    expect(s.toBuy()).toEqual(['Pão']);
    expect(s.bought()).toEqual(['Parmesão', 'Leite']);
  });

  it('[RF-ALI-COMPRAS-005] C03 Desmarcar', async () => {
    const s = await makeShopping();
    await s.write('Parmesão', 'Leite');
    await s.check('Parmesão');
    await s.check('Parmesão', false);
    expect(s.toBuy()).toEqual(['Leite', 'Parmesão']);
    expect(s.bought()).toEqual([]);
  });

  it('[RF-ALI-COMPRAS-005] C04 Duas pessoas marcando ao mesmo tempo', async () => {
    const s = await makeShopping();
    await s.write('Parmesão', 'Cebola', 'Leite');
    await Promise.all([s.check('Parmesão'), s.check('Cebola', true, PEOPLE.marina)]);
    expect(s.toBuy()).toEqual(['Leite']);
    expect(s.bought().toSorted()).toEqual(['Cebola', 'Parmesão']);
  });

  it('[RN-ALI-COMPRAS-010] desmarcar um alimento que já tem linha soma nela', async () => {
    const s = await makeShopping();
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    await s.check('Peito de frango');
    await s.changeMeal(menuId, { date: SATURDAY, servings: portions(3, 2.5, 2) });
    const bought = s.record()!.checked[0]!.itemId;
    await s.ok('SetShoppingItemsChecked', { itemIds: [bought], checked: false });
    expect(s.toBuy().filter((l) => l.startsWith('Peito de frango'))).toEqual(['Peito de frango: 1380 g']);
    expect(s.bought()).toEqual([]);
  });
});
