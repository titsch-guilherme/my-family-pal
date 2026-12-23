// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cardTitles, renderRecipes } from './harness.tsx';

describe('RF-ALI-CARDAPIO-013 Guia de primeiro uso do cardápio', () => {
  it('[RF-ALI-CARDAPIO-013] C02 Cada passo leva à tela certa: Receitas abre com o filtro da refeição do passo', async () => {
    await renderRecipes('/recipes?meal=breakfast');
    await waitFor(() => expect(cardTitles()).toEqual(['Omelete de legumes']));
    expect(screen.getByRole('radio', { name: 'Café da manhã' }).getAttribute('aria-checked')).toBe('true');
  });
});
