// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { recipeReturn } from '../src/adapters/inbound/ui/FoodFormPage.tsx';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-005 Cadastrar alimento próprio', () => {
  it('[RF-ALI-ALIMENTO-005] C01 Cadastro válido', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Pão da padaria da esquina');
    type('Proteína', '8');
    type('Carboidrato', '50');
    type('Gordura', '3');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Pão da padaria da esquina')).toBeTruthy());
    // Calories were not typed: 50×4 + 8×4 + 3×9.
    expect(family(h.state, 'Pão da padaria da esquina')!.per100).toEqual({ kcal: 259, proteinG: 8, carbsG: 50, fatG: 3 });
    expect(await screen.findByText('Alimento salvo.')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-005] C02 Dados obrigatórios ausentes', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Proteína', '8');
    type('Gordura', '3');
    await click('Salvar');
    expect(await screen.findByText('Digite o nome do alimento, até 80 caracteres.')).toBeTruthy();
    expect(screen.getByText('Informe o valor em gramas.')).toBeTruthy();
    expect(screen.getByLabelText('Carboidrato').getAttribute('aria-invalid')).toBe('true');
    expect(h.calls.createFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-ALIMENTO-005] a recusa do serviço vem para a vista em cada tentativa: o botão fica no fim do formulário (DIV-1163)', async () => {
    const seen: string[] = [];
    const before = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) {
      seen.push(this.textContent ?? '');
    };
    try {
      await renderFoods('/foods/new', { gateway: { createFood: () => Promise.reject(new Error('offline')) } });
      await formReady();
      type('Nome', 'Pão');
      for (const label of ['Proteína', 'Carboidrato', 'Gordura']) type(label, '3');
      for (const times of [1, 2]) {
        await click('Salvar');
        const text = (await screen.findByRole('alert')).textContent;
        await waitFor(() => expect(seen.filter((s) => s === text)).toHaveLength(times));
      }
    } finally {
      Element.prototype.scrollIntoView = before;
    }
  });

  it('[RF-ALI-ALIMENTO-005] C03 Valores impossíveis', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Erro de digitação');
    type('Proteína', '40');
    type('Carboidrato', '50');
    type('Gordura', '20');
    await click('Salvar');
    expect(await screen.findByText('Proteína, carboidrato e gordura somam no máximo 100 g a cada 100 g.')).toBeTruthy();
    expect(h.calls.createFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-ALIMENTO-005] C01 Cadastro válido, vindo de uma receita em edição: volta para ela com o alimento (RF-ALI-RECEITA-003 C05, DIV-197)', () => {
    expect(recipeReturn('/recipes/new')).toBe('/recipes/new');
    expect(recipeReturn('/recipes/receita-feijoada/edit')).toBe('/recipes/receita-feijoada/edit');
    for (const outside of [null, '', '/foods', '//evil.example/recipes/x', '/recipes', 'https://evil.example/recipes/x', '/recipes/x?y=1']) expect(recipeReturn(outside)).toBeNull();
  });
});
