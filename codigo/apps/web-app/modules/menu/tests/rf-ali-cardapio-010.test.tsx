// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';

const MON = '2026-12-14';
const TUE = '2026-12-15';

describe('RF-ALI-CARDAPIO-010 Replicar (duplicar) uma refeição', () => {
  it('[RF-ALI-CARDAPIO-010] C01 Replicar uma refeição: o destino passa a ter a mesma receita e as mesmas porções', async () => {
    const h = await renderMenu(`/menu/meal?week=${NEXT_WEEK}&date=${MON}&meal=dinner`, { state: await stateWithDraft() });
    await click('Repetir em outros dias');
    const sheet = await screen.findByRole('dialog', { name: 'Repetir o jantar de segunda em' });
    fireEvent.click(within(sheet).getByRole('checkbox', { name: 'Terça, 15' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Repetir em 1 dia' }));
    expect(await screen.findByText('Refeição repetida em 1 dia.')).toBeTruthy();
    expect(h.calls.duplicateMeal).toHaveBeenCalledWith('familia-exemplo', h.state.menus[NEXT_WEEK]!.menuId, { date: MON, meal: 'dinner' }, [{ date: TUE, meal: 'dinner' }]);
    const meals = h.state.menus[NEXT_WEEK]!.meals;
    const source = meals.find((m) => m.date === MON && m.meal === 'dinner')!;
    const copy = meals.find((m) => m.date === TUE && m.meal === 'dinner')!;
    expect(copy.recipeId).toBe(source.recipeId);
    expect(copy.servings).toEqual(source.servings);
  });

  it('[RF-ALI-CARDAPIO-010] C02 Cópia independente: mudar a origem não muda a cópia', async () => {
    const h = await renderMenu(`/menu/meal?week=${NEXT_WEEK}&date=${MON}&meal=dinner`, { state: await stateWithDraft() });
    await click('Repetir em outros dias');
    const sheet = await screen.findByRole('dialog', { name: 'Repetir o jantar de segunda em' });
    fireEvent.click(within(sheet).getByRole('checkbox', { name: 'Terça, 15' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Repetir em 1 dia' }));
    await screen.findByText('Refeição repetida em 1 dia.');
    const before = h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === TUE && m.meal === 'dinner')!;
    await click('Deixar a refeição vazia');
    await waitFor(() => expect(h.state.menus[NEXT_WEEK]!.meals.some((m) => m.date === MON && m.meal === 'dinner')).toBe(false));
    expect(h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === TUE && m.meal === 'dinner')).toEqual(before);
  });
});
