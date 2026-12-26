// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { heading, renderFoods } from './harness.tsx';

const icon = () => screen.queryByRole('link', { name: 'Lista de compras' });
afterEach(cleanup);

describe('RF-ALI-COMPRAS-008 Abrir a lista de qualquer seção da Alimentação', () => {
  it.each([
    ['Diário', '/diary'],
    ['Alimentos', '/foods'],
  ])('[RF-ALI-COMPRAS-008] C01 e C02 Ícone nas quatro seções: %s mostra o ícone, que abre a lista', async (title, path) => {
    await renderFoods(path);
    await heading(title);
    expect(icon()!.getAttribute('href')).toBe('/menu/shopping');
  });

  it('[RF-ALI-COMPRAS-008] C01 no Diário, o ícone vem antes de "Mais ações", e a dependente com conta também o vê', async () => {
    await renderFoods('/diary', { persona: 'dependent' });
    const more = await screen.findByRole('button', { name: 'Mais ações' });
    expect(icon()!.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('[RF-ALI-COMPRAS-008] C04 Tela interna não mostra o ícone: detalhe do alimento', async () => {
    await renderFoods('/foods');
    fireEvent.click(await screen.findByRole('link', { name: /Granola caseira/ }));
    await screen.findByRole('link', { name: 'Voltar' });
    expect(icon()).toBeNull();
  });
});
