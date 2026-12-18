// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

// A page of its own, as the prototype AdicionarAlimento `caloriasRapidas` draws it.
const openQuick = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Calorias rápidas' }));
  await screen.findByRole('heading', { name: 'Calorias rápidas', level: 1 });
  return document.body;
};

describe('RF-ALI-DIARIO-007 Registrar calorias rápidas', () => {
  it('[RF-ALI-DIARIO-007] C01 Calorias rápidas', async () => {
    const h = await renderFoods('/diary/add?meal=afternoon_snack');
    const sheet = await openQuick();
    fireEvent.change(within(sheet).getByRole('textbox', { name: /^Descrição/ }), { target: { value: 'Café na padaria' } });
    fireEvent.change(within(sheet).getByRole('textbox', { name: /^Calorias/ }), { target: { value: '250' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ meal: 'afternoon_snack', items: [{ kind: 'quick', quickName: 'Café na padaria', quick: { kcal: 250, proteinG: 0, carbsG: 0, fatG: 0 } }] });
    expect(await screen.findByText('Café na padaria registrado no lanche da tarde.')).toBeTruthy();
    expect(await screen.findByRole('heading', { name: 'Adicionar alimento', level: 1 })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-007] C02 Com macros', async () => {
    const h = await renderFoods('/diary/add?meal=afternoon_snack');
    const sheet = await openQuick();
    fireEvent.change(within(sheet).getByRole('textbox', { name: /^Calorias/ }), { target: { value: '250' } });
    fireEvent.change(within(sheet).getByRole('textbox', { name: /^Proteína/ }), { target: { value: '8' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1].items[0].quick).toEqual({ kcal: 250, proteinG: 8, carbsG: 0, fatG: 0 });
  });

  it('[RF-ALI-DIARIO-007] C03 Valor fora do limite', async () => {
    const h = await renderFoods('/diary/add');
    const sheet = await openQuick();
    for (const value of ['0', '5001']) {
      fireEvent.change(within(sheet).getByRole('textbox', { name: /^Calorias/ }), { target: { value } });
      fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
      expect(await within(sheet).findByText('Informe de 1 a 5.000 kcal.')).toBeTruthy();
    }
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });
});
