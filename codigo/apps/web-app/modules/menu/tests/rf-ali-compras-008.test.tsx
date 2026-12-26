// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderMenu } from './harness.tsx';
import { toBuy } from './shopping-steps.ts';

const link = (name: string) => screen.findByRole('link', { name });

describe('RF-ALI-COMPRAS-008 Abrir a lista de qualquer seção da Alimentação', () => {
  it('[RF-ALI-COMPRAS-008] C02 e C03 a lista aberta do Diário mostra "Parmesão", e "Voltar" leva ao mesmo diário', async () => {
    const h = await renderMenu('/menu/shopping', { routeState: { shoppingFrom: '/diary?date=2026-12-10' } });
    expect(await toBuy()).toContain('Parmesão');
    fireEvent.click(await link('Voltar'));
    expect(h.location()).toBe('/diary?date=2026-12-10');
  });

  it('[RF-ALI-COMPRAS-008] C01 e C03 pelo Cardápio, "Voltar" leva ao Cardápio', async () => {
    const h = await renderMenu('/menu');
    fireEvent.click(await link('Lista de compras'));
    expect(h.location()).toBe('/menu/shopping');
    fireEvent.click(await link('Voltar'));
    expect(h.location()).toBe('/menu');
  });
});
