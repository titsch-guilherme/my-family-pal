import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE } from './helpers.ts';
import { CURRY_TWICE, makeShopping } from './shopping-helpers.ts';

describe('RF-ALI-COMPRAS-001 Ver a lista de compras da família', () => {
  it('[RF-ALI-COMPRAS-001] C02 A mesma lista para todos', async () => {
    const s = await makeShopping();
    await s.write('Papel-toalha');
    await s.ok('AddShoppingItems', { texts: ['Leite'] }, PEOPLE.marina);
    expect(s.toBuy()).toEqual(['Papel-toalha', 'Leite']);
    expect([...s.h.store.records.keys()].filter((k) => k.includes('#shopping#'))).toEqual([`${FAMILY}#shopping#list`]);
  });

  it('[RF-ALI-COMPRAS-001] C04 Dependente com conta usa a lista', async () => {
    const s = await makeShopping();
    await s.ok('AddShoppingItems', { texts: ['Maçã'] }, PEOPLE.lia);
    await s.check('Maçã', true, PEOPLE.lia);
    expect(s.bought()).toEqual(['Maçã']);
  });

  it('[RF-ALI-COMPRAS-001] C06 Quem não é da família', async () => {
    const s = await makeShopping();
    await s.write('Leite');
    const itemId = s.idOf('Leite');
    const commands: Array<[string, object]> = [
      ['PrepareShoppingList', {}],
      ['AddShoppingItems', { texts: ['Maçã'] }],
      ['UpdateShoppingItem', { itemId, text: 'Maçã' }],
      ['SetShoppingItemsChecked', { itemIds: [itemId], checked: true }],
      ['RemoveShoppingItem', { itemId }],
      ['ClearCheckedShoppingItems', {}],
      ['RestoreShoppingItems', { itemIds: [itemId] }],
    ];
    for (const [name, body] of commands) expect((await s.send(name, body, PEOPLE.outsider)).status, name).toBe(403);
    expect(s.toBuy()).toEqual(['Leite']);
  });

  it('[RN-ALI-COMPRAS-003] o primeiro uso monta a lista com o cardápio já aprovado, de hoje em diante', async () => {
    const s = await makeShopping('2026-12-16T15:00:00.000Z');
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    s.h.store.records.delete(`${FAMILY}#shopping#list`);
    await s.ok('PrepareShoppingList', {}, PEOPLE.lia);
    expect(s.toBuy()).toEqual(['Cebola: 1 grande', 'Arroz branco cru: 165 g', 'Peito de frango: 440 g']);
    const events = s.h.store.outbox.length;
    await s.ok('PrepareShoppingList');
    expect(s.h.store.outbox).toHaveLength(events);
  });
});
