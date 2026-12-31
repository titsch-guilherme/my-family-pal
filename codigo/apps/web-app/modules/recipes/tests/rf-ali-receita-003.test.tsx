// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { addIngredient } from './form-steps.ts';
import { createFakeRecipesGateway, createFakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { RecipesError } from '../src/domain/recipes-gateway.ts';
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
      ingredients: [{ foodId: 'alimento-banana', measureId: 'gram', quantity: 240, flexible: false }],
      prepMinutes: 20,
    });
    await screen.findByRole('heading', { name: 'Panqueca de banana e aveia', level: 1 });
    expect(await screen.findByText('Receita salva.')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca: a recipe started in the diary goes back to its search', async () => {
    const h = await renderRecipes('/recipes/new?from=diary&member=lia&date=2026-12-07&meal=lunch');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    expect(screen.getByRole('link', { name: 'Voltar' }).getAttribute('href')).toBe('/diary/add?member=lia&date=2026-12-07&meal=lunch');
    type('Nome', 'Vitamina');
    type('Rende (porções)', '1');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Lanches' }));
    await addIngredient('banana', 'Banana', '100', 'gram');
    await click('Salvar receita');
    await waitFor(() => expect(h.location()).toMatch(/^\/diary\/add\?member=lia&date=2026-12-07&meal=lunch&createdRecipe=.+$/));
  });

  it('[RF-ALI-RECEITA-003] C02 Sem ingredientes: o app recusa e pede ao menos um ingrediente', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Sem nada');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Café da manhã' }));
    type('Rende (porções)', '2');
    await click('Salvar receita');
    // The design system hides `mfp-field__error` outside a field in error.
    expect((await screen.findByText('Adicione ao menos um ingrediente.')).style.display).toBe('flex');
    expect(h.calls.createRecipe).not.toHaveBeenCalled();
  });

  it('[RF-ALI-RECEITA-003] C03 Sem refeição marcada: o app pede "Marque ao menos uma refeição"', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Sem refeição');
    type('Rende (porções)', '2');
    await addIngredient('ovo', 'Ovo', '2', 'medida-ovo');
    await click('Salvar receita');
    // The design system hides `mfp-field__error` outside a field in error.
    expect((await screen.findByText('Marque ao menos uma refeição')).style.display).toBe('flex');
    // The button is at the bottom of a long form: the person is taken to what is missing (DIV-1163).
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('checkbox', { name: 'Café da manhã' })));
    expect(h.calls.createRecipe).not.toHaveBeenCalled();
  });

  it('[RF-ALI-RECEITA-003] C01 Criar receita: recusada pelo serviço e depois pelo formulário, a pessoa vai ao campo, e não ao aviso antigo (DIV-1163)', async () => {
    const h = await renderRecipes('/recipes/new', { gateway: { createRecipe: () => Promise.reject(new RecipesError('adult-required')) } });
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Omelete');
    type('Rende (porções)', '2');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Café da manhã' }));
    await addIngredient('ovo', 'Ovo', '2', 'medida-ovo');
    await click('Salvar receita');
    expect(await screen.findByRole('alert')).toBeTruthy();
    type('Nome', '');
    await click('Salvar receita');
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Nome' })));
    expect(h.location()).toBe('/recipes/new');
  });

  it('[RF-ALI-RECEITA-003] C05 Ingrediente inexistente: o app oferece "Cadastrar alimento" sem perder a receita em edição', async () => {
    const h = await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Bolo de fubá');
    await click('Adicionar ingrediente');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar alimento' }), { target: { value: 'fubá' } });
    expect(await screen.findByText('Nada encontrado para “fubá”')).toBeTruthy();
    await click('Cadastrar alimento');
    await waitFor(() => expect(h.location()).toBe('/foods/new?returnTo=%2Frecipes%2Fnew'));
    expect(JSON.parse(sessionStorage.getItem('mfp.recipes.draft.new')!).name).toBe('Bolo de fubá');
  });

  it('[RF-ALI-RECEITA-003] C06 Sem permissão: "Nova receita" não é oferecido ao dependente', async () => {
    await renderRecipes('/recipes', { persona: 'dependent' });
    await screen.findByText('Feijoada');
    expect(screen.queryByRole('button', { name: 'Adicionar' })).toBeNull();
  });

  it('[RF-ALI-RECEITA-003] C05 Ingrediente inexistente: o alimento cadastrado volta para a receita como o ingrediente a medir, mesmo antes de a leitura o ter (DIV-197)', async () => {
    let misses = 2;
    const fake = createFakeRecipesGateway(createFakeRecipesState());
    const h = await renderRecipes('/recipes/new?food=alimento-banana', {
      gateway: { getFood: (familyId, foodId, call) => (misses-- > 0 ? Promise.reject(new RecipesError('food-not-found')) : fake.getFood(familyId, foodId, call)) },
    });
    expect(await screen.findByRole('heading', { name: 'Ingrediente', level: 1 }, { timeout: 5000 })).toBeTruthy();
    expect(await screen.findByText(/Banana/, undefined, { timeout: 5000 })).toBeTruthy();
    expect(h.calls.getFood).toHaveBeenCalledTimes(3);
    await waitFor(() => expect(h.location()).toBe('/recipes/new'));
  });

  it('[RF-ALI-RECEITA-003] C01 Receita válida: logo depois de salvar o detalhe espera a leitura e mostra a receita (DIV-192)', async () => {
    let misses = 2;
    const state = createFakeRecipesState();
    const fake = createFakeRecipesGateway(state);
    const h = await renderRecipes('/recipes/new', {
      state,
      gateway: { getRecipe: (familyId, recipeId, call) => (misses-- > 0 ? Promise.reject(new RecipesError('recipe-not-found')) : fake.getRecipe(familyId, recipeId, call)) },
    });
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Nome', 'Panqueca de banana e aveia');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Café da manhã' }));
    type('Rende (porções)', '3');
    await addIngredient('banana', 'Banana', '240', 'gram');
    await click('Salvar receita');
    expect(await screen.findByRole('heading', { name: 'Panqueca de banana e aveia', level: 1 }, { timeout: 5000 })).toBeTruthy();
    expect(screen.queryByText('Esta receita não está mais na família.')).toBeNull();
    expect(h.calls.getRecipe.mock.calls.length).toBeGreaterThanOrEqual(3);
  });

  it('[RF-ALI-RECEITA-003] C01 Receita válida: uma receita que não existe, aberta sem ter sido salva agora, diz logo que não está mais na família', async () => {
    const h = await renderRecipes('/recipes/receita-que-nao-existe');
    expect(await screen.findByText('Esta receita não está mais na família.')).toBeTruthy();
    expect(h.calls.getRecipe).toHaveBeenCalledTimes(1);
  });
});
