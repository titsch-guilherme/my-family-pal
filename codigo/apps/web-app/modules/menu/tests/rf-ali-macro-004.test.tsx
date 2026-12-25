// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NEXT_WEEK, renderMenu } from './harness.tsx';
import type { FakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { stateWithDraft } from './menu-steps.ts';

const TITLE = 'A meta de Guilherme mudou';

/** The draft of next week after the targets of `members` changed. */
const changed = async (...members: string[]): Promise<FakeMenuState> => {
  const state = await stateWithDraft();
  state.menus = { ...state.menus, [NEXT_WEEK]: { ...state.menus[NEXT_WEEK]!, warnings: members.map((m) => `targets-changed:${m}`) } };
  return state;
};

describe('RF-ALI-MACRO-004 Alterar meta de macros', () => {
  it('[RF-ALI-MACRO-004] C02 Rascunho avisa que a meta mudou: "Gerar cardápio" abre a geração, com a substituição do rascunho', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await changed('guilherme') });
    const notice = (await screen.findByText(TITLE)).closest<HTMLElement>('.mfp-menu-warning')!;
    expect(within(notice).getByText('As porções deste rascunho usam a meta anterior. Gere o cardápio de novo para usar a nova.')).toBeTruthy();
    fireEvent.click(within(notice).getByRole('button', { name: 'Gerar cardápio' }));
    const sheet = await screen.findByRole('dialog');
    fireEvent.click(within(sheet).getByRole('button', { name: /^(Gerar|Substituir)/ }));
    await waitFor(() => expect(h.calls.generateMenu).toHaveBeenCalled());
    expect(h.calls.generateMenu.mock.calls[0]![2]).toMatchObject({ replaceExisting: true });
    await waitFor(() => expect(screen.queryByText(TITLE)).toBeNull());
  });

  it('[RF-ALI-MACRO-004] C02 o aviso sai quando a pessoa o fecha', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await changed('guilherme') });
    await screen.findByText(TITLE);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    await waitFor(() => expect(screen.queryByText(TITLE)).toBeNull());
    expect(h.calls.dismissWarnings.mock.calls[0]![2]).toEqual(['targets-changed:guilherme']);
  });

  it('[RN-ALI-MACRO-009] um aviso por membro', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await changed('guilherme', 'marina') });
    await screen.findByText(TITLE);
    fireEvent.click(screen.getByRole('button', { name: 'Mais 1 aviso' }));
    expect(screen.getByText('A meta de Marina mudou')).toBeTruthy();
  });

  it('[RN-ALI-MACRO-009] o dependente com conta só vê o aviso da própria meta, sem gerar', async () => {
    const state: FakeMenuState = { ...(await changed('guilherme', 'lia')), persona: 'dependent' };
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    expect(await screen.findByText('A meta de Lia mudou')).toBeTruthy();
    expect(screen.queryByText(TITLE)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Gerar cardápio' })).toBeNull();
  });
});
