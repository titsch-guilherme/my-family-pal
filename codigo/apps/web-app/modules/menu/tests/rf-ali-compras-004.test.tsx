// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { button, click, renderMenu } from './harness.tsx';
import { box, snackbar, toBuy } from './shopping-steps.ts';

const newItem = () => screen.findByLabelText('Novo item');
const write = (field: HTMLElement, value: string, key = 'Enter') => {
  fireEvent.change(field, { target: { value } });
  fireEvent.keyDown(field, { key });
};
const openText = async (name: string) => {
  await box(name);
  fireEvent.click(screen.getByText(name));
  return screen.findByLabelText('Item');
};

describe('RF-ALI-COMPRAS-004 Adicionar, editar e remover um item', () => {
  it('[RF-ALI-COMPRAS-004] C01 Adicionar vários itens seguidos: entram no fim e o campo continua aberto e vazio', async () => {
    const h = await renderMenu('/menu/shopping');
    await click('Adicionar item');
    write(await newItem(), 'Leite');
    expect(((await newItem()) as HTMLInputElement).value).toBe('');
    write(await newItem(), ' Pão ');
    fireEvent.change(await newItem(), { target: { value: 'Sal' } });
    fireEvent.blur(await newItem()); // leaving the field saves too
    expect((await toBuy()).slice(-3)).toEqual(['Leite', 'Pão', 'Sal']);
    await waitFor(() => expect(h.state.shopping.toBuy.slice(-3).map((i) => i.kind === 'written' && i.text)).toEqual(['Leite', 'Pão', 'Sal']));
    expect(screen.queryByLabelText('Novo item')).toBeNull();
  });

  it('[RF-ALI-COMPRAS-004] C02 Texto vazio: nada é adicionado e o campo fecha', async () => {
    const h = await renderMenu('/menu/shopping');
    await click('Adicionar item');
    write(await newItem(), '   ');
    expect(await button('Adicionar item')).toBeTruthy();
    expect(screen.queryByLabelText('Novo item')).toBeNull();
    expect(h.calls.addShoppingItems).not.toHaveBeenCalled();
  });

  it('[RF-ALI-COMPRAS-004] C03 Editar um item escrito: muda o texto no mesmo lugar', async () => {
    const h = await renderMenu('/menu/shopping');
    write(await openText('Parmesão'), 'Parmesão 200 g');
    expect((await toBuy())[0]).toBe('Parmesão 200 g');
    await waitFor(() => expect(h.calls.updateShoppingItem).toHaveBeenCalledWith('familia-exemplo', 'parmesao', { text: 'Parmesão 200 g' }));
  });

  it('[RF-ALI-COMPRAS-004] C04 Editar um item do cardápio: vira item escrito; sem mudar o texto, continua do cardápio', async () => {
    const h = await renderMenu('/menu/shopping');
    fireEvent.keyDown(await openText('Peito de frango'), { key: 'Enter' });
    expect((await toBuy())[5]).toBe('Peito de frango · 875 g');
    expect(h.calls.updateShoppingItem).not.toHaveBeenCalled();
    write(await openText('Peito de frango'), 'Sobrecoxa 1 kg');
    expect((await toBuy())[5]).toBe('Sobrecoxa 1 kg');
    write(await openText('Azeite'), 'Óleo', 'Escape');
    expect((await toBuy())[6]).toBe('Azeite · 25 g');
  });

  it('[RF-ALI-COMPRAS-004] C05 Remover e desfazer: "Desfazer" devolve ao mesmo lugar', async () => {
    const h = await renderMenu('/menu/shopping');
    await openText('Parmesão');
    await click('Remover');
    expect(await snackbar('Parmesão removido.')).toBeTruthy();
    expect(await toBuy()).not.toContain('Parmesão');
    await click('Desfazer');
    await waitFor(async () => expect((await toBuy())[0]).toBe('Parmesão'));
    expect(h.calls.restoreShoppingItems).toHaveBeenCalledWith('familia-exemplo', ['parmesao']);
    expect(h.calls.updateShoppingItem).not.toHaveBeenCalled();
  });

  it('[RF-ALI-COMPRAS-004] C06 Lista no limite: o item não entra e o app pede para marcar ou remover algum', async () => {
    const full = 'A lista chegou a 300 itens. Marque ou remova algum para adicionar outro.';
    const state = createFakeMenuState();
    state.shopping = { ...state.shopping, toBuy: Array.from({ length: 300 }, (_, i) => ({ itemId: `i-${i}`, kind: 'written', text: `Item ${i}` })) };
    const h = await renderMenu('/menu/shopping', { state });
    await click('Adicionar item');
    expect((await screen.findByRole('alert')).textContent).toContain(full);
    expect(screen.queryByLabelText('Novo item')).toBeNull();
    expect(h.calls.addShoppingItems).not.toHaveBeenCalled();
  });

  it('[RF-ALI-COMPRAS-004] C06 Lista no limite por outra pessoa: a recusa do serviço tira o item da tela e explica', async () => {
    await renderMenu('/menu/shopping', { gateway: { addShoppingItems: () => Promise.reject(new MenuError('shopping-list-full')) } });
    await click('Adicionar item');
    write(await newItem(), 'Leite');
    expect((await screen.findByRole('alert')).textContent).toContain('A lista chegou a 300 itens.');
    await waitFor(async () => expect(await toBuy()).not.toContain('Leite'));
  });
});
