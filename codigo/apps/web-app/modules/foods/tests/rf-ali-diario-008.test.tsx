// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, meal, renderFoods } from './harness.tsx';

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
});
