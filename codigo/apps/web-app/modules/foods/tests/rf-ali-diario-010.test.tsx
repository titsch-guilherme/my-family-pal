// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

const copyFromYesterday = async (mealName: string) => {
  fireEvent.click(within(await meal(mealName)).getByRole('button', { name: 'Copiar de outro dia' }));
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(`^Ontem · ${mealName}`) }));
};

describe('RF-ALI-DIARIO-010 Copiar uma refeição de outro dia', () => {
  it('[RF-ALI-DIARIO-010] C01 Copiar o café da manhã de ontem', async () => {
    const h = await renderFoods('/diary?date=2026-12-12');
    await copyFromYesterday('Lanche da tarde');
    await waitFor(() => expect(h.calls.copyDiaryMeal).toHaveBeenCalled());
    expect(h.calls.copyDiaryMeal.mock.calls[0]![1]).toEqual({ memberId: 'guilherme', fromDate: '2026-12-11', fromMeal: 'afternoon_snack', toDate: '2026-12-12', toMeal: 'afternoon_snack' });
    expect(await screen.findByText(/itens copiados para o lanche da tarde\./)).toBeTruthy();
  });

  // DIV-2475: a meal with one item is copied in the singular.
  it('[RF-ALI-DIARIO-010] C01 Copiar uma refeição de um item só: o aviso fica no singular', async () => {
    const h = await renderFoods('/diary?date=2026-12-12', { gateway: { copyDiaryMeal: async () => ({ entryIds: ['copied-1'] }) as never } });
    await copyFromYesterday('Lanche da tarde');
    await waitFor(() => expect(h.calls.copyDiaryMeal).toHaveBeenCalled());
    expect(await screen.findByText('1 item copiado para o lanche da tarde.')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-010] C02 Refeição de destino já tem itens', async () => {
    await renderFoods('/diary');
    const before = within(await meal('Lanche da tarde')).getAllByRole('listitem').length;
    await copyFromYesterday('Lanche da tarde');
    await waitFor(() => expect(within(screen.getByRole('article', { name: 'Lanche da tarde' })).getAllByRole('listitem').length).toBeGreaterThan(before));
    expect(within(screen.getByRole('article', { name: 'Lanche da tarde' })).getByText('Maçã')).toBeTruthy();
  });
});
