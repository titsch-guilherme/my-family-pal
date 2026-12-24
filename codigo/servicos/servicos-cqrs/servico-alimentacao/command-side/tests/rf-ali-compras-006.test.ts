import { describe, expect, it } from 'vitest';
import { PEOPLE } from './helpers.ts';
import { makeShopping } from './shopping-helpers.ts';

describe('RF-ALI-COMPRAS-006 Mudar a ordem dos itens', () => {
  it('[RF-ALI-COMPRAS-006] C01 Arrastar um item', async () => {
    const s = await makeShopping();
    await s.write('Parmesão', 'Arroz', 'Cebola');
    await s.ok('UpdateShoppingItem', { itemId: s.idOf('Cebola'), beforeItemId: s.idOf('Parmesão') }, PEOPLE.marina);
    expect(s.toBuy()).toEqual(['Cebola', 'Parmesão', 'Arroz']);
    await s.ok('UpdateShoppingItem', { itemId: s.idOf('Cebola'), beforeItemId: null });
    expect(s.toBuy()).toEqual(['Parmesão', 'Arroz', 'Cebola']);
  });
});
