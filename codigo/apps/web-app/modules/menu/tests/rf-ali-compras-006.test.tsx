// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
});
