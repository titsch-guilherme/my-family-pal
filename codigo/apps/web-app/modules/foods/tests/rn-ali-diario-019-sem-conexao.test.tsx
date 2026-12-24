// @vitest-environment jsdom
// RN-ALI-DIARIO-019 (RF-ALI-DIARIO-003 and -008): offline the diary is read only, with the days already on this device;
// logging, changing or removing says so and nothing is queued. Prototype Diario, state `semConexao`.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, meal, renderFoods } from './harness.tsx';

const OFFLINE_BANNER = 'Sem conexão. Você vê o diário guardado neste aparelho; para registrar ou alterar, conecte-se.';
const OFFLINE_ACTION = 'Sem conexão. Tente quando estiver online';

const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
};

afterEach(() => {
  setOnline(true);
  cleanup();
});

describe('RN-ALI-DIARIO-019 Diário sem conexão', () => {
  it('[RF-ALI-DIARIO-003] sem conexão o diário fica só leitura: aviso, sem o botão Adicionar, registrar avisa e não sai da tela', async () => {
    const h = await renderFoods('/diary');
    await meal('Café da manhã');
    setOnline(false);
    expect(await screen.findByText(OFFLINE_BANNER)).toBeTruthy();
    // The day stays on screen (the data already on this device).
    expect(within(await meal('Café da manhã')).getByText('Pão italiano')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar' })).toBeNull();
    fireEvent.click(within(await meal('Lanche da noite')).getByRole('link', { name: 'Adicionar' }));
    expect(await screen.findByText(OFFLINE_ACTION)).toBeTruthy();
    expect(screen.getByText(OFFLINE_BANNER)).toBeTruthy();
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
    fireEvent.click(within(await meal('Almoço')).getByRole('button', { name: 'Copiar de outro dia' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-008] sem conexão alterar e remover avisam e não enviam; de volta à conexão, o diário volta a registrar', async () => {
    const h = await renderFoods('/diary');
    await meal('Café da manhã');
    setOnline(false);
    fireEvent.click(within(await meal('Café da manhã')).getByRole('button', { name: /^Requeijão/ }));
    await click('Remover');
    expect(await screen.findByText(OFFLINE_ACTION)).toBeTruthy();
    expect(h.calls.deleteDiaryEntry).not.toHaveBeenCalled();
    await click(/^Alterar quantidade, medida ou refeição/);
    expect(screen.queryByLabelText('Quantidade')).toBeNull();
    expect(h.calls.updateDiaryEntry).not.toHaveBeenCalled();
    setOnline(true);
    await waitFor(() => expect(screen.queryByText(OFFLINE_BANNER)).toBeNull());
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeTruthy();
  });
});
