// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CURRY, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RESTRICAO-005 Aviso de restrição nas receitas', () => {
  it('[RF-ALI-RESTRICAO-005] C02 A receita com alérgeno que o usuário evita mostra o aviso com o nome dele', async () => {
    await renderRecipes('/recipes');
    const card = (await screen.findByText('Frango ao curry com arroz')).closest('a')!;
    expect(words(card)).toContain('Contém leite · Guilherme');
    expect(words(screen.getByText('Omelete de legumes').closest('a')!)).toContain('Contém ovo');
  });

  it('[RF-ALI-RESTRICAO-005] C02 No detalhe, o aviso cita o ingrediente e a restrição', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    expect(await screen.findByText('Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme.')).toBeTruthy();
  });
});
