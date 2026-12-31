// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, renderFoods, type } from './harness.tsx';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';

afterEach(cleanup);

/** Searches and opens "Quanto?" of a food. */
const openFood = async (text: string, name: string) => {
  await screen.findByLabelText('Buscar alimento ou receita');
  type('Buscar alimento ou receita', text);
  const item = (await screen.findByText(name, { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
  fireEvent.click(within(item).getAllByRole('button')[0]!);
  return screen.findByRole('textbox', { name: 'Quanto?' }).then(() => document.body);
};

describe('RF-ALI-DIARIO-003 Registrar um alimento numa refeição', () => {
  it('[RF-ALI-DIARIO-003] C01 Registro com a medida do alimento', async () => {
    const h = await renderFoods('/diary/add', { now: () => new Date(2026, 11, 12, 8, 0) });
    expect(((await screen.findByLabelText('Refeição')) as HTMLSelectElement).value).toBe('breakfast');
    const sheet = await openFood('pão it', 'Pão italiano');
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '2' } });
    expect(within(sheet).getByText('228')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ date: '2026-12-12', meal: 'breakfast', items: [{ kind: 'food', foodId: 'alimento-pao-italiano', quantity: 2, measureId: 'medida-fatia' }] });
  });

  it('[RF-ALI-DIARIO-003] C02 Trocar a medida', async () => {
    await renderFoods('/diary/add');
    const sheet = await openFood('pão it', 'Pão italiano');
    fireEvent.change(await within(sheet).findByRole('combobox', { name: 'Medida' }), { target: { value: 'gram' } });
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '80' } });
    expect(within(sheet).getByText('182')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-003] C03 Escolher outra refeição', async () => {
    const h = await renderFoods('/diary/add');
    fireEvent.change(await screen.findByLabelText('Refeição'), { target: { value: 'afternoon_snack' } });
    const sheet = await openFood('banana', 'Banana');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ meal: 'afternoon_snack' });
  });

  it('[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca', async () => {
    await renderFoods('/diary/add');
    await click('Cadastrar');
    const sheet = await screen.findByRole('dialog', { name: 'Cadastrar o quê?' });
    expect(within(sheet).getByRole('button', { name: /^Novo alimento/ })).toBeTruthy();
    expect(within(sheet).getByRole('button', { name: /^Nova receita/ })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca: the saved food is on the list of the search', async () => {
    await renderFoods('/diary/add?meal=lunch');
    await click('Cadastrar');
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Cadastrar o quê?' })).getByRole('button', { name: /^Novo alimento/ }));
    await screen.findByRole('heading', { name: 'Cadastrar alimento' });
    type(/^Nome/, 'Granola da vó');
    for (const [label, value] of [['Calorias', '400'], ['Carboidrato', '60'], ['Proteína', '10'], ['Gordura', '12']] as const) type(new RegExp(`^${label}`), value);
    await click('Salvar');
    await screen.findByRole('heading', { name: 'Adicionar alimento' });
    expect(screen.getByText(/almoço/i, { selector: '.mfp-top-bar__overline' })).toBeTruthy();
    // The search takes the name once the new food is read.
    await waitFor(() => expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('Granola da vó'));
    expect(await screen.findByRole('button', { name: /^Granola da vó / })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca: a recipe saved for the diary is on the list too', async () => {
    const h = await renderFoods('/diary/add');
    const recipe = (await h.gateway.searchRecipes('familia-guilherme', 'frango')).items[0]!;
    cleanup();
    await renderFoods(`/diary/add?createdRecipe=${recipe.recipeId}`);
    await waitFor(() => expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe(recipe.name));
  });

  it('[RF-ALI-DIARIO-003] C05 Quantidade inválida', async () => {
    await renderFoods('/diary/add');
    const sheet = await openFood('banana', 'Banana');
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '0' } });
    expect((within(sheet).getByRole('button', { name: 'Registrar' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '' } });
    expect((within(sheet).getByRole('button', { name: 'Registrar' }) as HTMLButtonElement).disabled).toBe(true);
    expect(within(sheet).getByText('Informe uma quantidade maior que 0.')).toBeTruthy();
    // ALI-P-72: above the most the service takes (RN-ALI-DIARIO-006), the field asks for less.
    fireEvent.change(within(sheet).getByRole('combobox', { name: 'Medida' }), { target: { value: 'gram' } });
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '9999' } });
    expect((within(sheet).getByRole('button', { name: 'Registrar' }) as HTMLButtonElement).disabled).toBe(false);
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '10000' } });
    expect(within(sheet).getByText('Informe uma quantidade menor.')).toBeTruthy();
    expect((within(sheet).getByRole('button', { name: 'Registrar' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('[RF-ALI-DIARIO-003] C07 Alimento que não combina com a dieta: o aviso termina com a pergunta e deixa registrar', async () => {
    const h = await renderFoods('/diary/add', {
      gateway: {
        getDietaryRestrictions: async () => ({ diet: 'vegetarian', restrictions: [], excludedAllergens: [] }),
        getFood: async (...args) => ({ ...(await createFakeFoodsGateway(createFakeFoodsState()).getFood(...args)), allergens: [], notForDiets: ['vegetarian'] }),
      },
    });
    const sheet = await openFood('banana', 'Banana');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Não combina com a dieta vegetariana de Guilherme' });
    expect(confirm.textContent).toContain('O aviso não impede: registrar mesmo assim?');
    expect(h.calls.logFood).not.toHaveBeenCalled();
    fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
  });

  it('[RF-ALI-DIARIO-003] receita que rende uma porção só: a linha diz "rende 1 porção" (ALI-P-74)', async () => {
    const recipe = createFakeFoodsGateway(createFakeFoodsState());
    await renderFoods('/diary/add', { gateway: { searchRecipes: async (...args) => ({ items: (await recipe.searchRecipes(...args)).items.map((r) => ({ ...r, servings: 1 })) }) } });
    const sheet = await openFood('strogonoff', 'Strogonoff leve de frango');
    expect(await within(sheet).findByText('Receita da família · rende 1 porção · contém leite: atenção à intolerância à lactose de Guilherme')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro', async () => {
    const h = await renderFoods('/diary/add?member=lia');
    const sheet = await openFood('paçoca', 'Paçoca');
    // DEC-740: the same warning as the food detail; the scenario's text goes to the 02 requirements round (DIV-310).
    expect(await within(sheet).findByText('Contém amendoim: atenção à alergia a amendoim de Lia')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    const confirm = await screen.findByRole('alertdialog');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ memberId: 'lia', items: [{ foodId: 'alimento-pacoca' }] });
  });
});
