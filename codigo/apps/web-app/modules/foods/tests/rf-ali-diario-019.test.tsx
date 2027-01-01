// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { changedAmounts, dishAt, dishOfRecipe, dishValues, withAmounts } from '../src/domain/dish.ts';
import { recipeIngredients } from '../src/adapters/outbound/fake-dishes.ts';
import { family, meal, renderFoods, words } from './harness.tsx';

afterEach(cleanup);

const CURRY = 'receita-frango-ao-curry-com-arroz';
const RICE = 'alimento-arroz-branco-cru';
const CREAM = 'alimento-creme-de-leite';
const COFFEE = [
  { foodId: 'alimento-cafe-coado', measureId: 'milliliter', quantity: 150 },
  { foodId: 'alimento-leite-integral', measureId: 'milliliter', quantity: 50 },
  { foodId: 'alimento-acucar', measureId: 'gram', quantity: 10 },
];

/** The sheet "Registrar almoço", with the curry of the menu: 80 g of rice for Guilherme. */
const openLunch = async () => {
  const h = await renderFoods('/diary', { persona: 'beforeLunch' });
  fireEvent.click(within(await meal('Almoço')).getByRole('button', { name: 'Comi o planejado' }));
  return { h, sheet: await screen.findByRole('dialog', { name: 'Registrar almoço' }) };
};
const openEdit = async (state?: Parameters<typeof renderFoods>[1]) => {
  const h = await renderFoods('/diary/entry/registro-005', state);
  await screen.findByRole('heading', { name: 'Frango ao curry com arroz' });
  return h;
};
const openRecipe = async (name: string) => {
  const h = await renderFoods('/diary/add?meal=afternoon_snack');
  fireEvent.change(await screen.findByRole('searchbox'), { target: { value: name } });
  fireEvent.click((await screen.findByText(name)).closest('button')!);
  await screen.findByRole('heading', { name, level: 1 });
  return h;
};
const bar = (el: HTMLElement, name: string) => within(el).getByRole('slider', { name }) as HTMLInputElement;
const set = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });
const field = (el: HTMLElement, name: string) => within(el).getByRole('textbox', { name }) as HTMLInputElement;
const openOthers = (el: HTMLElement, name = /^Outros ingredientes/) => fireEvent.click(within(el).getByRole('button', { name }));
const box = (el: HTMLElement, name: RegExp) => within(el).getByRole('checkbox', { name }) as HTMLInputElement;
const day = (el: HTMLElement) => words(within(el).getByRole('region', { name: 'Resumo do dia' }));
const log = (el: HTMLElement, name = 'Registrar tudo') => fireEvent.click(within(el).getByRole('button', { name }));
/** The curry has milk, and Guilherme avoids lactose: "Registrar tudo" asks first (RF-ALI-DIARIO-006 C07). */
const logWarned = async (el: HTMLElement) => {
  log(el);
  log(await screen.findByRole('alertdialog'), 'Registrar');
};

