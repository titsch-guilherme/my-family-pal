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
    const into = within(sheet).getByRole<HTMLSelectElement>('combobox', { name: 'Refeição' });
    expect(into.selectedOptions[0]!.textContent).toBe('Jantar');
    fireEvent.change(into, { target: { value: 'lunch' } });
    fireEvent.click(within(sheet).getByRole('checkbox', { name: 'Terça, 15' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Repetir em 1 dia' }));
    expect(await screen.findByText('Refeição repetida em 1 dia.')).toBeTruthy();
    expect(h.calls.duplicateMeal).toHaveBeenCalledWith('familia-exemplo', h.state.menus[NEXT_WEEK]!.menuId, { date: MON, meal: 'dinner' }, [{ date: TUE, meal: 'lunch' }]);
    const meals = h.state.menus[NEXT_WEEK]!.meals;
    const source = meals.find((m) => m.date === MON && m.meal === 'dinner')!;
    const copy = meals.find((m) => m.date === TUE && m.meal === 'lunch')!;
    expect(copy.recipeId).toBe(source.recipeId);
    expect(copy.servings).toEqual(source.servings);
  });

  it('[RN-ALI-CARDAPIO-012] o próprio dia só entra como destino em outra refeição', async () => {
    const h = await renderMenu(`/menu/meal?week=${NEXT_WEEK}&date=${MON}&meal=dinner`, { state: await stateWithDraft() });
    await click('Repetir em outros dias');
    const sheet = await screen.findByRole('dialog', { name: 'Repetir o jantar de segunda em' });
    const monday = () => within(sheet).queryByRole<HTMLInputElement>('checkbox', { name: 'Segunda, 14' });
    const into = within(sheet).getByRole('combobox', { name: 'Refeição' });
    expect(monday()).toBeNull();
    fireEvent.change(into, { target: { value: 'lunch' } });
    fireEvent.click(monday()!);
    // Back to the same meal, the day that was marked no longer counts.
    fireEvent.change(into, { target: { value: 'dinner' } });
    expect(monday()).toBeNull();
    expect(within(sheet).getByRole<HTMLButtonElement>('button', { name: 'Repetir em 1 dia' }).disabled).toBe(true);
    fireEvent.change(into, { target: { value: 'lunch' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Repetir em 1 dia' }));
    await waitFor(() => expect(h.calls.duplicateMeal).toHaveBeenCalled());
    expect(h.calls.duplicateMeal.mock.calls[0]![3]).toEqual([{ date: MON, meal: 'lunch' }]);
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
