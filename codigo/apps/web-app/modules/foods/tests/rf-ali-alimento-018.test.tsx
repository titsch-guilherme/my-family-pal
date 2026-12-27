// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, click, family, formReady, heading, renderFoods, type, words } from './harness.tsx';

afterEach(cleanup);

const save = () => screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement;
const add = async (food: string, quantity: string) => {
  await click('Adicionar ingrediente');
  type('Buscar alimento', food);
  await click(new RegExp(`^${food}`));
  await button('Adicionar');
  type('Quanto?', quantity);
  await click('Adicionar');
  await formReady();
};
const latte = async () => {
  type('Nome', 'Café com leite');
  fireEvent.click(screen.getByRole('radio', { name: 'Pelos ingredientes' }));
  await add('Café coado', '150');
  await add('Leite integral', '50');
  await add('Açúcar', '10');
  type('Nome da porção', '1 xícara');
};
const INGREDIENTS = [
  { foodId: 'alimento-cafe-coado', measureId: 'milliliter', quantity: 150 },
  { foodId: 'alimento-leite-integral', measureId: 'milliliter', quantity: 50 },
  { foodId: 'alimento-acucar', measureId: 'gram', quantity: 10 },
];

describe('RF-ALI-ALIMENTO-018 Cadastrar alimento composto', () => {
  it('[RF-ALI-ALIMENTO-018] C01 Valores pelos ingredientes', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    await latte();
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Café com leite');
    expect(words(screen.getByRole('region', { name: 'Calorias' }))).toBe('1 xícara (210 g) 73 kcal Carboidrato 13 g · Proteína 2 g · Gordura 2 g');
    expect(screen.getByText('A porção é a soma dos ingredientes: 210 g.')).toBeTruthy();
    expect(screen.getAllByText(/ · \d+ kcal$/).map((el) => el.textContent)).toEqual(['150 mL · 3 kcal', '50 mL · 31 kcal', '10 g · 39 kcal']);
    fireEvent.click(save());
    await waitFor(() => expect(family(h.state, 'Café com leite')).toBeTruthy());
    expect(h.calls.createCompositeFood).toHaveBeenCalledWith(expect.any(String), { name: 'Café com leite', servingName: '1 xícara', servings: 1, ingredients: INGREDIENTS });
    // "1 xícara" is the default measure of the food on the list.
    expect(await screen.findByText(/1 xícara.*210 g.*73 kcal/)).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-018] C02 Aparece na busca do diário', async () => {
    const h = await renderFoods('/foods');
    await h.gateway.createCompositeFood('f', { name: 'Café com leite', servingName: '1 xícara', servings: 1, ingredients: INGREDIENTS });
    cleanup();
    await renderFoods('/diary/add', { state: h.state });
    fireEvent.change(await screen.findByLabelText('Buscar alimento ou receita'), { target: { value: 'café' } });
    expect(await screen.findByText(/1 xícara.*210 g.*73 kcal/)).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-018] C03 Entra no cardápio no café da manhã e nos lanches', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    await latte();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Lanches' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Café da manhã' }));
    fireEvent.click(save());
    await waitFor(() => expect(h.calls.createCompositeFood).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ menuMeals: ['breakfast', 'afternoon_snack', 'late_snack'] })));
  });

  it('[RF-ALI-ALIMENTO-018] C04 Entra no cardápio como alimento do dia a dia', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    await latte();
    fireEvent.click(save());
    await waitFor(() => expect(family(h.state, 'Café com leite')).toBeTruthy());
    const composite = family(h.state, 'Café com leite')!;
    cleanup();
    // The menu takes off what is on this list (the service's C04): the composite goes there as any food.
    h.state.diary.dailyFoods = {};
    const daily = await renderFoods('/diary/targets/daily', { state: h.state });
    await click('Adicionar alimento');
    type('Buscar alimento', 'Café com leite');
    await click(/^Café com leite/);
    await button('Adicionar');
    type('Quanto?', '1');
    await click('Adicionar');
    expect(await screen.findByText('1 xícara (210 g) · 73 kcal · alimento composto')).toBeTruthy();
    expect(daily.calls.setDailyFood).toHaveBeenCalledWith('familia-guilherme', 'guilherme', composite.foodId, { measureId: expect.any(String), quantity: 1 });
  });

  it('[RF-ALI-ALIMENTO-018] C06 Sem ingredientes', async () => {
    await renderFoods('/foods/new');
    await formReady();
    fireEvent.click(screen.getByRole('radio', { name: 'Pelos ingredientes' }));
    expect(save().disabled).toBe(true);
    await add('Açúcar', '10');
    expect(save().disabled).toBe(false);
    fireEvent.click(save());
    expect(screen.getByText('Informe o nome da porção.')).toBeTruthy();
    await click('Tirar Açúcar');
    expect(save().disabled).toBe(true);
  });

  it('[RN-ALI-ALIMENTO-020] o mesmo alimento não entra duas vezes, e o que foi digitado fica ao trocar a forma', async () => {
    await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Café');
    fireEvent.click(screen.getByRole('radio', { name: 'Pelos ingredientes' }));
    await add('Açúcar', '10');
    await click('Adicionar ingrediente');
    type('Buscar alimento', 'açúcar');
    await click(/^Açúcar/);
    expect(await screen.findByText('Este alimento já está nos ingredientes.')).toBeTruthy();
    await click('Voltar');
    await click('Voltar');
    await formReady();
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Café');
    expect(screen.getByLabelText('Porção do rótulo')).toBeTruthy();
  });

  it('[RN-ALI-ALIMENTO-020] editar o composto pelos ingredientes; os alérgenos vêm deles', async () => {
    const h = await renderFoods('/foods/new');
    await h.gateway.createCompositeFood('f', { name: 'Café com leite', servingName: '1 xícara', servings: 1, ingredients: INGREDIENTS });
    const { foodId } = family(h.state, 'Café com leite')!;
    cleanup();
    const again = await renderFoods(`/foods/${foodId}`, { state: h.state });
    await heading('Café com leite');
    expect(screen.getByText('Contém leite')).toBeTruthy();
    await click('Mais ações');
    const sheet = await screen.findByRole('dialog', { name: 'Café com leite' });
    expect(within(sheet).queryByRole('button', { name: 'Alérgenos e dietas' })).toBeNull();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Editar' }));
    await formReady();
    expect(screen.queryByRole('radio')).toBeNull();
    await click('Tirar Açúcar');
    fireEvent.click(save());
    await heading('Café com leite');
    expect(again.calls.updateCompositeFood).toHaveBeenCalledWith(expect.any(String), foodId, { name: 'Café com leite', servingName: '1 xícara', servings: 1, ingredients: INGREDIENTS.slice(0, 2) });
    expect(await screen.findByText('1 xícara · 200 g')).toBeTruthy();
  });
});
