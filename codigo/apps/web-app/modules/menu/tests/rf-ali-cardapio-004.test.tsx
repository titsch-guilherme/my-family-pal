// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, mealNames, NEXT_WEEK, renderMenu } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';

const WED = '2026-12-16';
const adjust = `/menu/meal?week=${NEXT_WEEK}&date=${WED}&meal=dinner`;

describe('RF-ALI-CARDAPIO-004 Ajustar uma refeição', () => {
  it('[RF-ALI-CARDAPIO-004] C01 Trocar a receita: o jantar de quarta passa a usar a receita escolhida', async () => {
    const h = await renderMenu(adjust, { state: await stateWithDraft() });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Salada de grão-de-bico/ }));
    await waitFor(() => expect(mealNames()).toEqual(['Salada de grão-de-bico']));
    await click('Salvar');
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}&day=${WED}`));
    expect(h.calls.updateMeal).toHaveBeenCalledWith('familia-exemplo', h.state.menus[NEXT_WEEK]!.menuId, { date: WED, meal: 'dinner', recipeId: 'receita-salada-de-grao-de-bico' });
    expect(h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === WED && m.meal === 'dinner')!.recipeName).toBe('Salada de grão-de-bico');
    expect(await screen.findByText('Refeição salva.')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-004] C02 Ajustar porção manualmente: a porção fica marcada como manual', async () => {
    const h = await renderMenu(adjust, { state: await stateWithDraft() });
    fireEvent.change(await screen.findByLabelText('Marina'), { target: { value: '1,5' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: WED, meal: 'dinner', servings: [{ memberId: 'marina', servings: 1.5 }] });
    expect(h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === WED && m.meal === 'dinner')!.servings.find((s) => s.memberId === 'marina')).toEqual({ memberId: 'marina', servings: 1.5, manual: true });
  });

  it('[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível: avisa e pede confirmação (permitido)', async () => {
    await renderMenu(adjust, { state: await stateWithDraft() });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Mamão com aveia/ }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Usar “Mamão com aveia” no jantar?' });
    expect(within(confirm).getByText(/a categoria não combina com o jantar/)).toBeTruthy();
    fireEvent.click(within(confirm).getByRole('button', { name: 'Usar mesmo assim' }));
    await waitFor(() => expect(mealNames()).toEqual(['Mamão com aveia']));
  });
});
