// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { click, renderMenu, WEEK } from './harness.tsx';

const askToDiscard = async () => {
  await click('Mais ações');
  const sheet = await screen.findByRole('dialog', { name: 'Mais ações' });
  const item = within(sheet).getByRole('button', { name: /Descartar o cardápio/ });
  expect(item.textContent).toContain('Apaga a semana de 7 a 13 dez');
  fireEvent.click(item);
  return within(await screen.findByRole('alertdialog', { name: 'Descartar o cardápio de 7 a 13 dez?' }));
};

describe('RF-ALI-CARDAPIO-020 Descartar o cardápio da semana', () => {
  it('[RF-ALI-CARDAPIO-020] C01 Descartar: a semana volta a ficar sem cardápio, e as outras não mudam', async () => {
    const h = await renderMenu(`/menu?week=${WEEK}`);
    const { [WEEK]: menu, ...others } = h.state.menus;
    const dialog = await askToDiscard();
    expect(dialog.getByText('Ele sai para toda a família e não dá para desfazer. O diário e o que já foi comprado continuam.')).toBeTruthy();
    fireEvent.click(dialog.getByRole('button', { name: 'Descartar' }));
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(await screen.findByText('Cardápio de 7 a 13 dez descartado.')).toBeTruthy();
    expect(h.calls.discardMenu).toHaveBeenCalledWith('familia-exemplo', menu!.menuId);
    expect(h.state.menus).toEqual(others);
    for (const name of ['Gerar cardápio', 'Repetir uma semana']) expect(screen.getByRole('button', { name })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-020] C02 Cancelar: o cardápio continua como estava', async () => {
    const h = await renderMenu(`/menu?week=${WEEK}`);
    fireEvent.click((await askToDiscard()).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(h.calls.discardMenu).not.toHaveBeenCalled();
    expect(screen.getByText('7 a 13 de dezembro · aprovado')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-020] C05 Criar outro depois de descartar: nasce em rascunho, sem pedir para substituir', async () => {
    const h = await renderMenu(`/menu?week=${WEEK}`);
    fireEvent.click((await askToDiscard()).getByRole('button', { name: 'Descartar' }));
    await screen.findByText('Ainda não há cardápio para esta semana');
    await click('Gerar cardápio');
    const sheet = within(await screen.findByRole('dialog'));
    expect(sheet.queryByText(/Substituir/)).toBeNull();
    fireEvent.click(sheet.getByRole('button', { name: 'Gerar' }));
    expect(await screen.findByText('7 a 13 de dezembro · rascunho')).toBeTruthy();
    expect(h.calls.generateMenu).toHaveBeenCalledWith('familia-exemplo', WEEK, { replaceExisting: false, includeLateSnack: false });
  });

  it('[RF-ALI-CARDAPIO-020] C06 Falha ao descartar: a mensagem aparece e o cardápio continua na tela', async () => {
    await renderMenu(`/menu?week=${WEEK}`, { gateway: { discardMenu: () => Promise.reject(new MenuError('network')) } });
    fireEvent.click((await askToDiscard()).getByRole('button', { name: 'Descartar' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('7 a 13 de dezembro · aprovado')).toBeTruthy();
    expect(screen.queryByText(/descartado\.$/)).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-020] C07 Sem permissão: o dependente não vê "Mais ações"', async () => {
    await renderMenu(`/menu?week=${WEEK}`, { persona: 'dependent' });
    await screen.findByText('7 a 13 de dezembro · aprovado');
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-020] C07 Semana passada: só consulta', async () => {
    await renderMenu('/menu?week=2026-11-30');
    await screen.findByText(/30 de novembro a 6 de dezembro/);
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
  });
});
