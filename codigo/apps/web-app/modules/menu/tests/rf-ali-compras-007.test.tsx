// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, renderMenu } from './harness.tsx';
import { checked, snackbar } from './shopping-steps.ts';

describe('RF-ALI-COMPRAS-007 Limpar os comprados', () => {
  it('[RF-ALI-COMPRAS-007] C01 Limpar e desfazer: os 4 somem e "Desfazer" os devolve', async () => {
    const h = await renderMenu('/menu/shopping');
    fireEvent.click(await screen.findByText('4 comprados'));
    await click('Limpar comprados');
    expect(await snackbar('4 comprados apagados.')).toBeTruthy();
    expect(screen.queryByText('4 comprados')).toBeNull();
    await click('Desfazer');
    expect(await screen.findByText('4 comprados')).toBeTruthy();
    expect(checked()).toEqual(['Ovos', 'Limão', 'Extrato de baunilha', 'Tortilha']);
    expect(h.calls.restoreShoppingItems).toHaveBeenCalledWith('familia-exemplo', ['ovos', 'limao', 'extrato-de-baunilha', 'tortilha']);
  });
});
