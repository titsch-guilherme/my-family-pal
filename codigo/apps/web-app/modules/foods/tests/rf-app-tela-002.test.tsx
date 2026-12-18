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
  it('[RF-APP-TELA-002] C05 Enviando: copiar uma refeição de outro dia', async () => {
    // "Alterar registro" is a screen of its own (prototype Diario, state `editar`); the copy sheet is the diary sheet
    // that sends.
    const wait = held();
    const state = createFakeFoodsState();
    const real = createFakeFoodsGateway(state);
    const h = await renderFoods('/diary?date=2026-12-12', { state, gateway: { copyDiaryMeal: (...args) => wait.after(() => real.copyDiaryMeal(...args)) } });
    fireEvent.click(within(await meal('Lanche da tarde')).getByRole('button', { name: 'Copiar de outro dia' }));
    const option = await screen.findByRole('button', { name: /^Ontem · Lanche da tarde/ });
    const sheet = option.closest<HTMLElement>('[role="dialog"]')!;
    fireEvent.click(option);
    await waitFor(() => expect(h.calls.copyDiaryMeal).toHaveBeenCalled());
    triesToClose(sheet);
    await wait.send();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
