// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { click, renderMenu, WEEK } from './harness.tsx';

describe('RF-ALI-CARDAPIO-012 Replicar (duplicar) um cardápio semanal anterior', () => {
  it('[RF-ALI-CARDAPIO-012] C01 Replicar a semana passada: a semana atual recebe as refeições copiadas, em Rascunho', async () => {
    const state = createFakeMenuState();
    const { [WEEK]: _current, ...others } = state.menus;
    state.menus = others;
    const h = await renderMenu('/menu', { state });
    await click('Repetir uma semana');
    const sheet = await screen.findByRole('dialog', { name: 'Repetir qual semana?' });
    const item = await within(sheet).findByRole('button', { name: /30 nov a 6 dez/ });
    expect(item.textContent).toContain('aprovado · 28 refeições');
    fireEvent.click(item);
    await waitFor(() => expect(screen.getByText('7 a 13 de dezembro · rascunho')).toBeTruthy());
    expect(h.calls.duplicateWeek).toHaveBeenCalledWith('familia-exemplo', '2026-11-30', WEEK, false);
    expect(h.state.menus[WEEK]!.meals).toHaveLength(28);
    expect(await screen.findByText('Semana repetida em 7 a 13 dez.')).toBeTruthy();
  });
});
