// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderFoods, type, words } from './harness.tsx';

afterEach(cleanup);

const CURRY = 'receita-frango-ao-curry-com-arroz';

describe('RF-ALI-DIARIO-005 Registrar uma receita da família', () => {
  it('[RF-ALI-DIARIO-005] C01 Registrar porções de uma receita', async () => {
    const h = await renderFoods(`/diary/add?meal=lunch&recipe=${CURRY}`);
    const sheet = await screen.findByRole('textbox', { name: 'Quanto?' }).then(() => document.body);
    expect(within(sheet).getByText('Frango ao curry com arroz')).toBeTruthy();
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '1,5' } });
    expect(within(sheet).getByText('930')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    // Guilherme avoids lactose: the recipe asks for confirmation first (RF-ALI-RESTRICAO-005).
    const confirm = await screen.findByRole('alertdialog');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ meal: 'lunch', items: [{ kind: 'recipe', recipeId: CURRY, quantity: 1.5 }] });
  });

  it('[RF-ALI-DIARIO-005] C02 Receita na lista de busca, com adição rápida', async () => {
    const h = await renderFoods('/diary/add?meal=lunch');
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'frango');
    const item = (await screen.findByText('Frango ao curry com arroz', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    expect(words(item)).toContain('Receita');
    expect(words(item)).toContain('1 porção · 620 kcal');
    fireEvent.click(within(item).getByRole('button', { name: /Escolher/ }));
    fireEvent.click(await screen.findByRole('button', { name: /^Registrar 1/ }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ items: [{ kind: 'recipe', recipeId: CURRY, quantity: 1 }] });
  });
});
