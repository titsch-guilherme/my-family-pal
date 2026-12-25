// @vitest-environment jsdom
// RF-ALI-ALIMENTO-011 C02 Unidade imperial on the recipe screens: ingredient amounts kept in grams show in oz
// (RN-ALI-ALIMENTO-011); the macros keep grams.
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, CURRY, renderRecipes } from './harness.tsx';
import { forgetUnits, useUnits } from './units.ts';

afterEach(() => {
  cleanup();
  forgetUnits();
});

describe('RF-ALI-ALIMENTO-011 Alimento líquido em mililitros', () => {
  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a parte do ingrediente numa porção aparece em oz', async () => {
    await useUnits();
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByText('620');
    fireEvent.click(screen.getByRole('button', { name: /Peito de frango/ }));
    // 125 g are 4,4 oz.
    expect(await screen.findByText('Por porção: 4,4 oz · 206 kcal · C 0 g · P 38,8 g · G 4,5 g')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega com o ingrediente aberto não troca a quantidade', async () => {
    const h = await renderRecipes(`/recipes/${CURRY}/edit`);
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango/ }));
    const field = async () => (await screen.findByLabelText('Quanto?')) as HTMLInputElement;
    expect((await field()).value).toBe('500');
    await act(() => useUnits());
    expect((await field()).value).toBe('17,6');
    await click('Salvar');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateRecipe).toHaveBeenCalled());
    const sent = h.calls.updateRecipe.mock.calls[0]![2] as { ingredients: Array<{ foodId: string; quantity: number }> };
    expect(sent.ingredients.find((i) => i.foodId === 'alimento-peito-de-frango')!.quantity).toBe(500);
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - o limite da quantidade vale em gramas, não no número digitado em oz', async () => {
    await useUnits();
    await renderRecipes(`/recipes/${CURRY}/edit`);
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango/ }));
    // 400 oz are 11,340 g, above the 10,000 the service takes.
    fireEvent.change(await screen.findByLabelText('Quanto?'), { target: { value: '400' } });
    await click('Salvar');
    expect(await screen.findByText('Informe uma quantidade maior que 0.')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - em gramas, a quantidade acima de mil volta ao campo sem separador de milhar', async () => {
    await renderRecipes(`/recipes/${CURRY}/edit`);
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango/ }));
    fireEvent.change(await screen.findByLabelText('Quanto?'), { target: { value: '1500' } });
    await click('Salvar');
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango/ }));
    // "1.500" would be read back as 1.5 g once edited.
    expect(((await screen.findByLabelText('Quanto?')) as HTMLInputElement).value).toBe('1500');
  });
});
