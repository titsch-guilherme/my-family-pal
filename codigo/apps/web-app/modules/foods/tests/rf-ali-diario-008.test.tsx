// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, meal, renderFoods } from './harness.tsx';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';

const setOnline = async (value: boolean) => {
  Object.defineProperty(navigator, 'onLine', { configurable: true, value });
  await act(async () => void window.dispatchEvent(new Event(value ? 'online' : 'offline')));
};

afterEach(async () => {
  await setOnline(true);
  cleanup();
});

const openItem = async (mealName: string, item: RegExp) => fireEvent.click(within(await meal(mealName)).getByRole('button', { name: item }));

describe('RF-ALI-DIARIO-008 Editar e remover um registro', () => {
  it('[RF-ALI-DIARIO-008] C01 Editar a quantidade', async () => {
    const h = await renderFoods('/diary');
    await openItem('Café da manhã', /^Pão italiano/);
    await click(/^Alterar quantidade, medida ou refeição/);
    // A screen of its own, as the prototype Diario draws the state `editar`: who logged it and when, under the name.
    expect(await screen.findByRole('heading', { level: 1, name: 'Alterar registro' })).toBeTruthy();
    expect(screen.getByText(/^Café da manhã · registrado por você às/)).toBeTruthy();
    const qty = await screen.findByLabelText('Quantidade');
    fireEvent.change(qty, { target: { value: '1' } });
    expect(await screen.findByText('114')).toBeTruthy();
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    expect(h.calls.updateDiaryEntry.mock.calls[0]![2]).toEqual({ quantity: 1 });
    expect(await within(await meal('Café da manhã')).findByText('1 fatia · 50 g')).toBeTruthy();
  });

  // The prototype Diario, state `itemAcoes`, has text only; an icon takes the room the first action needs on a phone.
  it('[RF-ALI-DIARIO-008] C01 as ações do registro só têm texto, como no protótipo', async () => {
    await renderFoods('/diary');
    await openItem('Café da manhã', /^Pão italiano/);
    const edit = await screen.findByRole('button', { name: /^Alterar quantidade, medida ou refeição/ });
    const actions = within(edit.closest('ul')!).getAllByRole('button');
    expect(actions.length).toBeGreaterThan(2);
    expect(actions.filter((a) => a.querySelector('svg'))).toEqual([]);
  });

  it('[RF-ALI-DIARIO-008] C02 Mover para outra refeição', async () => {
    const h = await renderFoods('/diary');
    await openItem('Café da manhã', /^Banana/);
    await click(/^Alterar quantidade, medida ou refeição/);
    fireEvent.change(await screen.findByLabelText('Refeição'), { target: { value: 'afternoon_snack' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    expect(h.calls.updateDiaryEntry.mock.calls[0]![2]).toEqual({ meal: 'afternoon_snack' });
    expect(await within(await meal('Lanche da tarde')).findByText('Banana')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-008] C03 Remover', async () => {
    const h = await renderFoods('/diary');
    await openItem('Café da manhã', /^Requeijão/);
    await click('Remover');
    expect(await screen.findByText('Item removido.')).toBeTruthy();
    await waitFor(() => expect(within(screen.getByRole('article', { name: 'Café da manhã' })).queryByText('Requeijão')).toBeNull());
    expect(h.calls.deleteDiaryEntry).toHaveBeenCalledTimes(1);
    await click('Desfazer');
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ meal: 'breakfast', items: [{ kind: 'food', quantity: 1 }] });
    expect(await within(await meal('Café da manhã')).findByText('Requeijão')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-008] RN-ALI-DIARIO-019 sem conexão, o diário guardado fica à mostra com o aviso', async () => {
    await renderFoods('/diary');
    await meal('Café da manhã');
    expect(screen.queryByText(/^Sem conexão\./)).toBeNull();
    await setOnline(false);
    expect(await screen.findByText(/^Sem conexão\. Você vê o diário guardado neste aparelho/)).toBeTruthy();
    expect(await meal('Café da manhã')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-008] C01 Editar a quantidade - trocar a medida de 1.500 g não vira 1,5', async () => {
    const state = createFakeFoodsState();
    const i = state.diary.entries.findIndex((e) => e.memberId === 'guilherme' && e.date === '2026-12-12' && e.name.startsWith('Pão italiano'));
    const entry = { ...state.diary.entries[i]!, quantity: 1500, measureId: 'gram', measureName: 'gram' };
    state.diary.entries[i] = entry;
    const h = await renderFoods(`/diary/entry/${entry.entryId}`, { state });
    expect(((await screen.findByRole('textbox', { name: 'Quantidade' })) as HTMLInputElement).value).toBe('1500');
    const measure = (await screen.findByRole('combobox', { name: 'Medida' })) as HTMLSelectElement;
    const other = [...measure.options].find((o) => o.value !== 'gram')!;
    fireEvent.change(measure, { target: { value: other.value } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    // The quantity stays as it was, so only the measure is sent.
    expect(h.calls.updateDiaryEntry.mock.calls[0]![2]).toEqual({ measureId: other.value });
  });

  it('[RF-ALI-DIARIO-008] C01 Editar a quantidade - "1.500" digitado em português é 1500 (DEC-2011)', async () => {
    const state = createFakeFoodsState();
    const i = state.diary.entries.findIndex((e) => e.memberId === 'guilherme' && e.date === '2026-12-12' && e.name.startsWith('Pão italiano'));
    const entry = { ...state.diary.entries[i]!, quantity: 100, measureId: 'gram', measureName: 'gram' };
    state.diary.entries[i] = entry;
    const h = await renderFoods(`/diary/entry/${entry.entryId}`, { state });
    fireEvent.change(await screen.findByRole('textbox', { name: 'Quantidade' }), { target: { value: '1.500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    expect(h.calls.updateDiaryEntry.mock.calls[0]![2]).toEqual({ quantity: 1500 });
  });

  it.each([
    ['só a refeição: a quantidade não tocada não volta', 'Refeição', 'dinner', { meal: 'dinner' }],
    ['a medida: leva junto a quantidade que a pessoa viu', 'Medida', null, { quantity: 100 }],
    ['a quantidade: leva junto a medida que a pessoa viu', 'Quantidade', '120', { quantity: 120, measureId: 'gram' }],
  ])('[RF-ALI-DIARIO-008] C01 Editar a quantidade - o registro muda em outro aparelho com a tela aberta e a pessoa muda %s', async (_, field, value, sent) => {
    const state = createFakeFoodsState();
    const i = state.diary.entries.findIndex((e) => e.memberId === 'guilherme' && e.date === '2026-12-12' && e.name.startsWith('Pão italiano'));
    const entry = { ...state.diary.entries[i]!, quantity: 100, measureId: 'gram', measureName: 'gram' };
    state.diary.entries[i] = entry;
    const h = await renderFoods(`/diary/entry/${entry.entryId}`, { state });
    const measure = (await screen.findByRole('combobox', { name: 'Medida' })) as HTMLSelectElement;
    const other = [...measure.options].find((o) => o.value !== 'gram')!.value;
    state.diary.entries[i] = { ...entry, name: 'Pão da padaria', quantity: 3, measureId: other };
    await act(() => h.client.invalidateQueries());
    await screen.findByRole('heading', { name: 'Pão da padaria' });
    // What the person sees does not change under their hands.
    expect((screen.getByRole('textbox', { name: 'Quantidade' }) as HTMLInputElement).value).toBe('100');
    fireEvent.change(screen.getByLabelText(field), { target: { value: value ?? other } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    expect(h.calls.updateDiaryEntry.mock.calls[0]![2]).toEqual(field === 'Medida' ? { ...sent, measureId: other } : sent);
  });
});
