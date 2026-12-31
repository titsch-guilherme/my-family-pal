// @vitest-environment jsdom
// RF-ALI-ALIMENTO-011 C02 Unidade imperial, on the web-app over the fake gateways: the service keeps grams and
// millilitres, the screens show and take oz and fl oz (RN-ALI-ALIMENTO-011; one decimal, DEC-647). The nutrients keep
// their units and the values stay per 100 g or 100 mL.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { IMPERIAL_UNITS, INTERNATIONAL_UNITS } from '@mfp/web-navigation';
import { click, extraFood, formReady, heading, meal, renderFoods, type } from './harness.tsx';
import { forgetUnits, useUnits } from './units.ts';
import { createFakeFoodsState, type FakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';

afterEach(() => {
  cleanup();
  forgetUnits();
});

const withJuice = (state: FakeFoodsState) =>
  state.family.push(
    extraFood({
      foodId: 'suco-integral',
      name: 'Suco de laranja integral',
      state: 'liquid',
      per100: { kcal: 45, proteinG: 0.7, carbsG: 10, fatG: 0.2 },
      measures: [{ kind: 'serving', measureId: 'medida-porcao', name: 'porção', baseAmount: 200 }],
    }),
  );

describe('RF-ALI-ALIMENTO-011 Alimento líquido em mililitros', () => {
  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a porção de 200 mL aparece como 6,8 fl oz', async () => {
    await useUnits();
    const h = await renderFoods('/foods', { gateway: {} });
    withJuice(h.state);
    cleanup();
    await renderFoods('/foods/suco-integral', { state: h.state });
    await heading('Suco de laranja integral');
    expect(screen.getAllByText(/6,8 fl oz/).length).toBeGreaterThan(0);
    // The values stay per 100 mL: the nutrients keep the unit of the label.
    expect(screen.getByRole('heading', { name: 'Informação nutricional (por 100 mL)' })).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - no sistema internacional a porção segue em mL', async () => {
    await useUnits(INTERNATIONAL_UNITS);
    const h = await renderFoods('/foods', { gateway: {} });
    withJuice(h.state);
    cleanup();
    await renderFoods('/foods/suco-integral', { state: h.state });
    await heading('Suco de laranja integral');
    expect(screen.getAllByText(/200 mL/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/fl oz/)).toBeNull();
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - o diário mostra os gramas em oz', async () => {
    await useUnits(IMPERIAL_UNITS);
    await renderFoods('/diary');
    // 2 fatias de pão italiano são 100 g.
    expect(await within(await meal('Café da manhã')).findByText('2 fatias · 3,5 oz')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a medida nova é digitada em oz e guardada em gramas', async () => {
    const h = await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures');
    await useUnits();
    await formReady();
    const kind = screen.getByLabelText('Medida') as HTMLSelectElement;
    fireEvent.change(kind, { target: { value: 'unit' } });
    expect(screen.getByText('oz')).toBeTruthy();
    type('Equivale a', '1');
    await click('Adicionar medida');
    await waitFor(() => expect(h.calls.addFoodMeasure).toHaveBeenCalled());
    expect(h.calls.addFoodMeasure.mock.calls[0]![2]).toMatchObject({ kind: 'unit', baseAmount: 28.35 });
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - em Quanto? os gramas viram onças e o registro sai em gramas', async () => {
    await useUnits();
    const h = await renderFoods('/diary/add');
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'arroz branco');
    const item = (await screen.findByText('Arroz branco cozido', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    fireEvent.click(within(item).getAllByRole('button')[0]!);
    await screen.findByRole('textbox', { name: 'Quanto?' });
    const measure = (await screen.findByRole('combobox', { name: 'Medida' })) as HTMLSelectElement;
    const ounces = [...measure.options].find((o) => o.textContent === 'onças')!;
    expect(ounces).toBeTruthy();
    expect([...measure.options].some((o) => o.textContent === 'escumadeira (3,2 oz)')).toBe(true);
    fireEvent.change(measure, { target: { value: ounces.value } });
    // 352.8 oz are 10,001.71 g, above the most the service takes.
    fireEvent.change(screen.getByLabelText('Quanto?'), { target: { value: '352,8' } });
    expect(screen.getByText('Informe uma quantidade menor.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Registrar' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Quanto?'), { target: { value: '352,7' } });
    expect((screen.getByRole('button', { name: 'Registrar' }) as HTMLButtonElement).disabled).toBe(false);
    fireEvent.change(screen.getByLabelText('Quanto?'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    // 5 oz are 141,75 g.
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ items: [{ kind: 'food', foodId: 'alimento-arroz-branco-cozido', quantity: 141.75, measureId: 'gram' }] });
  });

  // The preference is read from the service: it can arrive after the screen (review of PR 735).
  const field = async (name: string) => (await screen.findByRole('textbox', { name })) as HTMLInputElement;

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega com o Quanto? aberto não troca a quantidade', async () => {
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'granola', name: 'Granola da feira', per100: { kcal: 400, proteinG: 10, carbsG: 60, fatG: 12 }, measures: [] }));
    const h = await renderFoods('/diary/add', { state });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'granola da feira');
    const item = (await screen.findByText('Granola da feira', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    fireEvent.click(within(item).getAllByRole('button')[0]!);
    expect((await field('Quanto?')).value).toBe('100');
    await act(() => useUnits());
    expect((await field('Quanto?')).value).toBe('3,5');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ items: [{ foodId: 'granola', quantity: 100 }] });
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega com o registro aberto não troca a quantidade', async () => {
    const state = createFakeFoodsState();
    const i = state.diary.entries.findIndex((e) => e.memberId === 'guilherme' && e.date === '2026-12-12' && e.name.startsWith('Pão italiano'));
    const entry = { ...state.diary.entries[i]!, quantity: 100, measureId: 'gram', measureName: 'gram' };
    state.diary.entries[i] = entry;
    const h = await renderFoods(`/diary/entry/${entry.entryId}`, { state });
    expect((await field('Quantidade')).value).toBe('100');
    await act(() => useUnits());
    expect((await field('Quantidade')).value).toBe('3,5');
    fireEvent.change(screen.getByLabelText('Refeição'), { target: { value: 'dinner' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    expect(h.calls.updateDiaryEntry.mock.calls[0]![2]).toEqual({ meal: 'dinner' });
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega com a troca do planejado aberta não troca a quantidade', async () => {
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'granola', name: 'Granola da feira', per100: { kcal: 400, proteinG: 10, carbsG: 60, fatG: 12 }, measures: [] }));
    const h = await renderFoods('/diary', { state });
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
    const sheet = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    fireEvent.click(within(sheet).getByRole('button', { name: /^Trocar/ }));
    const search = await screen.findByRole('searchbox');
    fireEvent.change(search, { target: { value: 'granola da feira' } });
    fireEvent.click(await screen.findByRole('button', { name: /Granola da feira/ }));
    // 513 kcal of the omelet are 130 g of granola.
    await waitFor(async () => expect((await field('Quantidade')).value).toBe('130'));
    await act(() => useUnits());
    expect((await field('Quantidade')).value).toBe('4,6');
    await click('Registrar tudo');
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalled());
    expect(h.calls.logPlannedMeal.mock.calls[0]![1]).toMatchObject({ replacement: { foodId: 'granola', measureId: 'gram', quantity: 130 } });
  });

  // A field that opens empty is empty again: the number typed so far was in the other unit.
  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega ao escolher um alimento limpa a quantidade digitada', async () => {
    await renderFoods('/diary/targets/daily');
    await click('Adicionar alimento');
    type('Buscar alimento', 'Maçã');
    await click(/^Maçã/);
    await field('Quanto?');
    fireEvent.change(screen.getByRole('combobox', { name: 'Medida' }), { target: { value: 'gram' } });
    type('Quanto?', '100');
    await act(() => useUnits());
    expect((await field('Quanto?')).value).toBe('');
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - o limite da quantidade vale em gramas, não no número digitado em oz', async () => {
    await useUnits();
    await renderFoods('/diary/targets/daily');
    await click('Adicionar alimento');
    type('Buscar alimento', 'Maçã');
    await click(/^Maçã/);
    await field('Quanto?');
    fireEvent.change(screen.getByRole('combobox', { name: 'Medida' }), { target: { value: 'gram' } });
    // 400 oz are 11,340 g, above the 10,000 the service takes.
    type('Quanto?', '400');
    await click('Adicionar');
    expect(await screen.findByText('Informe uma quantidade menor.')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega ao escolher um alimento mantém a quantidade em fatias', async () => {
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'broa', name: 'Broa da feira', measures: [{ kind: 'slice', measureId: 'medida-fatia', name: 'fatia', baseAmount: 40 }] }));
    await renderFoods('/diary/targets/daily', { state });
    await click('Adicionar alimento');
    type('Buscar alimento', 'broa da feira');
    await click(/^Broa da feira/);
    await field('Quanto?');
    expect((screen.getByRole('combobox', { name: 'Medida' }) as HTMLSelectElement).value).toBe('medida-fatia');
    type('Quanto?', '2');
    await act(() => useUnits());
    expect((await field('Quanto?')).value).toBe('2');
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a mudança só do peso corporal mantém a quantidade digitada', async () => {
    await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures');
    await formReady();
    type('Equivale a', '100');
    await act(() => useUnits({ ...INTERNATIONAL_UNITS, bodyWeight: 'lb' }));
    expect((screen.getByLabelText('Equivale a') as HTMLInputElement).value).toBe('100');
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega com a medida nova aberta limpa a equivalência digitada', async () => {
    await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures');
    await formReady();
    type('Equivale a', '100');
    await act(() => useUnits());
    expect((screen.getByLabelText('Equivale a') as HTMLInputElement).value).toBe('');
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a preferência que chega com o cadastro aberto limpa a porção digitada', async () => {
    await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Biscoito de aveia');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    type('Porção do rótulo', '30');
    await act(() => useUnits());
    expect((screen.getByLabelText('Porção do rótulo') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Biscoito de aveia');
  });
});
