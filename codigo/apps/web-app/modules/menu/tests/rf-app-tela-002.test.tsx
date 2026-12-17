// @vitest-environment jsdom
// RF-APP-TELA-002 in the menu sheets: a choice that was not applied asks before closing, and discarding forgets it.
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { click, renderMenu } from './harness.tsx';

const TITLE = 'Gerar cardápio · 7 a 13 dez';

async function openGenerate() {
  await click('Mais ações');
  fireEvent.click(within(await screen.findByRole('dialog', { name: 'Mais ações' })).getByRole('button', { name: 'Gerar cardápio' }));
  return within(await screen.findByRole('dialog', { name: TITLE }));
}

it('[RF-APP-TELA-002] C08 Só uma escolha mudou: the generate sheet asks, and the discarded choice does not come back', async () => {
  const h = await renderMenu('/menu');
  const replace = (await openGenerate()).getByRole('checkbox', { name: /Substituir o cardápio aprovado/ });
  fireEvent.pointerDown(replace);
  fireEvent.click(replace);
  fireEvent.keyDown(document, { key: 'Escape' });
  const question = within(await screen.findByRole('alertdialog', { name: 'Descartar o que você mudou?' }));
  fireEvent.click(question.getByRole('button', { name: 'Descartar' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(h.calls.generateMenu).not.toHaveBeenCalled();
  expect((await openGenerate()).getByRole<HTMLInputElement>('checkbox', { name: /Substituir o cardápio aprovado/ }).checked).toBe(true);
});
