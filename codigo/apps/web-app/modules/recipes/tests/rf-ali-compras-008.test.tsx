// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CURRY, renderRecipes } from './harness.tsx';

const icon = () => screen.queryByRole('link', { name: 'Lista de compras' });

describe('RF-ALI-COMPRAS-008 Abrir a lista de qualquer seção da Alimentação', () => {
  it('[RF-ALI-COMPRAS-008] C01 Ícone nas quatro seções: Receitas mostra o ícone, que abre a lista', async () => {
    await renderRecipes('/recipes');
    await screen.findByRole('heading', { name: 'Receitas' });
    expect(icon()!.getAttribute('href')).toBe('/menu/shopping');
  });

  it('[RF-ALI-COMPRAS-008] C04 Tela interna não mostra o ícone: "Frango ao curry com arroz" só tem "Voltar" e as ações', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByRole('heading', { level: 1, name: 'Frango ao curry com arroz' });
    expect(screen.getByRole('link', { name: 'Voltar' })).toBeTruthy();
    expect(icon()).toBeNull();
  });
});