describe('RF-ALI-DIARIO-019 Ajustar os ingredientes ao registrar', () => {
  it('[RF-ALI-DIARIO-019] C01 Comi o planejado, com ajuste: o prato e o "Restam" mudam antes de registrar', async () => {
    const { h, sheet } = await openLunch();
    expect(bar(sheet, 'Arroz branco cru').getAttribute('aria-valuetext')).toBe('80 g, na receita: 46 g');
    expect(bar(sheet, 'Peito de frango').getAttribute('aria-valuetext')).toBe('125 g, na receita: 125 g');
    expect(within(sheet).getAllByText(/^No cardápio para você/).map((e) => e.textContent)).toEqual(['No cardápio para você: 80 g']);
    expect(sheet.textContent).toContain('Do cardápio · 743 kcal');
    // 2.200 of target, 445 of the breakfast.
    expect(day(sheet)).toContain('Restam 1.012 kcal');
    set(bar(sheet, 'Arroz branco cru'), '60');
    expect(sheet.textContent).toContain('Do cardápio · 671 kcal');
    expect(day(sheet)).toContain('Restam 1.085 kcal');
    await logWarned(sheet);
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), { memberId: 'guilherme', date: '2026-12-12', meal: 'lunch', ingredientAmounts: [{ foodId: RICE, amount: 60 }] }));
    await waitFor(async () => expect((await meal('Almoço')).textContent).toContain('Arroz branco cru60 g'));
    expect((await meal('Almoço')).textContent).toContain('671');
  });

  it('[RF-ALI-DIARIO-019] C02 Registrar uma receita com flexíveis: a barra parte da quantidade da receita', async () => {
    const h = await openRecipe('Frango ao curry com arroz');
    const rice = await screen.findByRole('slider', { name: 'Arroz branco cru' });
    expect(rice.getAttribute('aria-valuetext')).toBe('46 g, na receita: 46 g');
    expect(screen.getAllByText('Na receita: 46 g')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Ingredientes flexíveis' })).toBeTruthy();
    set(rice, '80');
    expect(within(screen.getByRole('region', { name: 'Calorias' })).getByText('743')).toBeTruthy();
    log(document.body, 'Registrar');
    // The recipe has milk, which Guilherme avoids: the warning asks first.
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood.mock.calls[0]?.[1].items).toEqual([{ kind: 'recipe', recipeId: CURRY, quantity: 1, ingredientAmounts: [{ foodId: RICE, amount: 80 }] }]));
  });

  it('[RF-ALI-DIARIO-019] C02 a receita escolhida guarda o ajuste até registrar', async () => {
    await openRecipe('Frango ao curry com arroz');
    set(await screen.findByRole('slider', { name: 'Arroz branco cru' }), '80');
    fireEvent.click(screen.getByRole('button', { name: 'Escolher' }));
    fireEvent.click(await screen.findByRole('tab', { name: /^Escolhidos/ }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    const line = (await screen.findByText(/743 kcal$/, { selector: '.mfp-food-item__meta' })).closest('button')!;
    fireEvent.click(line);
    expect((await screen.findByRole('slider', { name: 'Arroz branco cru' })).getAttribute('aria-valuetext')).toBe('80 g, na receita: 46 g');
  });

  it('[RF-ALI-DIARIO-019] C02 a receita escolhida com ajuste volta a valer a receita quando o ajuste é desfeito', async () => {
    await openRecipe('Frango ao curry com arroz');
    set(await screen.findByRole('slider', { name: 'Arroz branco cru' }), '80');
    fireEvent.click(screen.getByRole('button', { name: 'Escolher' }));
    fireEvent.click(await screen.findByRole('tab', { name: /^Escolhidos/ }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    fireEvent.click((await screen.findByText(/743 kcal$/, { selector: '.mfp-food-item__meta' })).closest('button')!);
    set(await screen.findByRole('slider', { name: 'Arroz branco cru' }), '46');
    expect(within(screen.getByRole('region', { name: 'Calorias' })).getByText('620')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-019] C03 Mudar a porção depois do ajuste multiplica todos, e o que foi tirado continua fora', async () => {
    const { h, sheet } = await openLunch();
    set(bar(sheet, 'Arroz branco cru'), '60');
    openOthers(sheet);
    fireEvent.click(box(sheet, /^Creme de leite/));
    set(field(sheet, 'Quantidade'), '1,5');
    expect(bar(sheet, 'Arroz branco cru').getAttribute('aria-valuetext')).toBe('90 g, na receita: 69 g');
    expect(field(sheet, 'Quantidade de leite de coco').value).toBe('75');
    expect(box(sheet, /^Creme de leite/).checked).toBe(false);
    await logWarned(sheet);
    await waitFor(() => expect(h.calls.logPlannedMeal.mock.calls[0]?.[1]).toMatchObject({ servings: 1.5, ingredientAmounts: [{ foodId: RICE, amount: 90 }, { foodId: CREAM, amount: 0 }] }));
  });

  it('[RF-ALI-DIARIO-019] C04 Não comeu o ingrediente: em 0 ele não entra e as calorias saem do prato', async () => {
    const { h, sheet } = await openLunch();
    set(bar(sheet, 'Arroz branco cru'), '0');
    expect(within(sheet).getByText('Não entra')).toBeTruthy();
    expect(sheet.textContent).toContain('Do cardápio · 453 kcal');
    await logWarned(sheet);
    await waitFor(() => expect(h.calls.logPlannedMeal.mock.calls[0]?.[1].ingredientAmounts).toEqual([{ foodId: RICE, amount: 0 }]));
    await waitFor(async () => expect(within(await meal('Almoço')).getByRole('list', { name: 'Ingredientes' }).textContent).not.toContain('Arroz'));
  });

  it('[RF-ALI-DIARIO-019] C05 Receita sem flexíveis: a quantidade em porções e "Ingredientes", fechado, sem barras', async () => {
    await openRecipe('Omelete de legumes');
    const others = await screen.findByRole('button', { name: /^Ingredientes/ });
    expect(others.getAttribute('aria-expanded')).toBe('false');
    expect(others.textContent).toContain('Faltou algum? Tire ou mude a quantidade.');
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Ingredientes flexíveis' })).toBeNull();
    fireEvent.click(others);
    // The recipe counts the eggs: the amount is told in them.
    expect(field(document.body, 'Quantidade de ovo').value).toBe('2');
  });

  it('[RF-ALI-DIARIO-019] C06 Alterar depois de registrar mostra as mesmas barras', async () => {
    const h = await openEdit();
    const rice = screen.getByRole('slider', { name: 'Arroz branco cru' });
    expect(rice.getAttribute('aria-valuetext')).toBe('46 g, na receita: 46 g');
    const before = day(document.body);
    set(rice, '60');
    expect(within(screen.getByRole('region', { name: 'Frango ao curry com arroz' })).getByText('671')).toBeTruthy();
    expect(day(document.body)).not.toBe(before);
    log(document.body, 'Salvar');
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalledWith(expect.any(String), 'registro-005', { ingredientAmounts: [{ foodId: RICE, amount: 60 }] }));
  });

  it('[RF-ALI-DIARIO-019] C06 a porção muda em outro aparelho com a tela aberta: o ingrediente mudado leva junto a porção que a pessoa viu', async () => {
    const h = await openEdit();
    const i = h.state.diary.entries.findIndex((e) => e.entryId === 'registro-005');
    const entry = h.state.diary.entries[i]!;
    h.state.diary.entries[i] = { ...entry, name: 'Curry do almoço', quantity: entry.quantity! * 2 };
    await act(() => h.client.invalidateQueries());
    await screen.findByRole('heading', { name: 'Curry do almoço' });
    set(bar(document.body, 'Arroz branco cru'), '60');
    log(document.body, 'Salvar');
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalledWith(expect.any(String), 'registro-005', { quantity: entry.quantity, ingredientAmounts: [{ foodId: RICE, amount: 60 }] }));
  });

  it('[RF-ALI-DIARIO-019] C06 ao alterar o que veio do cardápio, a barra ainda diz a quantidade planejada', async () => {
    const { sheet } = await openLunch();
    await logWarned(sheet);
    fireEvent.click(await within(await meal('Almoço')).findByRole('button', { name: /^Frango ao curry com arroz, / }));
    fireEvent.click(await screen.findByRole('button', { name: /^Alterar/ }));
    await screen.findByRole('heading', { name: 'Ingredientes flexíveis' });
    expect(screen.getAllByText(/^No cardápio para você/).map((e) => e.textContent)).toEqual(['No cardápio para você: 80 g']);
  });

  it('[RF-ALI-DIARIO-019] C08 Registro rápido: sem mexer nas barras, vai só a refeição', async () => {
    const { h, sheet } = await openLunch();
    await logWarned(sheet);
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), { memberId: 'guilherme', date: '2026-12-12', meal: 'lunch' }));
    await waitFor(async () => expect((await meal('Almoço')).textContent).toContain('Arroz branco cru80 g'));
  });

  it('[RF-ALI-DIARIO-019] C09 Tirar um ingrediente que não usei: a linha fechada diz "Sem creme de leite" e "Voltar à receita" desfaz', async () => {
    const { h, sheet } = await openLunch();
    openOthers(sheet);
    expect(sheet.textContent).toContain('Muda só este registro. O cardápio e a receita ficam como estão.');
    fireEvent.click(box(sheet, /^Creme de leite/));
    expect(sheet.textContent).toContain('Do cardápio · 643 kcal');
    expect(within(sheet).getByText('Não usei')).toBeTruthy();
    openOthers(sheet);
    expect(within(sheet).getByRole('button', { name: /^Outros ingredientes/ }).textContent).toContain('Sem creme de leite');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Voltar à receita' }));
    expect(sheet.textContent).toContain('Do cardápio · 743 kcal');
    openOthers(sheet);
    fireEvent.click(box(sheet, /^Creme de leite/));
    await logWarned(sheet);
    await waitFor(() => expect(h.calls.logPlannedMeal.mock.calls[0]?.[1].ingredientAmounts).toEqual([{ foodId: CREAM, amount: 0 }]));
    await waitFor(async () => expect((await meal('Almoço')).textContent).toContain('Mais 2 ingredientes'));
    expect((await meal('Almoço')).textContent).not.toContain('Creme de leite');
  });

  it('[RF-ALI-DIARIO-019] C10 Mudar a quantidade de um ingrediente não flexível não muda os outros', async () => {
    const { sheet } = await openLunch();
    openOthers(sheet);
    const coconut = field(sheet, 'Quantidade de leite de coco');
    expect(coconut.value).toBe('50');
    set(coconut, '100');
    expect(sheet.textContent).toContain('Do cardápio · 838 kcal');
    expect(sheet.textContent).toContain('Leite de coco em outra quantidade');
    expect(field(sheet, 'Quantidade de creme de leite').value).toBe('50');
    // A zero may be the start of "0,5": it takes the ingredient out only when the field is left.
    set(coconut, '0');
    expect(box(sheet, /^Leite de coco/).checked).toBe(true);
    fireEvent.blur(coconut);
    expect(box(sheet, /^Leite de coco/).checked).toBe(false);
    expect(sheet.textContent).toContain('Sem leite de coco');
  });

  it('[RF-ALI-DIARIO-019] C11 Tirar um ingrediente do alimento composto', async () => {
    const h = await renderFoods('/diary');
    await h.gateway.createCompositeFood('f', { name: 'Café com leite da casa', servingName: '1 xícara', servings: 1, ingredients: COFFEE });
    const { foodId } = family(h.state, 'Café com leite da casa')!;
    cleanup();
    const again = await renderFoods(`/diary/add?meal=breakfast&food=${foodId}`, { state: h.state });
    fireEvent.click(await screen.findByRole('button', { name: /^Ingredientes/ }));
    const calories = screen.getByRole('region', { name: 'Calorias' });
    expect(within(calories).getByText('73')).toBeTruthy();
    fireEvent.click(box(document.body, /^Açúcar/));
    expect(within(calories).getByText('34')).toBeTruthy();
    log(document.body, 'Registrar');
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(again.calls.logFood.mock.calls[0]?.[1].items[0]).toMatchObject({ kind: 'food', foodId, ingredientAmounts: [{ foodId: 'alimento-acucar', amount: 0 }] }));
    expect(again.state.diary.entries.at(-1)!.values.kcal).toBe(34);
    expect(family(again.state, 'Café com leite da casa')!.composition!.ingredients).toHaveLength(3);
  });

  it('[RF-ALI-DIARIO-019] C12 Pôr de volta ao alterar: volta com a quantidade da receita', async () => {
    const h = await renderFoods('/diary');
    await h.gateway.updateDiaryEntry('f', 'registro-005', { ingredientAmounts: [{ foodId: CREAM, amount: 0 }] });
    cleanup();
    const again = await openEdit({ state: h.state });
    openOthers(document.body);
    expect(box(document.body, /^Creme de leite/).checked).toBe(false);
    fireEvent.click(box(document.body, /^Creme de leite/));
    expect(field(document.body, 'Quantidade de creme de leite').value).toBe('50');
    log(document.body, 'Salvar');
    await waitFor(() => expect(again.calls.updateDiaryEntry).toHaveBeenCalledWith(expect.any(String), 'registro-005', { ingredientAmounts: [{ foodId: CREAM, amount: 50 }] }));
    expect(again.state.diary.entries.find((e) => e.entryId === 'registro-005')!.values.kcal).toBe(620);
  });

  it('[RF-ALI-DIARIO-019] C13 Tirar todos os ingredientes: o último fica, com a explicação', async () => {
    const { sheet } = await openLunch();
    openOthers(sheet);
    for (const name of [/^Creme de leite/, /^Leite de coco/, /^Azeite/, /^Cebola/, /^Curry em pó/]) fireEvent.click(box(sheet, name));
    set(bar(sheet, 'Peito de frango'), '0');
    set(bar(sheet, 'Arroz branco cru'), '0');
    expect(within(sheet).getByRole('alert').textContent).toBe('Fica pelo menos um ingrediente. Para não registrar o prato, desmarque o prato.');
    expect(bar(sheet, 'Arroz branco cru').getAttribute('aria-valuetext')).toBe('80 g, na receita: 46 g');
    // Another one back, and the explanation leaves.
    set(bar(sheet, 'Peito de frango'), '125');
    expect(within(sheet).queryByRole('alert')).toBeNull();
  });

  it('[RN-ALI-DIARIO-022] "Trocar" por uma receita traz os ingredientes dela', async () => {
    const h = await renderFoods('/diary');
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
    const sheet = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    // The omelette has no flexible ingredient: no bars and no summary of the day (prototype `registrarPlanejado`).
    expect(within(sheet).queryByRole('region', { name: 'Resumo do dia' })).toBeNull();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Trocar Omelete de legumes' }));
    const search = await screen.findByRole('dialog', { name: 'Trocar Omelete de legumes' });
    set(within(search).getByRole('searchbox'), 'curry');
    fireEvent.click(await within(search).findByRole('button', { name: /^Frango ao curry/ }));
    const swapped = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    // 512,5 kcal of the omelette in servings of 620.
    await waitFor(() => expect(field(swapped, 'Quantidade').value).toBe('0,75'));
    set(bar(swapped, 'Arroz branco cru'), '20');
    await logWarned(swapped);
    await waitFor(() => expect(h.calls.logPlannedMeal.mock.calls[0]?.[1]).toMatchObject({ replacement: { kind: 'recipe', recipeId: CURRY, quantity: 0.75 }, ingredientAmounts: [{ foodId: RICE, amount: 20 }] }));
  });

  it('[RN-ALI-DIARIO-022] a conta: porção, ajuste e só o que mudou', () => {
    const curry = dishOfRecipe({ servings: 4, ...recipeIngredients(CURRY, 4) })!;
    expect(Math.round(dishValues(curry).kcal)).toBe(620);
    const changed = withAmounts(curry, [{ foodId: RICE, amount: 60 }])!;
    expect(changedAmounts(dishAt(changed, 1.5), curry)).toEqual([{ foodId: RICE, amount: 90 }]);
    expect(changedAmounts(dishAt(curry, 0.75), curry)).toEqual([]);
    expect(withAmounts(curry, curry.ingredients.map((i) => ({ foodId: i.foodId, amount: 0 })))).toBeNull();
  });
});
