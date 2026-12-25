// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FAKE_SHOPPING } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { button, renderMenu } from './harness.tsx';
import { box, toBuy } from './shopping-steps.ts';

/** The browser losing or getting back the connection. */
const setOnline = (online: boolean) => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  act(() => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

describe('RF-ALI-COMPRAS-001 Ver a lista de compras da família', () => {
  afterEach(() => {
    setOnline(true);
    vi.restoreAllMocks();
  });

  it('[RF-ALI-COMPRAS-001] C01 Abrir a lista pelo Cardápio: o ícone do topo abre o que falta e "4 comprados" recolhido', async () => {
    const h = await renderMenu('/menu');
    fireEvent.click(await screen.findByRole('link', { name: 'Lista de compras' }));
    expect(h.location()).toBe('/menu/shopping');
    expect(await toBuy()).toEqual(expect.arrayContaining(['Parmesão', 'Peito de frango · 875 g']));
    expect(((await box('Parmesão')) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByText('4 comprados').closest('details')!.open).toBe(false);
  });

  it('[RF-ALI-COMPRAS-001] C03 Lista vazia: explica de onde vêm os itens e oferece "Adicionar item" e "Ver cardápio"', async () => {
    await renderMenu('/menu/shopping', { persona: 'emptyFamily' });
    expect(await screen.findByRole('heading', { name: 'Nada para comprar' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver cardápio' }).getAttribute('href')).toBe('/menu');
    fireEvent.click(await button('Adicionar item'));
    expect(await screen.findByLabelText('Novo item')).toBe(document.activeElement);
  });

  it('[RF-ALI-COMPRAS-001] C04 Dependente com conta usa a lista: vê o ícone no Cardápio e adiciona "Maçã"', async () => {
    const h = await renderMenu('/menu', { persona: 'dependent' });
    fireEvent.click(await screen.findByRole('link', { name: 'Lista de compras' }));
    fireEvent.click(await button('Adicionar item'));
    const field = await screen.findByLabelText('Novo item');
    fireEvent.change(field, { target: { value: 'Maçã' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() => expect(h.state.shopping.toBuy.at(-1)).toMatchObject({ kind: 'written', text: 'Maçã' }));
  });

  it('[RF-ALI-COMPRAS-001] C05 Sem conexão: a lista guardada continua com o aviso da hora, e nada pode ser mudado', async () => {
    const h = await renderMenu('/menu/shopping');
    await box('Parmesão');
    setOnline(false);
    expect(await screen.findByText(/^Sem conexão, mostrando dados de \d{2}:\d{2}\. Conecte-se para mudar a lista\.$/)).toBeTruthy();
    expect(await toBuy()).toHaveLength(FAKE_SHOPPING.toBuy.length);
    for (const input of screen.getAllByRole('checkbox', { hidden: true })) expect((input as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByText('Parmesão').closest('button') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Adicionar item' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mover Parmesão' })).toBeNull();
    expect((screen.getByText('Limpar comprados') as HTMLButtonElement).disabled).toBe(true);
    expect(h.calls.setShoppingItemsChecked).not.toHaveBeenCalled();
  });

  it('[RF-ALI-COMPRAS-001] primeiro uso: a lista que ainda não existe é preparada antes de aparecer', async () => {
    const first = vi.fn().mockResolvedValueOnce({ ready: false, toBuy: [], checked: [] }).mockResolvedValue(FAKE_SHOPPING);
    const h = await renderMenu('/menu/shopping', { gateway: { getShoppingList: first } });
    expect(await toBuy()).toHaveLength(9);
    expect(h.calls.prepareShoppingList).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-COMPRAS-001] a leitura que falha oferece "Tentar de novo"', async () => {
    const read = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(FAKE_SHOPPING);
    await renderMenu('/menu/shopping', { gateway: { getShoppingList: read } });
    fireEvent.click(await button('Tentar de novo'));
    expect(await box('Parmesão')).toBeTruthy();
  });
});
