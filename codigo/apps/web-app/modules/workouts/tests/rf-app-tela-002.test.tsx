// @vitest-environment jsdom
// RF-APP-TELA-002 in the sets sheet: a set added or removed is a change too, even without a field left to compare.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

const openSets = async () => {
  fireEvent.click(await button('Ações de Leg press 45°'));
  fireEvent.click(await button(/Editar séries e descanso/));
  return within(await screen.findByRole('dialog', { name: 'Leg press 45° · séries' }));
};
const escape = () => fireEvent.keyDown(document, { key: 'Escape' });
const question = () => screen.queryByRole('alertdialog', { name: 'Descartar o que você mudou?' });

it('[RF-APP-TELA-002] C08 Só uma escolha mudou: removing a set asks, discarding brings it back, and with nothing changed it closes at once', async () => {
  await renderWorkouts('/workouts?workout=w-legs-1');
  let sheet = await openSets();
  fireEvent.click(sheet.getByRole('button', { name: /^Remover.* 3$/ }));
  expect(sheet.queryByRole('textbox', { name: 'Carga da série 3' })).toBeNull();
  escape();
  fireEvent.click(within(question()!).getByRole('button', { name: 'Descartar' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  sheet = await openSets();
  expect(sheet.getByRole('textbox', { name: 'Carga da série 3' })).toBeTruthy();
  const load = sheet.getByRole<HTMLInputElement>('textbox', { name: 'Carga da série 1' });
  const saved = load.value;
  fireEvent.change(load, { target: { value: '99' } });
  fireEvent.change(load, { target: { value: saved } });
  escape();
  expect(question()).toBeNull();
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});
