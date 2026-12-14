// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { button, CURRY, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RECEITA-002 Ver receita', () => {
  it('[RF-ALI-RECEITA-002] C01 Detalhe: refeições, tempo, porções, ingredientes com quantidades, preparo e valores por porção', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByRole('heading', { name: 'Frango ao curry com arroz', level: 1 });
    const main = document.body;
    expect(words(main)).toContain('4 porções · 40 min · Para Almoço e jantar');
    expect(words(main)).toContain('620 kcal por porção');
    expect(words(main)).toContain('Arroz branco cru 1 xícara · 185 g 670 kcal');
    expect(words(main)).toContain('Peito de frango 500 g 825 kcal');
    expect(screen.getByText(/Doure a cebola no azeite/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Registrar no diário' })).toBeTruthy();
    (await button('Mais ações')).click();
    expect(await button('Editar')).toBeTruthy();
    expect(await button('Excluir')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-002] C02 Dependente com conta vinculada: vê a receita sem editar e excluir', async () => {
    await renderRecipes(`/recipes/${CURRY}`, { persona: 'dependent' });
    await screen.findByText('620');
    (await button('Mais ações')).click();
    await button('Marcar como favorita');
    expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Excluir' })).toBeNull();
  });
});
