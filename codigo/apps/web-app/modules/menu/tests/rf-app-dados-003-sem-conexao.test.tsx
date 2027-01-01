// @vitest-environment jsdom
// Without connection and with nothing stored, the screen stayed on the skeleton without saying why (DIV-2804).
import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NEXT_WEEK, WEEK, button, click, renderMenu } from './harness.tsx';

const link = (name: string) => screen.findByRole('link', { name });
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
    ['the week', `/menu?week=${WEEK}`, () => link('Lista de compras')],
    ['today', '/menu/today', () => screen.findByText(/Hoje/i, { selector: '.mfp-pane *' })],
    ['a meal', `/menu/meal?week=${WEEK}&date=${WEEK}&meal=dinner`, () => button('Repetir em outros dias')],
    ['the plan of a week', `/menu/plan?week=${NEXT_WEEK}`, () => button('Começar')],
  ])('[RF-APP-DADOS-003] C01 and C02 %s opened without connection and with nothing stored says so, and opens when it returns', async (_name, path, loaded) => {
    setOnline(false);
    await renderMenu(path);
    await screen.findAllByText(OFFLINE);
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    setOnline(true);
    await loaded();
    expect(screen.queryByText(OFFLINE)).toBeNull();
  });

  it('[RF-APP-DADOS-003] C01 and C02 the connection goes with the menu open: another week says so, and opens when it returns', async () => {
    await renderMenu(`/menu?week=${WEEK}`);
    await link('Lista de compras');
    setOnline(false);
    await click('Próxima semana');
    await screen.findByText(OFFLINE);
    setOnline(true);
    await link('Lista de compras');
    expect(screen.queryByText(OFFLINE)).toBeNull();
  });
});
