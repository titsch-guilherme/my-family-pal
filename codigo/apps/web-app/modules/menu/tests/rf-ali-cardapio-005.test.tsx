// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { portionField, typeIn } from './adjust-steps.ts';
import { click, NEXT_WEEK, renderMenu, WEEK } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';

describe('RF-ALI-CARDAPIO-005 Aprovar o cardápio', () => {
  it('[RF-ALI-CARDAPIO-005] C01 Aprovação: "Aprovar" e confirmar muda o estado para Aprovado', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft() });
    await click('Aprovar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Aprovar o cardápio de 14 a 20 dez?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Aprovar' }));
    await waitFor(() => expect(screen.getByText('14 a 20 de dezembro · aprovado')).toBeTruthy());
    expect(h.calls.approveMenu).toHaveBeenCalledWith('familia-exemplo', h.state.menus[NEXT_WEEK]!.menuId);
    expect(await screen.findByText('Cardápio de 14 a 20 dez aprovado.')).toBeTruthy();
    expect(screen.queryByText(/^Rascunho\./)).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-005] C02 Edição de cardápio aprovado: ajustar uma refeição mantém o cardápio Aprovado', async () => {
    const h = await renderMenu(`/menu/meal?week=${WEEK}&date=2026-12-13&meal=lunch`);
    typeIn(await portionField(), '2');
    await click('Salvar');
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${WEEK}&day=2026-12-13`));
    expect(await screen.findByText('7 a 13 de dezembro · aprovado')).toBeTruthy();
    expect(h.state.menus[WEEK]!.status).toBe('approved');
  });
});
