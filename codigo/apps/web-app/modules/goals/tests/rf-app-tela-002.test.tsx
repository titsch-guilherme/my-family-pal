// @vitest-environment jsdom
// RF-APP-TELA-002 in the sheets that record and correct an entry: while the entry is being sent the sheet neither closes
// nor asks to discard (RN-APP-TELA-006), and what was discarded does not come back. The gesture itself is tested in @mfp/ui (keyboard-and-sheets.test.tsx).
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { HealthGateway } from '../src/domain/health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { type } from './steps.ts';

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
  it('[RF-APP-TELA-002] C05 Enviando: registrar uma medida', async () => {
    const wait = held();
    await renderGoals('/goals/g-weight', { gateway: (real): Partial<HealthGateway> => ({ recordProgress: (...args) => wait.after(() => real.recordProgress(...args)) }) });
    fireEvent.click(await screen.findByRole('button', { name: 'Registrar peso' }));
    const sheet = await screen.findByRole('dialog');
    screen.getByLabelText('Peso').focus();
    type('Peso', '80,5');
    fireEvent.click(within(sheet).getByRole('button', { name: /^Salvar/ }));
    await waitFor(() => expect(within(sheet).getByRole('button', { name: /^Salvar/ }).hasAttribute('disabled')).toBe(true));
    triesToClose(sheet);
    await wait.send();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('[RF-APP-TELA-002] C05 Enviando: corrigir um registro', async () => {
    const wait = held();
    await renderGoals('/goals/g-weight', { gateway: (real): Partial<HealthGateway> => ({ updateProgressEntry: (...args) => wait.after(() => real.updateProgressEntry(...args)) }) });
    fireEvent.click(await screen.findByRole('button', { name: /^81,4 kg/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Registro de 8 dez' });
    screen.getByLabelText('Peso').focus();
    type('Peso', '80,8');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));
    triesToClose(sheet);
    await wait.send();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  const openEntry = async () => {
    fireEvent.click(await screen.findByRole('button', { name: /^81,4 kg/ }));
    return within(await screen.findByRole('dialog', { name: 'Registro de 8 dez' }));
  };

  it('[RF-APP-TELA-002] C06 Alteração não salva: the entry opens again with what is saved after the change was discarded', async () => {
    await renderGoals('/goals/g-weight');
    const weight = (await openEntry()).getByRole<HTMLInputElement>('textbox', { name: /^Peso/ });
    const saved = weight.value;
    fireEvent.focus(weight);
    fireEvent.change(weight, { target: { value: '79' } });
    fireEvent.keyDown(document, { key: 'Escape' });
    const question = within(await screen.findByRole('alertdialog', { name: 'Descartar o que você mudou?' }));
    fireEvent.click(question.getByRole('button', { name: 'Descartar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect((await openEntry()).getByRole<HTMLInputElement>('textbox', { name: /^Peso/ }).value).toBe(saved);
  });
});
