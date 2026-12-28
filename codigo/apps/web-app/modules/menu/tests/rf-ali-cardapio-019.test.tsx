// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, renderMenu, WEEK } from './harness.tsx';

const SATURDAY = '2026-12-12';
const openMore = async () => {
  await click('Mais ações');
  return within(await screen.findByRole('dialog', { name: 'Mais ações' }));
};

describe('RF-ALI-CARDAPIO-019 Limpar o planejamento de um dia', () => {
  it('[RF-ALI-CARDAPIO-019] C01 Limpar o dia: confirma, o dia fica sem refeições e o cardápio continua aprovado', async () => {
    const h = await renderMenu(`/menu?week=${WEEK}&day=${SATURDAY}`);
    const before = h.state.menus[WEEK]!;
    const item = (await openMore()).getByRole('button', { name: /Limpar sábado, 12/ });
    expect(item.textContent).toContain('Tira as 4 refeições do dia');
    fireEvent.click(item);
    const dialog = await screen.findByRole('alertdialog', { name: 'Limpar sábado, 12?' });
    expect(dialog.textContent).toContain('As 4 refeições desse dia saem do cardápio da família. O que já está no diário continua lá.');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Limpar o dia' }));
    expect(await screen.findByText('Sábado, 12 ficou sem refeições.')).toBeTruthy();
    expect(h.calls.clearDay).toHaveBeenCalledWith('familia-exemplo', before.menuId, SATURDAY);
    expect(h.state.menus[WEEK]!.meals).toEqual(before.meals.filter((m) => m.date !== SATURDAY));
    expect(await screen.findByText('7 a 13 de dezembro · aprovado')).toBeTruthy();
    expect(screen.getAllByText('Sem refeição')).toHaveLength(4);
  });

  it('[RF-ALI-CARDAPIO-019] C02 Cancelar: nada muda', async () => {
    const h = await renderMenu(`/menu?week=${WEEK}&day=${SATURDAY}`);
    fireEvent.click((await openMore()).getByRole('button', { name: /Limpar sábado, 12/ }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(h.calls.clearDay).not.toHaveBeenCalled();
    expect(screen.queryByText('Sem refeição')).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-019] C03 Escolher de novo depois de limpar: só a refeição escolhida volta', async () => {
    const h = await renderMenu(`/menu?week=${WEEK}&day=${SATURDAY}`);
    fireEvent.click((await openMore()).getByRole('button', { name: /Limpar sábado, 12/ }));
    await click('Limpar o dia');
    fireEvent.click(await screen.findByRole('link', { name: 'Escolher jantar' }));
    const sheet = await screen.findByRole('dialog', { name: 'Escolher a receita' });
    const [recipe] = h.state.recipes.filter((r) => r.meals.includes('dinner') && r.allergens.length === 0 && r.notForDiets.length === 0);
    fireEvent.click(await within(sheet).findByRole('button', { name: new RegExp(recipe!.name) }));
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${WEEK}&day=${SATURDAY}`));
    expect(h.state.menus[WEEK]!.meals.filter((m) => m.date === SATURDAY)).toMatchObject([{ meal: 'dinner', recipeName: recipe!.name }]);
    await waitFor(() => expect(screen.getAllByText('Sem refeição')).toHaveLength(3));
    expect(screen.queryByRole('link', { name: 'Escolher jantar' })).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-019] C06 Dia já vazio: a ação não aparece', async () => {
    await renderMenu(`/menu?week=${WEEK}&day=${SATURDAY}`);
    fireEvent.click((await openMore()).getByRole('button', { name: /Limpar sábado, 12/ }));
    await click('Limpar o dia');
    await screen.findByRole('link', { name: 'Escolher jantar' });
    const more = await openMore();
    expect(more.queryByRole('button', { name: /^Limpar/ })).toBeNull();
    expect(more.getByRole('button', { name: /Descartar o cardápio/ })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-019] C07 Sem permissão ou semana passada: a ação não é oferecida', async () => {
    await renderMenu(`/menu?week=${WEEK}&day=${SATURDAY}`, { persona: 'dependent' });
    await screen.findByText('7 a 13 de dezembro · aprovado');
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-019] C07 semana passada: só consulta', async () => {
    await renderMenu('/menu?week=2026-11-30&day=2026-12-05');
    await screen.findByText(/30 de novembro a 6 de dezembro/);
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
  });
});
