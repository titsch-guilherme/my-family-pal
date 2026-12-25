// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { click, renderMenu } from './harness.tsx';
import { box, checked, snackbar, toBuy } from './shopping-steps.ts';

describe('RF-ALI-COMPRAS-005 Marcar como comprado e desmarcar', () => {
  it('[RF-ALI-COMPRAS-005] C01 Marcar um item: sai de "a comprar" e a contagem passa a "5 comprados"', async () => {
    const h = await renderMenu('/menu/shopping');
    fireEvent.click(await box('Parmesão'));
    expect(await screen.findByText('5 comprados')).toBeTruthy();
    expect(await toBuy()).not.toContain('Parmesão');
    await waitFor(() => expect(h.state.shopping.checked[0]!.itemId).toBe('parmesao'));
  });

  it('[RF-ALI-COMPRAS-005] C02 Ver os comprados: do marcado por último ao mais antigo', async () => {
    await renderMenu('/menu/shopping');
    fireEvent.click(await screen.findByText('4 comprados'));
    expect(checked()).toEqual(['Ovos', 'Limão', 'Extrato de baunilha', 'Tortilha']);
  });

  it('[RF-ALI-COMPRAS-005] C03 Desmarcar: volta ao fim de "a comprar"', async () => {
    await renderMenu('/menu/shopping');
    fireEvent.click(await box('Limão'));
    await waitFor(async () => expect((await toBuy()).at(-1)).toBe('Limão'));
    expect(screen.getByText('3 comprados')).toBeTruthy();
  });

  it('[RF-ALI-COMPRAS-005] marcar o item que acabou de ser escrito usa o id que o serviço deu', async () => {
    const h = await renderMenu('/menu/shopping');
    await click('Adicionar item');
    const field = await screen.findByLabelText('Novo item');
    fireEvent.change(field, { target: { value: 'Leite' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    fireEvent.click(await box('Leite'));
    await waitFor(() => expect(h.state.shopping.checked[0]).toMatchObject({ kind: 'written', text: 'Leite' }));
  });

  it('[RF-ALI-COMPRAS-005] o item que outra pessoa já tirou: avisa e a lista volta a ser a do serviço', async () => {
    await renderMenu('/menu/shopping', { gateway: { setShoppingItemsChecked: () => Promise.reject(new MenuError('shopping-item-not-found')) } });
    fireEvent.click(await box('Parmesão'));
    expect(await snackbar('Este item já saiu da lista.')).toBeTruthy();
    expect(await screen.findByText('4 comprados')).toBeTruthy();
  });
});
