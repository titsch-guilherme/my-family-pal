// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeCalendarState } from '../src/adapters/outbound/fake-calendar-gateway.ts';
import { block } from './harness-agendas.ts';
import { press, renderCalendar, setOnline, sheet, tick } from './harness.tsx';

const PATH = '/calendar/reminders';
const box = (name: RegExp) => screen.getByRole('checkbox', { name }) as HTMLInputElement;
const chores = /^Tarefas domésticas com hora/;
const events = /^Eventos/;
const hide = /^Esconder detalhes/;

describe('RF-TAR-LEMBRETE-005 Escolher quais lembretes receber', () => {
  it('[RF-TAR-LEMBRETE-005] C01 turns off the chores, and the events stay on', async () => {
    const { calls, state } = await renderCalendar(PATH);
    await block('O que lembrar');
    tick(chores);
    await waitFor(() => expect(box(chores).checked).toBe(false));
    await waitFor(() => expect(state.reminders).toEqual({ chores: false, events: true, hideDetails: false }));
    // Only what changed goes, and it is always of who is signed in.
    expect(calls.updateReminders.mock.calls.map(([input]) => input)).toEqual([{ familyId: 'familia-guilherme', chores: false }]);
    expect(box(events).checked).toBe(true);
  });

  it('[RF-TAR-LEMBRETE-005] C02 shows what was chosen on another device', async () => {
    const state = createFakeCalendarState();
    state.reminders = { chores: false, events: true, hideDetails: true };
    await renderCalendar(PATH, { state });
    await block('Privacidade');
    expect([chores, events, hide].map((name) => box(name).checked)).toEqual([false, true, true]);
    await screen.findByText(/^Estas escolhas valem em todos os seus aparelhos\./);
  });

  it('[RF-TAR-LEMBRETE-005] says that the browser has no notifications and offers nothing to turn on', async () => {
    await renderCalendar(PATH);
    await screen.findByText('No navegador não há notificações. Os lembretes chegam no celular e no tablet com o app.');
    expect(screen.queryByRole('button', { name: 'Ligar lembretes' })).toBeNull();
  });

  it('[RF-TAR-LEMBRETE-005] a choice that was not saved goes back, and the others stay', async () => {
    const state = createFakeCalendarState();
    let failing = true;
    await renderCalendar(PATH, {
      state,
      gateway: {
        updateReminders: async ({ familyId: _family, ...changes }) => {
          if (failing && 'events' in changes) throw new Error('500');
          state.reminders = { ...state.reminders, ...changes };
        },
      },
    });
    await block('O que lembrar');
    tick(events);
    tick(hide);
    await waitFor(() => expect(state.reminders.hideDetails).toBe(true));
    await waitFor(() => expect(box(events).checked).toBe(true));
    await screen.findByText('Não foi possível concluir. Verifique a conexão e tente de novo.');
    expect(box(hide).checked).toBe(true);
    failing = false;
    tick(events);
    await waitFor(() => expect(state.reminders.events).toBe(false));
  });

  it('[RF-TAR-LEMBRETE-005] quick taps on the same choice keep the last one', async () => {
    const { state } = await renderCalendar(PATH);
    await block('O que lembrar');
    for (const on of [false, true, false]) {
      tick(chores);
      await waitFor(() => expect(box(chores).checked).toBe(on));
    }
    await waitFor(() => expect(state.reminders.chores).toBe(false));
    await act(() => new Promise((done) => setTimeout(done, 30)));
    expect(box(chores).checked).toBe(false);
  });

  it('[RF-TAR-LEMBRETE-005] offline nothing changes and it says why', async () => {
    const { calls } = await renderCalendar(PATH);
    await block('O que lembrar');
    setOnline(false);
    tick(chores);
    await screen.findByText('Sem conexão. Tente quando estiver online');
    expect(calls.updateReminders).not.toHaveBeenCalled();
    expect(box(chores).checked).toBe(true);
  });

  it('[RF-TAR-LEMBRETE-005] a failed reading can be tried again', async () => {
    let failing = true;
    const state = createFakeCalendarState();
    await renderCalendar(PATH, { state, gateway: { getReminders: async () => (failing ? Promise.reject(new Error('500')) : state.reminders) } });
    await screen.findByRole('alert');
    failing = false;
    press('Tentar de novo');
    await block('O que lembrar');
  });

  it('[RF-TAR-LEMBRETE-005] opens from "Mais opções" and goes back to where it was opened', async () => {
    const calendar = await renderCalendar('/calendar?more=1');
    fireEvent.click(within(await sheet('Mais opções')).getByRole('link', { name: 'Lembretes' }));
    await block('O que lembrar');
    press('Voltar');
    await sheet('Mais opções');
    expect(calendar.location()).toBe('/calendar?more=1');
  });

  it('[RF-TAR-LEMBRETE-005] opened from the board, goes back to it', async () => {
    const { visited } = await renderCalendar(`${PATH}?from=tasks`);
    await block('O que lembrar');
    press('Voltar');
    expect(visited).toContain('/tasks');
  });
});
