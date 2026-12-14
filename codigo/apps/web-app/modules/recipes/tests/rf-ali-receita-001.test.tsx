// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { button, cardTitles, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RECEITA-001 Listar e buscar receitas da família', () => {
  it('[RF-ALI-RECEITA-001] C01 Lista com filtro: o chip mostra só as receitas da refeição, com refeições, tempo, porções e macros por porção', async () => {
    await renderRecipes('/recipes');
    await screen.findByText('Frango ao curry com arroz');
    expect(cardTitles()).toEqual(['Feijoada', 'Frango ao curry com arroz', 'Omelete de legumes', 'Salada de grão-de-bico']);
    fireEvent.click(await screen.findByRole('radio', { name: 'Café da manhã' }));
    await waitFor(() => expect(cardTitles()).toEqual(['Omelete de legumes']));
    const card = screen.getByText('Omelete de legumes').closest('a')!;
    expect(words(card)).toContain('2 porções · 15 min · 410 kcal por porção');
    expect(words(card)).toContain('Para Café da manhã · P 27 g · C 6 g · G 31 g');
  });

  it('[RF-ALI-RECEITA-001] C02 Busca por nome: sem diferenciar acentos e maiúsculas', async () => {
    await renderRecipes('/recipes');
    await screen.findByText('Feijoada');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar receita' }), { target: { value: 'GRAO' } });
    await waitFor(() => expect(cardTitles()).toEqual(['Salada de grão-de-bico']));
  });

  it('[RF-ALI-RECEITA-001] C03 Catálogo vazio: "Nenhuma receita ainda" e o botão para criar (adultos)', async () => {
    await renderRecipes('/recipes', { persona: 'emptyFamily' });
    expect(await screen.findByText('Nenhuma receita ainda')).toBeTruthy();
    expect(await button('Criar receita')).toBeTruthy();
  });
});
