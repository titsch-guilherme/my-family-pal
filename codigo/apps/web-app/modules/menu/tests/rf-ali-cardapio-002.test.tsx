// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';

describe('RF-ALI-CARDAPIO-002 Gerar o cardápio da semana', () => {
  it('[RF-ALI-CARDAPIO-002] C01 Geração: cria o cardápio em Rascunho com receitas da família e mostra a cobertura', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`);
    await click('Gerar cardápio');
    const sheet = await screen.findByRole('dialog', { name: 'Gerar cardápio · 14 a 20 dez' });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Gerar' }));
    await click('Ver agora');
    await waitFor(() => expect(screen.getByText('14 a 20 de dezembro · rascunho')).toBeTruthy());
    expect(h.calls.generateMenu).toHaveBeenCalledWith('familia-exemplo', NEXT_WEEK, { replaceExisting: false, includeLateSnack: false });
    const menu = h.state.menus[NEXT_WEEK]!;
    expect(menu.status).toBe('draft');
    const names = new Set(h.state.recipes.map((r) => r.recipeId));
    expect(menu.meals.every((m) => names.has(m.recipeId) && h.state.recipes.find((r) => r.recipeId === m.recipeId)!.meals.includes(m.meal))).toBe(true);
    expect(screen.getByText(/^Rascunho\. Ajuste o que quiser/)).toBeTruthy();
    expect(await screen.findByRole('region', { name: 'Segunda, 14' })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-002] C02 Sem permissão: o dependente não vê "Gerar cardápio" nem o ajuste das refeições', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { persona: 'dependent' });
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Gerar cardápio' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Semana anterior' }));
    await screen.findByText('Pão com ovos mexidos');
    expect(screen.queryByRole('link', { name: /^Ajustar / })).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-002] C03 Sem receitas: explica que é preciso cadastrar receitas e leva a "Nova receita"', async () => {
    const h = await renderMenu('/menu', { persona: 'emptyFamily' });
    await click('Gerar cardápio');
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Gerar' }));
    expect(await screen.findByText('É preciso cadastrar receitas')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Nova receita' }));
    await waitFor(() => expect(h.location()).toBe('/recipes/new'));
  });
});
