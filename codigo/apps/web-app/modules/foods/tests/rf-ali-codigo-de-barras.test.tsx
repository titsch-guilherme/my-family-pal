// @vitest-environment jsdom
// The web has no camera reader: the code is typed (ADR-0048, DEC-741).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const IOGURTE = '7891234567895';

describe('RF-ALI-ALIMENTO-002 Buscar alimento por código de barras', () => {
  it('[RF-ALI-ALIMENTO-002] C02 Código digitado: "Ler código de barras" de Alimentos acha o produto e abre o detalhe', async () => {
    const h = await renderFoods('/foods');
    await click('Ler código de barras');
    await screen.findByLabelText('Código de barras');
    type('Código de barras', IOGURTE);
    await click('Buscar');
    await heading('Iogurte natural integral');
    expect(h.calls.lookupFoodByBarcode).toHaveBeenCalledWith(h.state.context!.familyId, IOGURTE);
  });

  it('[RF-ALI-ALIMENTO-002] C04 Código inválido: mostra a mensagem e nada é buscado', async () => {
    const h = await renderFoods('/foods/barcode');
    await screen.findByLabelText('Código de barras');
    for (const code of ['78912A4567895', '1234567', '123456789012345']) {
      type('Código de barras', code);
      await click('Buscar');
      expect(await screen.findByText('O código de barras tem de 8 a 14 números.')).toBeTruthy();
    }
    expect(h.calls.lookupFoodByBarcode).not.toHaveBeenCalled();
  });
});

describe('RF-ALI-ALIMENTO-008 Código de barras não encontrado', () => {
  it('[RF-ALI-ALIMENTO-008] C01 Código desconhecido: oferece cadastrar e o formulário abre com o código', async () => {
    await renderFoods('/foods/barcode');
    await screen.findByLabelText('Código de barras');
    type('Código de barras', '7890000000017');
    await click('Buscar');
    await heading('Não encontramos o código 7890000000017');
    await click('Cadastrar com este código');
    await heading('Cadastrar alimento');
    await waitFor(() => expect((screen.getByLabelText(/^Código de barras/) as HTMLInputElement).value).toBe('7890000000017'));
  });
});

describe('RF-ALI-DIARIO-004 Registrar pelo leitor de código de barras', () => {
  it('[RF-ALI-DIARIO-004] C03 Digitar o código: o produto abre em "Quanto?" na refeição e é registrado', async () => {
    const h = await renderFoods('/diary/add?meal=dinner');
    await click('Código de barras');
    await screen.findByLabelText('Código de barras');
    type('Código de barras', IOGURTE);
    await click('Buscar');
    await screen.findByRole('textbox', { name: 'Quanto?' });
    expect(screen.getAllByText('Iogurte natural integral').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    // Guilherme avoids lactose: the yogurt asks for confirmation first (RF-ALI-RESTRICAO-005).
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ meal: 'dinner', items: [{ kind: 'food', foodId: 'alimento-iogurte-natural-integral' }] });
  });

  it('[RF-ALI-DIARIO-004] C04 Produto não encontrado: cadastra com o código e volta para registrar na refeição', async () => {
    const h = await renderFoods('/diary/add?meal=dinner');
    await click('Código de barras');
    await screen.findByLabelText('Código de barras');
    type('Código de barras', '7890000000017');
    await click('Buscar');
    await click('Cadastrar com este código');
    await formReady();
    type('Nome', 'Granola de pote');
    type('Proteína', '10');
    type('Carboidrato', '64');
    type('Gordura', '14');
    await click('Salvar');
    await screen.findByRole('textbox', { name: 'Quanto?' });
    expect(screen.getAllByText('Granola de pote').length).toBeGreaterThan(0);
    expect(h.calls.createFood.mock.calls[0]![1]).toMatchObject({ barcode: '7890000000017' });
  });

  it('[RF-ALI-DIARIO-004] C05 Dependente com conta: código desconhecido explica que só um adulto cadastra', async () => {
    await renderFoods('/diary/barcode?from=diary&meal=lunch', { persona: 'dependent' });
    await screen.findByLabelText('Código de barras');
    type('Código de barras', '7890000000017');
    await click('Buscar');
    const empty = (await heading('Não encontramos o código 7890000000017')).closest('section, div') as HTMLElement;
    expect(within(document.body).getByText('Só um adulto da família pode mudar o catálogo.')).toBeTruthy();
    expect(within(empty).queryByRole('button', { name: 'Cadastrar com este código' })).toBeNull();
  });
});
