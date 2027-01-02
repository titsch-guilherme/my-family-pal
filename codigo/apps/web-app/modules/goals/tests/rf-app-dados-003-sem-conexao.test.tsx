// @vitest-environment jsdom
// Without connection and with nothing stored, the screen stayed on the skeleton without saying why (DIV-2804).
import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderGoals } from './harness.tsx';

const OFFLINE = 'Sem conexão. Tente quando estiver online';
const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  act(() => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

afterEach(() => {
  setOnline(true);
  cleanup();
});

describe('RF-APP-DADOS-003 A conexão volta e a tela se atualiza', () => {
  it.each([
    ['the goals', '/goals', 'Objetivos', () => screen.findByText('Chegar a 78 kg')],
    ['a goal', '/goals/g-weight', 'Objetivos', () => screen.findByRole('button', { name: /^81,4 kg/ })],
    ['the form of a goal', '/goals/g-weight/edit', 'Editar objetivo', () => screen.findByLabelText('Nome do objetivo')],
    ['the measurements', '/measurements', 'Medidas', () => screen.findByText('14,9% estimado')],
  ])('[RF-APP-DADOS-003] C01 and C02 %s opened without connection and with nothing stored says so, and opens when it returns', async (_name, path, title, loaded) => {
    setOnline(false);
    await renderGoals(path);
    await screen.findAllByText(OFFLINE);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title);
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    setOnline(true);
    await loaded();
    expect(screen.queryByText(OFFLINE)).toBeNull();
  });
});
