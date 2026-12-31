// @vitest-environment jsdom
// The web has no camera reader: the code is typed (ADR-0048, DEC-741).
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const YOGURT = '7891234567895';
const UNKNOWN = '7891000100103';
const openCode = async () => {
  await click('Adicionar ingrediente');
  await click('Código de barras');
  await heading('Digitar o código');
};
const look = async (code: string) => {
  type('Código de barras', code);
  await click('Buscar');
};
const start = async () => {
  const h = await renderFoods('/foods/new');
  await formReady();
  type('Nome', 'Iogurte com granola');
  fireEvent.click(screen.getByRole('radio', { name: 'Pelos ingredientes' }));
  type('Nome da porção', '1 tigela');
  return h;
};
const kept = async () => {
  await formReady();
  expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Iogurte com granola');
  expect((screen.getByLabelText('Nome da porção') as HTMLInputElement).value).toBe('1 tigela');
};

describe('RF-ALI-ALIMENTO-022 Escolher o ingrediente do alimento composto pelo código de barras', () => {
  it('[RF-ALI-ALIMENTO-022] C02 Código digitado: o produto abre na quantidade e entra nos ingredientes', async () => {
    const h = await start();
    await openCode();
    await look(YOGURT);
    await heading('Ingrediente');
    expect(await screen.findByText('Iogurte natural integral')).toBeTruthy();
    expect(h.calls.lookupFoodByBarcode).toHaveBeenCalledWith(h.state.context!.familyId, YOGURT);
    type('Quanto?', '1');
    await click('Adicionar');
    await kept();
    expect(screen.getByRole('button', { name: /Iogurte natural integral/ })).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-022] C03 Código não encontrado: cadastra pelo rótulo, sem sair do alimento, e mede o produto novo', async () => {
    const h = await start();
    await openCode();
    await look(UNKNOWN);
    await heading(`Não encontramos o código ${UNKNOWN}`);
    await click('Cadastrar com este código');
    await heading('Cadastrar alimento');
    expect((screen.getByLabelText(/^Código de barras/) as HTMLInputElement).value).toBe(UNKNOWN);
    expect(screen.getByRole('radio', { name: 'Por porção do rótulo' }).getAttribute('aria-checked')).toBe('true');
    // A product with a barcode has its values on the label: it is not made of ingredients.
    expect(screen.queryByRole('radio', { name: 'Pelos ingredientes' })).toBeNull();
    type('Nome', 'Granola de pote');
    type(/^Porção do rótulo/, '40');
    type('Carboidrato', '26');
    type('Proteína', '4');
    type('Gordura', '6');
    await click('Salvar');
    await heading('Ingrediente');
    expect(await screen.findByText('Granola de pote')).toBeTruthy();
    expect(h.calls.createFood.mock.calls[0]![1]).toMatchObject({ name: 'Granola de pote', barcode: UNKNOWN });
    fireEvent.change(screen.getByLabelText('Medida'), { target: { value: 'gram' } });
    type('Quanto?', '80');
    await click('Adicionar');
    await kept();
    await click('Salvar');
    await waitFor(() => expect(h.calls.createCompositeFood).toHaveBeenCalled());
    expect(h.calls.createCompositeFood.mock.calls[0]![1]).toMatchObject({ name: 'Iogurte com granola', ingredients: [{ foodId: family(h.state, 'Granola de pote')!.foodId, measureId: 'gram', quantity: 80 }] });
  });

  it('[RF-ALI-ALIMENTO-022] C03 Código não encontrado: vindo de uma receita, o cadastro abre pelo rótulo e "Voltar" leva à escolha do ingrediente', async () => {
    await renderFoods(`/foods/new?barcode=${UNKNOWN}&returnTo=%2Frecipes%2Fnew`);
    await formReady();
    expect((screen.getByLabelText(/^Código de barras/) as HTMLInputElement).value).toBe(UNKNOWN);
    expect(screen.getByRole('radio', { name: 'Por porção do rótulo' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('link', { name: 'Voltar' }).getAttribute('href')).toBe('/recipes/new?picking=1');
    // ALI-P-73: a food made of ingredients keeps no code.
    expect(screen.queryByRole('radio', { name: 'Pelos ingredientes' })).toBeNull();
  });

  it('[RF-ALI-ALIMENTO-022] C04 Desistir do código: volta a "Escolha o ingrediente" e o alimento em edição fica como estava', async () => {
    await start();
    await openCode();
    await click('Voltar');
    await heading('Escolha o ingrediente');
    await click('Código de barras');
    await look(UNKNOWN);
    await click('Buscar pelo nome');
    await heading('Escolha o ingrediente');
    await click('Código de barras');
    await look(UNKNOWN);
    await click('Cadastrar com este código');
    await heading('Cadastrar alimento');
    await click('Voltar');
    await heading('Escolha o ingrediente');
    await click('Voltar');
    await kept();
  });

  it('[RF-ALI-ALIMENTO-022] C04 Desistir do código: a resposta que chega depois de "Voltar" não abre a quantidade', async () => {
    let answer!: (found: { foodId: string | null; canCreate: boolean }) => void;
    const h = await renderFoods('/foods/new', { gateway: { lookupFoodByBarcode: () => new Promise((resolve) => (answer = resolve)) } });
    await formReady();
    fireEvent.click(screen.getByRole('radio', { name: 'Pelos ingredientes' }));
    await openCode();
    await look(YOGURT);
    await click('Voltar');
    await heading('Escolha o ingrediente');
    await act(async () => answer({ foodId: h.state.family[0]!.foodId, canCreate: false }));
    expect(screen.getByRole('heading', { name: 'Escolha o ingrediente' })).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-022] os alimentos do dia a dia continuam só com a busca pelo nome (DEC-2220)', async () => {
    await renderFoods('/diary/targets/daily');
    await click('Adicionar alimento');
    await screen.findByRole('searchbox', { name: 'Buscar alimento' });
    expect(screen.queryByRole('button', { name: 'Código de barras' })).toBeNull();
    expect(await button('Voltar')).toBeTruthy();
  });
});
