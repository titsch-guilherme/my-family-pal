// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, renderFoods } from './harness.tsx';

afterEach(cleanup);

const choose = async (name: string) => fireEvent.click(await screen.findByRole('button', { name: `Escolher ${name}` }));

describe('RF-ALI-DIARIO-017 Adicionar vários alimentos de uma vez', () => {
  it('[RF-ALI-DIARIO-017] C01 Juntar e registrar', async () => {
    const h = await renderFoods('/diary/add?meal=breakfast');
    await choose('Pão italiano');
    await choose('Banana');
    fireEvent.click(await screen.findByRole('tab', { name: 'Escolhidos (2)' }));
    expect(await screen.findByText(/^Escolhidos: 2 itens/)).toBeTruthy();
    await click('Registrar 2 itens');
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    const input = h.calls.logFood.mock.calls[0]![1];
    expect(input.meal).toBe('breakfast');
    expect(input.items.map((i: { foodId: string }) => i.foodId)).toEqual(['alimento-pao-italiano', 'alimento-banana']);
    expect(await screen.findByText('2 itens registrados no café da manhã.')).toBeTruthy();
    // Prototype `registrado`: the person stays on Adicionar alimento; "Ver diário" goes back to the diary.
    expect(screen.getByRole('heading', { name: 'Adicionar alimento', level: 1 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ver diário' }));
    expect(await screen.findByRole('heading', { name: 'Diário', level: 1 })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-017] C02 Desistir', async () => {
    const h = await renderFoods('/diary/add');
    await choose('Pão italiano');
    await choose('Banana');
    await click('Voltar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Descartar 2 itens escolhidos?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }));
    expect(await screen.findByRole('heading', { name: 'Diário', level: 1 })).toBeTruthy();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });
});
