// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { FoodsError } from '../src/domain/foods-gateway.ts';
import { button, click, formReady, heading, meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

const VO = 'alimento-pao-de-queijo-da-vo';
const ARROZ = 'alimento-arroz-branco-cozido';
const check = (name: string) => screen.getByRole('checkbox', { name }) as HTMLInputElement;
const onTheMenu = () => screen.getByRole('region', { name: 'No cardápio' });

describe('RF-ALI-ALIMENTO-019 Refeições em que o alimento entra no cardápio', () => {
  it('[RF-ALI-ALIMENTO-019] C01 Marcar as refeições de um alimento da família', async () => {
    const state = createFakeFoodsState();
    state.menuMeals = {};
    const h = await renderFoods(`/foods/${VO}`, { state });
    await heading('Pão de queijo da vó');
    expect(within(onTheMenu()).getByText('Não usado')).toBeTruthy();
    fireEvent.click(within(onTheMenu()).getByRole('button', { name: /Usar ao gerar o cardápio/ }));
    await formReady();
    expect(await heading('Usar no cardápio')).toBeTruthy();
    expect(screen.getByText('O cardápio pode sugerir Pão de queijo da vó nas refeições marcadas, na medida padrão. Sem nenhuma marcada, ele só entra pelo diário.')).toBeTruthy();
    fireEvent.click(check('Lanches'));
    fireEvent.click(check('Café da manhã'));
    await click('Salvar');
    await heading('Pão de queijo da vó');
    expect(h.calls.setFoodMenuMeals).toHaveBeenCalledWith(expect.any(String), VO, ['breakfast', 'afternoon_snack', 'late_snack']);
    expect(await within(onTheMenu()).findByText('Café da manhã · Lanches')).toBeTruthy();
    expect(screen.getByText('Refeições do cardápio salvas.')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-019] C01 desmarcar tudo volta a "Não usado"', async () => {
    const h = await renderFoods(`/foods/${VO}/menu`);
    await formReady();
    expect([check('Café da manhã').checked, check('Almoço e jantar').checked, check('Lanches').checked]).toEqual([true, false, true]);
    fireEvent.click(check('Café da manhã'));
    fireEvent.click(check('Lanches'));
    await click('Salvar');
    await heading('Pão de queijo da vó');
    expect(h.state.menuMeals[VO]).toEqual([]);
    expect(await within(onTheMenu()).findByText('Não usado')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-019] C02 Marcar um alimento do catálogo base', async () => {
    const h = await renderFoods(`/foods/${ARROZ}/menu`);
    await formReady();
    const before = h.state.family.length;
    fireEvent.click(check('Lanches'));
    await click('Salvar');
    await heading('Arroz branco cozido');
    expect(await within(onTheMenu()).findByText('Lanches')).toBeTruthy();
    // Still the base item: nothing was copied to the family.
    expect(h.state.family).toHaveLength(before);
    expect(await button('Adicionar ao catálogo da família')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-019] um dependente só vê a marcação (RN-ALI-CARDAPIO-013)', async () => {
    await renderFoods(`/foods/${VO}`, { persona: 'dependent' });
    await heading('Pão de queijo da vó');
    expect(within(onTheMenu()).getByText('Café da manhã · Lanches')).toBeTruthy();
    expect(within(onTheMenu()).queryByRole('button')).toBeNull();
    cleanup();
    await renderFoods(`/foods/${VO}/menu`, { persona: 'dependent' });
    expect(await screen.findByText('Não foi possível carregar')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-019] a recusa do serviço aparece na tela, sem sair dela', async () => {
    await renderFoods(`/foods/${VO}/menu`, { gateway: { setFoodMenuMeals: () => Promise.reject(new FoodsError('concurrent-update')) } });
    await formReady();
    await click('Salvar');
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(check('Lanches')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-019] C03 "Comi o planejado" registra o alimento do cardápio na medida dele', async () => {
    const state = createFakeFoodsState();
    state.diary.planned['guilherme']!['2026-12-12'] = [
      { meal: 'dinner', itemKind: 'food', recipeId: VO, recipeName: 'Pão de queijo da vó', portion: 1.5, kcal: 180, serving: { quantity: 1, measureId: 'medida-unidade', measureName: 'unidade', baseAmount: 40, baseUnit: 'g' } },
    ];
    const h = await renderFoods('/diary', { state });
    expect((await meal('Jantar')).textContent).toContain('No cardápio: Pão de queijo da vó · 1,5 unidade · 180 kcal');
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
    const sheet = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    expect(within(sheet).getByRole('option', { name: 'unidade' })).toBeTruthy();
    fireEvent.change(within(sheet).getByLabelText('Quantidade'), { target: { value: '2' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    // It has milk, and Guilherme avoids lactose (RF-ALI-DIARIO-006 C07).
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Registrar' }));
    expect(await screen.findByText('Jantar registrado: Pão de queijo da vó, 2 unidades.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), { memberId: 'guilherme', date: '2026-12-12', meal: 'dinner', servings: 2 });
    await waitFor(() => expect(h.state.diary.entries.at(-1)).toMatchObject({ kind: 'food', sourceId: VO, quantity: 2, fromMenu: true, values: { kcal: 240 } }));
  });

  it('[RF-ALI-ALIMENTO-019] C03 um alimento sem medida própria aparece em gramas', async () => {
    const state = createFakeFoodsState();
    state.diary.planned['guilherme']!['2026-12-12'] = [
      { meal: 'dinner', itemKind: 'food', recipeId: ARROZ, recipeName: 'Arroz branco cozido', portion: 1.5, kcal: 192, serving: { quantity: 100, measureId: 'gram', measureName: 'gram', baseAmount: 100, baseUnit: 'g' } },
    ];
    await renderFoods('/diary', { state });
    expect((await meal('Jantar')).textContent).toContain('Arroz branco cozido · 150 g · 192 kcal');
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
    const sheet = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    expect(within(sheet).getByRole('option', { name: 'porção (100 g)' })).toBeTruthy();
  });
});
