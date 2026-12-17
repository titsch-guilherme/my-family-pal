// @vitest-environment jsdom
// RF-APP-TELA-002 in the diary sheets that send what was typed: while it is being sent the sheet neither closes nor asks
// to discard (RN-APP-TELA-006). The gesture itself is tested in @mfp/ui (keyboard-and-sheets.test.tsx).
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

/** Keeps the command waiting until `send` is called. */
const held = () => {
  let send = () => undefined as void;
  const gate = new Promise<void>((resolve) => (send = resolve));
  return { send: () => act(async () => send()), after: <T,>(run: () => Promise<T>) => gate.then(run) };
};

const triesToClose = (sheet: HTMLElement) => {
  fireEvent.click(document.querySelector('.mfp-scrim')!);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect(sheet.isConnected).toBe(true);
  expect(within(sheet).getByRole('button', { name: 'Fechar' }).hasAttribute('disabled')).toBe(true);
};

describe('RF-APP-TELA-002 Folha que fecha ao arrastar e acompanha o teclado', () => {
  it('[RF-APP-TELA-002] C05 Enviando: calorias rápidas', async () => {
    const wait = held();
    const state = createFakeFoodsState();
    const real = createFakeFoodsGateway(state);
    const h = await renderFoods('/diary/add?meal=afternoon_snack', { state, gateway: { logFood: (...args) => wait.after(() => real.logFood(...args)) } });
    await click('Calorias rápidas');
    const sheet = await screen.findByRole('dialog', { name: 'Calorias rápidas' });
    const kcal = within(sheet).getByRole('textbox', { name: /^Calorias/ });
    kcal.focus();
    fireEvent.change(kcal, { target: { value: '250' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    triesToClose(sheet);
    await wait.send();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('[RF-APP-TELA-002] C05 Enviando: editar um registro do diário', async () => {
    const wait = held();
    const state = createFakeFoodsState();
    const real = createFakeFoodsGateway(state);
    const h = await renderFoods('/diary', { state, gateway: { updateDiaryEntry: (...args) => wait.after(() => real.updateDiaryEntry(...args)) } });
    fireEvent.click(within(await meal('Café da manhã')).getByRole('button', { name: /^Pão italiano/ }));
    await click(/^Alterar quantidade, medida ou refeição/);
    const quantity = await screen.findByLabelText('Quantidade');
    const sheet = quantity.closest<HTMLElement>('[role="dialog"]')!;
    quantity.focus();
    fireEvent.change(quantity, { target: { value: '1' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
    triesToClose(sheet);
    await wait.send();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
