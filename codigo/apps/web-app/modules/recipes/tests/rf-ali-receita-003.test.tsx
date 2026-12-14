// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { addIngredient } from './form-steps.ts';
import { click, renderRecipes, type, words } from './harness.tsx';

describe('RF-ALI-RECEITA-003 Criar receita', () => {
  it('[RF-ALI-RECEITA-003] C01 Receita válida: é criada com as refeições marcadas e os valores por porção calculados', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Panqueca de banana e aveia');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Café da manhã' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Lanches' }));
    type('Rende (porções)', '3');
    type(/Tempo de preparo/, '20');
    await addIngredient('banana', 'Banana', '240', 'gram');
    expect(words(document.body)).toContain('71 kcal por porção calculado dos ingredientes');
    await click('Salvar receita');
    await waitFor(() => expect(h.calls.createRecipe).toHaveBeenCalled());
    expect(h.calls.createRecipe.mock.calls[0]![1]).toEqual({
      name: 'Panqueca de banana e aveia',
      servings: 3,
      meals: ['breakfast', 'afternoon_snack', 'late_snack'],
      ingredients: [{ foodId: 'alimento-banana', measureId: 'gram', quantity: 240 }],
      prepMinutes: 20,
    });
    await screen.findByRole('heading', { name: 'Panqueca de banana e aveia', level: 1 });
    expect(await screen.findByText('Receita salva.')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-003] C02 Sem ingredientes: o app recusa e pede ao menos um ingrediente', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Sem nada');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Café da manhã' }));
    type('Rende (porções)', '2');
    await click('Salvar receita');
    expect(await screen.findByText('Adicione ao menos um ingrediente.')).toBeTruthy();
    expect(h.calls.createRecipe).not.toHaveBeenCalled();
  });

  it('[RF-ALI-RECEITA-003] C03 Sem refeição marcada: o app pede "Marque ao menos uma refeição"', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Sem refeição');
    type('Rende (porções)', '2');
    await addIngredient('ovo', 'Ovo', '2', 'medida-ovo');
    await click('Salvar receita');
    expect(await screen.findByText('Marque ao menos uma refeição')).toBeTruthy();
    expect(h.calls.createRecipe).not.toHaveBeenCalled();
  });

  it('[RF-ALI-RECEITA-003] C05 Ingrediente inexistente: o app oferece "Cadastrar alimento" sem perder a receita em edição', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Bolo de fubá');
    await click('Adicionar ingrediente');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar alimento' }), { target: { value: 'fubá' } });
    expect(await screen.findByText('Nada encontrado para “fubá”')).toBeTruthy();
    await click('Cadastrar alimento');
    await waitFor(() => expect(h.location()).toBe('/foods/new'));
    expect(JSON.parse(sessionStorage.getItem('mfp.recipes.draft.new')!).name).toBe('Bolo de fubá');
  });

  it('[RF-ALI-RECEITA-003] C06 Sem permissão: "Nova receita" não é oferecido ao dependente', async () => {
    await renderRecipes('/recipes', { persona: 'dependent' });
    await screen.findByText('Feijoada');
    expect(screen.queryByRole('button', { name: 'Adicionar' })).toBeNull();
  });
});
