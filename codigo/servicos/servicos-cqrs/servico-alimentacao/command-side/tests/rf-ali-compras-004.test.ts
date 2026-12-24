import { describe, expect, it } from 'vitest';
import { CURRY_TWICE, SATURDAY, makeShopping, portions } from './shopping-helpers.ts';

describe('RF-ALI-COMPRAS-004 Adicionar, editar e remover um item', () => {
  it('[RF-ALI-COMPRAS-004] C01 Adicionar vários itens seguidos', async () => {
    const s = await makeShopping();
    await s.write('Leite');
    const { itemIds } = await s.write('Papel-toalha', 'Sabão');
    expect(s.toBuy()).toEqual(['Leite', 'Papel-toalha', 'Sabão']);
    expect(itemIds).toEqual([s.idOf('Papel-toalha'), s.idOf('Sabão')]);
    expect(s.h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.ShoppingListUpdated.v1', data: { change: 'added' } });
  });

  it('[RF-ALI-COMPRAS-004] C02 Texto vazio', async () => {
    const s = await makeShopping();
    const reply = await s.send('AddShoppingItems', { texts: ['   '] });
    expect([reply.status, reply.body.code]).toEqual([400, 'validation-failed']);
    expect(s.record()).toBeUndefined();
  });

  it('[RF-ALI-COMPRAS-004] C03 Editar um item escrito', async () => {
    const s = await makeShopping();
    await s.write('Leite', 'Pão');
    await s.ok('UpdateShoppingItem', { itemId: s.idOf('Leite'), text: 'Leite 2 L' });
    expect(s.toBuy()).toEqual(['Leite 2 L', 'Pão']);
  });

  it('[RF-ALI-COMPRAS-004] C04 Editar um item do cardápio', async () => {
    const s = await makeShopping();
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    await s.ok('UpdateShoppingItem', { itemId: s.idOf('Peito de frango'), text: 'Sobrecoxa 1 kg' });
    await s.changeMeal(menuId, { date: SATURDAY, servings: portions(3, 1, 1) });
    expect(s.toBuy()).toEqual(['Cebola: 3 grande', 'Arroz branco cru: 395 g', 'Sobrecoxa 1 kg']);
  });

  it('[RF-ALI-COMPRAS-004] C05 Remover e desfazer', async () => {
    const s = await makeShopping();
    await s.approve(s.draft(CURRY_TWICE));
    const before = s.toBuy();
    const itemId = s.idOf('Arroz branco cru');
    await s.ok('RemoveShoppingItem', { itemId });
    expect(s.toBuy()).toEqual(before.filter((l) => !l.startsWith('Arroz')));
    await s.ok('RestoreShoppingItems', { itemIds: [itemId] });
    expect(s.toBuy()).toEqual(before);
    const again = await s.send('RestoreShoppingItems', { itemIds: [itemId] });
    expect([again.status, again.body.code]).toEqual([404, 'shopping-item-not-found']);
  });

  it('[RF-ALI-COMPRAS-004] C06 Lista no limite', async () => {
    const s = await makeShopping();
    for (let i = 0; i < 15; i += 1) await s.write(...Array.from({ length: 20 }, (_, j) => `Item ${i * 20 + j}`));
    const full = await s.send('AddShoppingItems', { texts: ['Mais um'] });
    expect([full.status, full.body.code]).toEqual([409, 'shopping-list-full']);
    // RN-ALI-COMPRAS-016: the menu's foods go in anyway.
    await s.approve(s.draft(CURRY_TWICE));
    expect(s.toBuy()).toHaveLength(303);
  });

  it('[RN-ALI-COMPRAS-014] mexer num item que outra pessoa já removeu responde 404', async () => {
    const s = await makeShopping();
    await s.write('Leite');
    const itemId = s.idOf('Leite');
    await s.ok('RemoveShoppingItem', { itemId });
    expect((await s.send('UpdateShoppingItem', { itemId, text: 'Pão' })).status).toBe(404);
    expect((await s.send('SetShoppingItemsChecked', { itemIds: [itemId], checked: true })).status).toBe(404);
  });
});
