// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import type { MenuGateway } from '../src/domain/menu-gateway.ts';
import type { ShoppingList } from '../src/domain/shopping.ts';
import { button, click, renderMenu } from './harness.tsx';
import { box, toBuy, toBuyList } from './shopping-steps.ts';

const ROW = 52;
/** jsdom has no layout: each row of the list is 52 px high, one under the other. */
async function layout() {
  await box('Cebola');
  const rows = [...(await toBuyList()).children];
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return { top: rows.indexOf(this) * ROW, height: ROW } as DOMRect;
  });
}
const drag = async (name: string, by: number) => {
  const grip = await button(`Mover ${name}`);
  fireEvent.pointerDown(grip, { clientY: 500, button: 0 });
  fireEvent.pointerMove(grip, { clientY: 500 + by });
  fireEvent.pointerUp(grip, { clientY: 500 + by });
  fireEvent.click(grip);
};

describe('RF-ALI-COMPRAS-006 Mudar a ordem dos itens', () => {
  afterEach(() => vi.restoreAllMocks());

  it('[RF-ALI-COMPRAS-006] C01 Arrastar um item: "Cebola" vai da terceira linha ao topo, sem abrir "Mover"', async () => {
    const h = await renderMenu('/menu/shopping');
    await layout();
    await drag('Cebola', -2 * ROW);
    expect((await toBuy()).slice(0, 3)).toEqual(['Cebola · 2 grandes', 'Parmesão', 'Papel-toalha']);
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(h.calls.updateShoppingItem).toHaveBeenCalledWith('familia-exemplo', 'cebola', { beforeItemId: 'parmesao' }));
  });

  it('[RF-ALI-COMPRAS-006] C01 Arrastar para baixo, e até o fim da lista', async () => {
    await renderMenu('/menu/shopping');
    await layout();
    await drag('Parmesão', ROW);
    expect((await toBuy()).slice(0, 2)).toEqual(['Papel-toalha', 'Parmesão']);
    await layout();
    await drag('Parmesão', 50 * ROW);
    expect((await toBuy()).at(-1)).toBe('Parmesão');
  });

  it('[RF-ALI-COMPRAS-006] C01 Arrastar até perto da borda rola a página, e o item segue até onde ela chegou', async () => {
    await renderMenu('/menu/shopping');
    await layout();
    const page = document.scrollingElement ?? document.documentElement;
    // Two rows of the list are out of sight, below: the page rolls that much and stops.
    let top = 0;
    Object.defineProperty(page, 'scrollTop', { configurable: true, get: () => top, set: (value: number) => void (top = Math.min(2 * ROW, value)) });
    const grip = await button('Mover Parmesão');
    fireEvent.pointerDown(grip, { clientY: 700, button: 0 });
    fireEvent.pointerMove(grip, { clientY: window.innerHeight - 10 });
    await waitFor(() => expect(top).toBe(2 * ROW));
    fireEvent.pointerUp(grip, { clientY: window.innerHeight - 10 });
    // 58 px of the pointer and 104 px of the page: three rows down.
    expect((await toBuy()).indexOf('Parmesão')).toBe(3);
    Reflect.deleteProperty(page, 'scrollTop');
  });

  it('[RF-ALI-COMPRAS-006] C02 Mover sem arrastar: "Mover para cima" leva "Cebola" ao segundo lugar', async () => {
    const h = await renderMenu('/menu/shopping');
    await click('Mover Cebola');
    expect(await screen.findByRole('dialog', { name: 'Mover Cebola' })).toBeTruthy();
    await click('Mover para cima');
    expect((await toBuy()).slice(0, 3)).toEqual(['Parmesão', 'Cebola · 2 grandes', 'Papel-toalha']);
    await click('Mover Cebola');
    await click('Mover para baixo');
    expect((await toBuy()).slice(0, 3)).toEqual(['Parmesão', 'Papel-toalha', 'Cebola · 2 grandes']);
    await waitFor(() => expect(h.state.shopping.toBuy[2]!.itemId).toBe('cebola'));
  });

  it('[RF-ALI-COMPRAS-006] C02 "Mover" aberto antes de o serviço responder ao item novo ainda acha a linha', async () => {
    const state = createFakeMenuState();
    const answer = Promise.withResolvers<void>();
    const addShoppingItems: MenuGateway['addShoppingItems'] = async (...args) => {
      await answer.promise;
      return createFakeMenuGateway(state).addShoppingItems(...args);
    };
    const h = await renderMenu('/menu/shopping', { state, gateway: { addShoppingItems } });
    await click('Adicionar item');
    const field = await screen.findByLabelText('Novo item');
    fireEvent.change(field, { target: { value: 'Leite' } });
    fireEvent.blur(field);
    fireEvent.click(await button('Mover Leite'));
    expect(await screen.findByRole('dialog', { name: 'Mover Leite' })).toBeTruthy();
    // The list is read again after the answer, now with the id of the service.
    answer.resolve();
    await waitFor(() => expect(h.client.getQueryData<ShoppingList>(['shopping', 'familia-exemplo'])!.toBuy.at(-1)!.itemId).toMatch(/^item-/));
    await click('Mover para cima');
    await waitFor(() => expect(h.state.shopping.toBuy.slice(-2).map((i) => i.kind === 'written' && i.text)).toEqual(['Leite', false]));
  });
});
