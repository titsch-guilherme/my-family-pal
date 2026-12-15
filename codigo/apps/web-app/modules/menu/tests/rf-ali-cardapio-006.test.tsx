// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, renderMenu, WEEK } from './harness.tsx';

async function openGenerate() {
  await click('Mais ações');
  fireEvent.click(within(await screen.findByRole('dialog', { name: 'Mais ações' })).getByRole('button', { name: 'Gerar cardápio' }));
  return screen.findByRole('dialog', { name: 'Gerar cardápio · 7 a 13 dez' });
}

describe('RF-ALI-CARDAPIO-006 Gerar de novo, substituindo o cardápio existente', () => {
  it('[RF-ALI-CARDAPIO-006] C01 Substituição com confirmação: avisa a substituição, só gera depois de confirmar e nasce em Rascunho', async () => {
    const h = await renderMenu('/menu');
    const sheet = await openGenerate();
    const generate = within(sheet).getByRole('button', { name: 'Gerar' }) as HTMLButtonElement;
    expect(within(sheet).getByText('O cardápio de agora é descartado e o novo nasce em rascunho.')).toBeTruthy();
    // The approved prototype (r11, DEC-337) opens with "Substituir" checked: the warning plus Gerar is the simple confirmation.
    expect((within(sheet).getByRole('checkbox', { name: /Substituir o cardápio aprovado/ }) as HTMLInputElement).checked).toBe(true);
    expect(h.calls.generateMenu).not.toHaveBeenCalled();
    fireEvent.click(generate);
    await waitFor(() => expect(screen.getByText('7 a 13 de dezembro · rascunho')).toBeTruthy());
    expect(h.calls.generateMenu).toHaveBeenCalledWith('familia-exemplo', WEEK, { replaceExisting: true, includeLateSnack: false });
  });

  it('[RF-ALI-CARDAPIO-006] C02 Cancelar: o cardápio atual permanece', async () => {
    const h = await renderMenu('/menu');
    const sheet = await openGenerate();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(h.calls.generateMenu).not.toHaveBeenCalled();
    expect(screen.getByText('7 a 13 de dezembro · aprovado')).toBeTruthy();
  });
});
