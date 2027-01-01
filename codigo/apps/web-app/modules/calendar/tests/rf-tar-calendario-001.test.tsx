// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { cell, createMemoryDevice, day, line, press, renderCalendar, setOnline, setViewport, titles } from './harness.tsx';
import { createFakeCalendarState } from '../src/adapters/outbound/fake-calendar-gateway.ts';
import { instantOf } from '../src/domain/dates.ts';
import { movingClock } from './clock.ts';

const zone = process.env.TZ;
afterEach(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

describe('RF-TAR-CALENDARIO-001 Ver o calendário da família', () => {
  it('[RF-TAR-CALENDARIO-001] C01 the month shows today, the events of each day and how many do not fit', async () => {
    await renderCalendar();
    const today = await cell(/^8 de dezembro, 4 eventos/);
    expect(today.getAttribute('aria-current')).toBe('date');
    expect(today.textContent).toContain('+2');
    expect(await cell(/^31 de dezembro, sem eventos/)).toBeTruthy();
    expect(await cell(/^5 de dezembro, 1 evento$/)).toBeTruthy();
    expect(titles(await day(/^Terça-feira, 8 de dezembro/))).toEqual(['Dentista do Theo', 'Consulta da Lia', 'Ocupado', 'Natação']);
    fireEvent.click(await cell(/^10 de dezembro/));
    expect(titles(await day(/^Quinta-feira, 10 de dezembro/))).toEqual(['Dia de uniforme livre', 'Ioga', 'Ocupado', 'Apresentação de Natal']);
  });

  it('[RF-TAR-CALENDARIO-001] a day of the next month opens that month, and "Hoje" comes back', async () => {
    const { location } = await renderCalendar();
    fireEvent.click(await cell(/^1 de janeiro$/));
    expect(await screen.findByText('Janeiro de 2027')).toBeTruthy();
    expect(location()).toBe('/calendar?date=2027-01-01');
    press('Hoje');
    expect(await screen.findByText('Dezembro de 2026')).toBeTruthy();
    expect(location()).toBe('/calendar');
  });

  it('[RF-TAR-CALENDARIO-001] C02 the week shows seven days, with the hours and who takes part', async () => {
    setViewport(390);
    await renderCalendar();
    fireEvent.click(await screen.findByRole('button', { name: 'Semana' }));
    expect(await screen.findByText('6 a 12 de dez.')).toBeTruthy();
    await waitFor(() => expect(screen.getAllByRole('region')).toHaveLength(7));
    const tuesday = await day(/^Terça-feira, 8 de dezembro/);
    expect(tuesday.querySelector('h2')!.textContent).toBe('Hoje, terça-feira 8 de dez.');
    const row = line(tuesday, 'Consulta da Lia');
    expect(row.textContent).toMatch(/14h.*15h/);
    expect(within(row).getByRole('img', { name: 'Lia e Marina' })).toBeTruthy();
    expect((await day(/^Domingo, 6 de dezembro/)).textContent).toContain('Sem eventos');
  });

  it('[RF-TAR-CALENDARIO-001] C03 the agenda lists only the days with something, from today on', async () => {
    await renderCalendar('/calendar?view=agenda');
    expect(await screen.findByText('A partir de hoje')).toBeTruthy();
    await day(/^Terça-feira, 8 de dezembro/);
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label')).slice(0, 4)).toEqual(['Terça-feira, 8 de dezembro', 'Quinta-feira, 10 de dezembro', 'Sábado, 12 de dezembro', 'Terça-feira, 15 de dezembro']);
  });

  it('[RF-TAR-CALENDARIO-001] C04 what is over fades by itself', async () => {
    const clock = movingClock('2026-12-08', '08:44');
    await renderCalendar('/calendar', { now: clock.now });
    const list = await day(/^Terça-feira, 8 de dezembro/);
    expect(line(list, 'Dentista do Theo').className).not.toContain('past');
    clock.to('2026-12-08', '08:46');
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => expect(line(list, 'Dentista do Theo').className).toContain('past'));
    expect(line(list, 'Consulta da Lia').className).not.toContain('past');
  });

  it('[RF-TAR-CALENDARIO-001] C05 an event of several days is in each one', async () => {
    await renderCalendar('/calendar?view=agenda');
    for (const name of [/^Sexta-feira, 18 de dezembro/, /^Sábado, 19 de dezembro/, /^Domingo, 20 de dezembro/]) expect(titles(await day(name))).toContain('Viagem à praia');
    expect(line(await day(/^Sábado, 19 de dezembro/), 'Viagem à praia').textContent).toContain('18 a 20 de dez.');
  });

  it('[RF-TAR-CALENDARIO-001] C06 the hour is the one of this device', async () => {
    process.env.TZ = 'America/Sao_Paulo';
    const state = createFakeCalendarState('empty');
    // 10:00 in New York.
    state.events = [{ ...createFakeCalendarState().events[3]!, title: 'Reunião', when: { allDay: false, start: '2026-12-08T15:00:00.000Z', end: '2026-12-08T16:00:00.000Z' } }];
    await renderCalendar('/calendar', { state, now: () => new Date(instantOf('2026-12-08', '09:40')) });
    expect(line(await day(/^Terça-feira, 8 de dezembro/), 'Reunião').textContent).toMatch(/12h.*13h/);
  });

  it('[RF-TAR-CALENDARIO-001] the device keeps the last view', async () => {
    const device = createMemoryDevice();
    await renderCalendar('/calendar', { device });
    fireEvent.click(await screen.findByRole('button', { name: 'Semana' }));
    cleanup();
    await renderCalendar('/calendar', { device });
    expect((await screen.findByRole('button', { name: 'Semana' })).getAttribute('aria-pressed')).toBe('true');
  });

  it('[RF-TAR-CALENDARIO-001] who has nothing yet sees where to start; an empty month is not that', async () => {
    await renderCalendar('/calendar', { which: 'empty' });
    expect(await screen.findByText('O calendário da família começa aqui')).toBeTruthy();
    press('Próximo');
    await waitFor(() => expect(screen.queryByText('O calendário da família começa aqui')).toBeNull());
    expect(await cell(/^1 de janeiro, sem eventos/)).toBeTruthy();
  });

  it('[RF-TAR-CALENDARIO-001] a load that fails can be tried again, and without connection the last one stays', async () => {
    let fail = true;
    const state = createFakeCalendarState();
    const { calls } = await renderCalendar('/calendar', {
      state,
      gateway: {
        getContext: async () => {
          if (fail) throw new Error('down');
          return state.context;
        },
      },
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(calls.getContext!.mock.calls.length).toBeGreaterThan(1));
    fail = false;
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    await cell(/^8 de dezembro, 4 eventos/);
    setOnline(false);
    expect(await screen.findByText(/^Você está sem conexão\. Este é o calendário das/)).toBeTruthy();
    expect(await cell(/^8 de dezembro, 4 eventos/)).toBeTruthy();
  });
});
