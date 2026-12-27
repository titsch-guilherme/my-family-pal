// @vitest-environment jsdom
// The web has no camera reader: the code is typed (ADR-0048, DEC-741).
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { addIngredient } from './form-steps.ts';
import { click, renderRecipes, type } from './harness.tsx';

const COCONUT_MILK = '7891234500014';
const UNKNOWN = '7891000100103';
const chooser = () => screen.findByRole('heading', { name: 'Escolha o ingrediente', level: 1 });
const name = async () => ((await screen.findByLabelText('Nome')) as HTMLInputElement).value;
const openCode = async () => {
  await click('Adicionar ingrediente');
  await click('Código de barras');
  await screen.findByRole('heading', { name: 'Digitar o código', level: 1 });
};
const look = async (code: string) => {
  type('Código de barras', code);
  await click('Buscar');
};
const start = async () => {
  const h = await renderRecipes('/recipes/new');
  await screen.findByRole('button', { name: 'Adicionar ingrediente' });
  type('Nome', 'Curry de grão-de-bico');
  return h;
};

describe('RF-ALI-RECEITA-013 Escolher o ingrediente pelo código de barras', () => {
  it('[RF-ALI-RECEITA-013] C02 Código digitado: o produto abre na quantidade e entra nos ingredientes', async () => {
    const h = await start();
    await openCode();
    await look(COCONUT_MILK);
    expect(await screen.findByRole('heading', { name: 'Ingrediente', level: 1 })).toBeTruthy();
    expect(await screen.findByText('Leite de coco')).toBeTruthy();
    expect(h.calls.lookupFoodByBarcode).toHaveBeenCalledWith(h.state.context!.familyId, COCONUT_MILK);
    type('Quanto?', '200');
    await click('Adicionar');
    expect(await screen.findByRole('button', { name: /^Leite de coco.*380 kcal/ })).toBeTruthy();
    expect(await name()).toBe('Curry de grão-de-bico');
  });

  it('[RF-ALI-RECEITA-013] C02 Código digitado: um código inválido mostra a mensagem e nada é buscado', async () => {
    const h = await start();
    await openCode();
    await look('1234567');
    expect(await screen.findByText('O código de barras tem de 8 a 14 números.')).toBeTruthy();
    expect(h.calls.lookupFoodByBarcode).not.toHaveBeenCalled();
  });

  it('[RF-ALI-RECEITA-013] C02 Código digitado: sem conexão, o erro aparece no campo e a busca pode ser repetida', async () => {
    let fails = 1;
    await renderRecipes('/recipes/new', { gateway: { lookupFoodByBarcode: async () => (fails-- > 0 ? Promise.reject(new Error('offline')) : { foodId: 'alimento-leite-de-coco', canCreate: false }) } });
    await openCode();
    await look(COCONUT_MILK);
    await waitFor(() => expect(screen.getByLabelText('Código de barras').getAttribute('aria-invalid')).toBe('true'));
    await click('Buscar');
    expect(await screen.findByText('Leite de coco')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-013] C03 Código não encontrado: oferece cadastrar com o código, com a receita guardada', async () => {
    const h = await start();
    await openCode();
    await look(UNKNOWN);
    expect(await screen.findByRole('heading', { name: `Não encontramos o código ${UNKNOWN}` })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Buscar pelo nome' })).toBeTruthy();
    await click('Cadastrar com este código');
    await waitFor(() => expect(h.location()).toBe(`/foods/new?barcode=${UNKNOWN}&returnTo=%2Frecipes%2Fnew`));
    expect(JSON.parse(sessionStorage.getItem('mfp.recipes.draft.new')!).name).toBe('Curry de grão-de-bico');
  });

  it('[RF-ALI-RECEITA-013] C04 Produto que já está na receita: avisa e o ingrediente não entra duas vezes', async () => {
    await start();
    await addIngredient('coco', 'Leite de coco', '200');
    await openCode();
    await look(COCONUT_MILK);
    expect((await screen.findByRole('alert')).textContent).toBe('Este alimento já está na receita.');
    type('Quanto?', '100');
    await click('Adicionar');
    expect(screen.getByRole('heading', { name: 'Ingrediente', level: 1 })).toBeTruthy();
    await click('Voltar');
    await click('Voltar');
    expect(await screen.findAllByRole('button', { name: /^Leite de coco/ })).toHaveLength(1);
  });

  it('[RF-ALI-RECEITA-013] C05 Desistir do código: "Voltar" e "Buscar pelo nome" voltam à escolha, sem perder a receita', async () => {
    await start();
    await openCode();
    await click('Voltar');
    await chooser();
    await click('Código de barras');
    await look(UNKNOWN);
    await click('Buscar pelo nome');
    await chooser();
    await click('Código de barras');
    await look(UNKNOWN);
    await screen.findByRole('heading', { name: `Não encontramos o código ${UNKNOWN}` });
    await click('Voltar');
    await chooser();
    await click('Voltar');
    expect(await name()).toBe('Curry de grão-de-bico');
  });

  it('[RF-ALI-RECEITA-013] C05 Desistir do código: a resposta que chega depois de "Voltar" não abre a quantidade', async () => {
    let answer!: (found: { foodId: string | null; canCreate: boolean }) => void;
    await renderRecipes('/recipes/new', { gateway: { lookupFoodByBarcode: () => new Promise((resolve) => (answer = resolve)) } });
    await openCode();
    await look(COCONUT_MILK);
    await click('Voltar');
    await chooser();
    await act(async () => answer({ foodId: 'alimento-leite-de-coco', canCreate: false }));
    expect(await chooser()).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-013] C05 Desistir do código: quem desiste do cadastro volta a "Escolha o ingrediente"', async () => {
    const h = await renderRecipes('/recipes/new?picking=1');
    await chooser();
    await waitFor(() => expect(h.location()).toBe('/recipes/new'));
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(await screen.findByRole('button', { name: 'Adicionar ingrediente' })).toBeTruthy();
  });
});
