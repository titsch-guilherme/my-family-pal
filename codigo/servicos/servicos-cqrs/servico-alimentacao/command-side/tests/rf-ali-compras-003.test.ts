import { describe, expect, it } from 'vitest';
import { CURRY_TWICE, NEXT_WEEK, SATURDAY, makeShopping, portions } from './shopping-helpers.ts';

const filled = async () => {
  const s = await makeShopping();
  const menuId = s.draft(CURRY_TWICE);
  await s.approve(menuId);
  return { ...s, menuId };
};

describe('RF-ALI-COMPRAS-003 Manter a lista em dia quando o cardápio muda', () => {
  it('[RF-ALI-COMPRAS-003] C01 Tirar uma refeição do cardápio', async () => {
    const s = await filled();
    await s.write('Leite');
    await s.changeMeal(s.menuId, { date: SATURDAY, recipeId: s.recipes['Sopa de abobrinha'] });
    expect(s.toBuy().slice(0, 4)).toEqual(['Cebola: 1 grande', 'Arroz branco cru: 165 g', 'Peito de frango: 440 g', 'Leite']);
  });

  it('[RF-ALI-COMPRAS-003] C02 Precisa de mais depois de comprado', async () => {
    const s = await filled();
    await s.check('Peito de frango');
    // 3.5 + 7.5 portions of 125 g: 1,375 g.
    await s.changeMeal(s.menuId, { date: SATURDAY, servings: portions(3, 2.5, 2) });
    expect(s.toBuy()).toContain('Peito de frango: 500 g');
    expect(s.bought()).toEqual(['Peito de frango: 875 g']);
  });

  it('[RF-ALI-COMPRAS-003] C03 Precisa de menos depois de comprado', async () => {
    const s = await filled();
    await s.check('Peito de frango');
    await s.changeMeal(s.menuId, { date: SATURDAY, recipeId: s.recipes['Sopa de abobrinha'] });
    expect(s.toBuy().some((l) => l.startsWith('Peito de frango'))).toBe(false);
    expect(s.bought()).toEqual(['Peito de frango: 875 g']);
  });

  it('[RF-ALI-COMPRAS-003] C04 Item removido não volta na mesma semana', async () => {
    const s = await filled();
    await s.ok('RemoveShoppingItem', { itemId: s.idOf('Arroz branco cru') });
    await s.changeMeal(s.menuId, { date: SATURDAY, servings: portions(3, 1, 1) });
    expect(s.toBuy().some((l) => l.startsWith('Arroz'))).toBe(false);
    await s.approve(s.draft([{ date: '2026-12-22', recipe: 'Frango ao curry com arroz' }], NEXT_WEEK));
    expect(s.toBuy()).toContain('Arroz branco cru: 165 g');
  });

  it('[RF-ALI-COMPRAS-003] C05 Gerar o cardápio de novo', async () => {
    const s = await filled();
    const before = s.toBuy();
    const again = s.draft([{ date: SATURDAY, recipe: 'Frango ao curry com arroz' }]);
    await s.write('Leite');
    expect(s.toBuy()).toEqual([...before, 'Leite']);
    await s.approve(again);
    expect(s.toBuy()).toEqual(['Cebola: 1 grande', 'Arroz branco cru: 165 g', 'Peito de frango: 440 g', 'Leite']);
  });

  it('[RF-ALI-COMPRAS-003] C06 A semana termina', async () => {
    const s = await makeShopping();
    await s.approve(s.draft([{ date: SATURDAY, recipe: 'Moqueca' }]));
    await s.write('Papel-toalha');
    expect(s.toBuy()).toEqual(['Leite de coco: 350 mL', 'Papel-toalha']);
    // 23:00 on Sunday in New York is already Monday in UTC: the week ends on the client's day.
    s.clock.setTime(Date.parse('2026-12-21T04:00:00.000Z'));
    await s.h.send({ userId: 'U-GUILHERME', role: 'admin' }, 'AddShoppingItems', { familyId: s.record()!.familyId, texts: ['Leite'] }, { 'x-time-zone': 'America/New_York' });
    expect(s.toBuy()).toEqual(['Leite de coco: 350 mL', 'Papel-toalha', 'Leite']);
    s.clock.setTime(Date.parse('2026-12-21T15:00:00.000Z'));
    await s.write('Café');
    expect(s.toBuy()).toEqual(['Papel-toalha', 'Leite', 'Café']);
  });

  it('[RN-ALI-COMPRAS-007] o alimento de duas semanas soma numa linha, e só a semana que termina sai dela', async () => {
    const s = await filled();
    await s.approve(s.draft([{ date: '2026-12-22', recipe: 'Frango ao curry com arroz' }], NEXT_WEEK));
    // 875 + 437.5 g.
    expect(s.toBuy()).toContain('Peito de frango: 1320 g');
    s.clock.setTime(Date.parse('2026-12-21T15:00:00.000Z'));
    await s.write('Leite');
    expect(s.toBuy()).toContain('Peito de frango: 440 g');
  });
});
