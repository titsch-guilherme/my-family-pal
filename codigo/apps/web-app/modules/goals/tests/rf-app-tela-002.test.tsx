// @vitest-environment jsdom
// RF-APP-TELA-002 in the progress sheets: what was changed and discarded does not come back.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { renderGoals } from './harness.tsx';

afterEach(cleanup);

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
