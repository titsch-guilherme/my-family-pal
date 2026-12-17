// @vitest-environment jsdom
// RF-APP-NAV-003 (RN-APP-NAV-004): what was typed in "Adicionar membro" is still there after visiting another
// destination. The shell takes Family back to the same address (navegacao-principal.test.tsx); here the screen is drawn
// again in the same tab.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderFamily, type Harness } from './harness.tsx';

const WIDTH = window.innerWidth;
afterEach(() => {
  cleanup();
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: WIDTH });
});

const name = () => screen.findByLabelText<HTMLInputElement>('Nome');
const dependent = () => screen.getByRole<HTMLInputElement>('checkbox', { name: /É dependente/ });

const start = async () => {
  const tab = await renderFamily('/family/add');
  fireEvent.change(await name(), { target: { value: 'Theo' } });
  fireEvent.click(dependent());
  return tab;
};
/** Goes to another destination (the whole module leaves the screen) and comes back to `path`. */
const comeBack = async (tab: Harness, path: string) => {
  cleanup();
  await renderFamily(path, { runtime: tab.runtime, state: tab.state });
};

describe('RF-APP-NAV-003 Trocar de destino sem perder o lugar: "Adicionar membro"', () => {
  it('[RF-APP-NAV-003] RN-APP-NAV-004 o nome e a opção continuam ao voltar a Família, e nada é gravado no navegador', async () => {
    const tab = await start();
    expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toContain('Theo');
    await comeBack(tab, '/family/add');
    expect((await name()).value).toBe('Theo');
    expect(dependent().checked).toBe(true);
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 voltar à lista de Família encerra o rascunho', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    await start();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar para Família' }));
    fireEvent.click(await screen.findByRole('link', { name: /Adicionar/ }));
    expect((await name()).value).toBe('');
    expect(dependent().checked).toBe(false);
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 depois de adicionar, a tela abre vazia', async () => {
    const tab = await renderFamily('/family/add');
    fireEvent.change(await name(), { target: { value: 'Ana' } });
    fireEvent.click(await button('Compartilhar convite'));
    await waitFor(() => expect(tab.state.families.get('f-1')!.members.some((m) => m.displayName === 'Ana')).toBe(true));
    await screen.findByRole('dialog');
    await comeBack(tab, '/family/add');
    expect((await name()).value).toBe('');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 outro membro que entra na mesma aba não vê o que foi digitado', async () => {
    const tab = await start();
    cleanup();
    tab.queryClient.clear();
    await renderFamily('/family/add', { runtime: tab.runtime, state: tab.state, as: 'u-marina' });
    expect((await name()).value).toBe('');
  });
});
