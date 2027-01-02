// @vitest-environment jsdom
// One drawing of "no connection and nothing stored" serves every health screen (SAU-P-63): the title stays in place.
import { onlineManager } from '@tanstack/react-query';
import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderGoals } from './harness.tsx';

const OFFLINE = 'Sem conexão. Tente quando estiver online';
const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  // The reads wait too: nothing of the family arrives.
  act(() => onlineManager.setOnline(online));
  act(() => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

afterEach(() => {
  setOnline(true);
  cleanup();
});

describe('RF-SAU-TREINO-001 Abrir sem conexão e sem nada guardado', () => {
  it.each([
    ['/goals', 'Objetivos', false],
    ['/goals/new', 'Novo objetivo', true],
    ['/goals/g-weight/edit', 'Editar objetivo', true],
    ['/measurements', 'Medidas', false],
  ])('[RF-SAU-TREINO-001] C04 %s keeps its title, and the way back where it has one', async (path, title, back) => {
    setOnline(false);
    await renderGoals(path);
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe(title);
    expect(screen.queryByRole('link', { name: 'Voltar' }) !== null).toBe(back);
    expect(screen.getByText(OFFLINE)).toBeTruthy();
    setOnline(true);
    await waitFor(() => expect(screen.queryByText(OFFLINE)).toBeNull());
  });
});
