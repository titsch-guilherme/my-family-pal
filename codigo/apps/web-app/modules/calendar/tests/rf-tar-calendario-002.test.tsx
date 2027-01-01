// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EventRefusedError } from '../src/domain/calendar-gateway.ts';
import { instantOf } from '../src/domain/dates.ts';
import { movingClock } from './clock.ts';
import { cell, day, dialog, line, pickDate, press, renderNew, setOnline, sheet, tick, titles, type } from './harness.tsx';

const sent = (calls: Awaited<ReturnType<typeof renderNew>>['calls']) => calls.createEvent.mock.calls[0]?.[0];

describe('RF-TAR-CALENDARIO-002 Criar um evento', () => {
  it('[RF-TAR-CALENDARIO-002] C01 with an hour, who takes part and the place', async () => {
    const { calls, location } = await renderNew();
    type('Título', ' Consulta da Lia ');
    pickDate('Início', '2026-12-29');
    type('Hora de início', '10:00');
    press('Lia');
    press('Marina');
    type('Local', 'Clínica Girassol');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/calendar?date=2026-12-29'));
    expect(sent(calls)).toMatchObject({ title: 'Consulta da Lia', when: { allDay: false, start: instantOf('2026-12-29', '10:00'), end: instantOf('2026-12-29', '11:00') }, memberIds: ['lia', 'marina'], location: 'Clínica Girassol', reminders: ['30min'] });
    expect(line(await day(/^Terça-feira, 29 de dezembro/), 'Consulta da Lia').textContent).toMatch(/10h.*11h/);
  });

  it.each([
    ['tooLong', 'Um evento que se repete dura no máximo um ano.'],
    ['tooManyChanges', 'Muitas mudanças de uma vez só neste evento. Mude este e os próximos.'],
  ] as const)('[RF-TAR-CALENDARIO-002] refused as %s, the form says why and keeps what was filled in (TAR-P-35)', async (reason, text) => {
    await renderNew(undefined, { gateway: { createEvent: async () => Promise.reject(new EventRefusedError(reason)) } });
    type('Título', 'Mudança');
    press('Salvar');
    await screen.findByText(text);
    expect(screen.getByLabelText<HTMLInputElement>(/^Título/).value).toBe('Mudança');
  });

  it('[RF-TAR-CALENDARIO-002] C02 of the whole day: no hour, on top of the day, with the reminder of the day before', async () => {
    const { calls } = await renderNew('/calendar/new?date=2026-12-10');
    type('Título', 'Aniversário da Natália');
    tick('Dia inteiro');
    expect(screen.queryByLabelText(/^Hora de/)).toBeNull();
    expect(screen.getByText('Às 9h do dia anterior')).toBeTruthy();
    press('Salvar');
    const list = await day(/^Quinta-feira, 10 de dezembro/);
    await waitFor(() => expect(titles(list).slice(0, 2)).toContain('Aniversário da Natália'));
    expect(sent(calls)).toMatchObject({ when: { allDay: true, startDate: '2026-12-10', endDate: '2026-12-10' }, reminders: ['dayBeforeAt9'], memberIds: [] });
    expect(line(list, 'Aniversário da Natália').textContent).toContain('Dia inteiro · Família toda');
  });

  it('[RF-TAR-CALENDARIO-002] C03 every Tuesday until June', async () => {
    const { calls } = await renderNew();
    type('Título', 'Judô');
    type('Hora de início', '18:00');
    tick('Repetir');
    expect(screen.getByRole('button', { name: 'Terça-feira' }).getAttribute('aria-pressed')).toBe('true');
    pickDate('Termina em', '2027-06-29');
    press('Salvar');
    await cell(/^8 de dezembro, 5 eventos/);
    expect(await cell(/^15 de dezembro, 2 eventos/)).toBeTruthy();
    expect(sent(calls).recurrence).toMatchObject({ mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU'], until: '2027-06-29' });
    expect(sent(calls).recurrence.timeZone).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });

  it('[RF-TAR-CALENDARIO-002] the hour that passes is not a change of the person: leaving asks nothing', async () => {
    const clock = movingClock('2026-12-08', '09:59');
    const { location } = await renderNew('/calendar/new', { now: clock.now });
    clock.to('2026-12-08', '10:01');
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    press('Voltar');
    await waitFor(() => expect(location()).toBe('/calendar'));
    expect(screen.queryByText('Sair sem salvar?')).toBeNull();
  });

  it('[RF-TAR-CALENDARIO-002] C06 every month on the first Monday, or on a day by its number', async () => {
    const { calls } = await renderNew();
    type('Título', 'Reunião da escola');
    type('Hora de início', '19:00');
    tick('Repetir');
    press('meses');
    // Tuesday, 8 December: the second one.
    const on = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-pressed');
    expect(['Pela semana', 'Segunda', 'Terça-feira'].map(on)).toEqual(['true', 'true', 'true']);
    press('Pelo número do dia');
    expect((screen.getByLabelText('Dia do mês') as HTMLInputElement).value).toBe('8');
    press('Pela semana');
    press('Primeira');
    press('Segunda-feira');
    expect(screen.getByText('Toda primeira segunda-feira do mês.')).toBeTruthy();
    press('Salvar');
    await waitFor(() => expect(calls.createEvent).toHaveBeenCalledOnce());
    expect(sent(calls).recurrence).toMatchObject({ mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'first', weekday: 'MO' });
    expect(sent(calls).recurrence).not.toHaveProperty('monthDay');
  });

  it('[RF-TAR-CALENDARIO-002] C01 a double click creates it once', async () => {
    const { calls, location } = await renderNew();
    type('Título', 'Ioga');
    const save = screen.getByRole('button', { name: 'Salvar' });
    act(() => {
      save.click();
      save.click();
    });
    await waitFor(() => expect(location()).toMatch(/^\/calendar(\?|$)/));
    expect(calls.createEvent).toHaveBeenCalledOnce();
  });

  it('[RF-TAR-CALENDARIO-002] C04 an end before the start and a missing title are pointed out, and nothing is sent', async () => {
    const { calls } = await renderNew();
    type('Hora de início', '14:00');
    type('Hora de fim', '13:00');
    press('Salvar');
    expect(await screen.findByText('O fim precisa ser depois do início.')).toBeTruthy();
    expect(screen.getByText('Escreva um título.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(/^Título/));
    expect(calls.createEvent).not.toHaveBeenCalled();
  });

  it('[RF-TAR-CALENDARIO-002] C05 who is already busy: it warns and lets it be saved', async () => {
    const { calls } = await renderNew();
    type('Título', 'Reunião de condomínio');
    type('Hora de início', '14:30');
    expect(screen.queryByText('Horário ocupado')).toBeNull();
    press('Marina');
    expect(await screen.findByText('Marina já tem “Consulta da Lia”, das 14h às 15h. Você pode salvar mesmo assim.')).toBeTruthy();
    press('Marina');
    press('Você');
    expect(await screen.findByText('Guilherme está com o horário ocupado das 15h às 16h30. Você pode salvar mesmo assim.')).toBeTruthy();
    press('Salvar');
    await waitFor(() => expect(calls.createEvent).toHaveBeenCalledOnce());
  });

  it('[RF-TAR-CALENDARIO-002] at most two reminders, or none', async () => {
    const { calls } = await renderNew();
    type('Título', 'Ioga');
    fireEvent.click(screen.getByText('30 minutos antes').closest('button')!);
    const reminders = await sheet('Lembretes');
    const box = (name: string) => within(reminders).getByRole('checkbox', { name }) as HTMLInputElement;
    fireEvent.click(box('Na hora'));
    expect(box('1 dia antes').disabled).toBe(true);
    fireEvent.click(box('Na hora'));
    fireEvent.click(box('30 minutos antes'));
    fireEvent.click(within(reminders).getByRole('button', { name: 'Pronto' }));
    expect(await screen.findByText('Sem lembrete')).toBeTruthy();
    press('Salvar');
    await waitFor(() => expect(sent(calls)?.reminders).toEqual([]));
  });

  it('[RF-TAR-CALENDARIO-002] without connection nothing filled in is lost, and leaving asks first', async () => {
    const { calls, location } = await renderNew();
    type('Título', 'Ioga');
    setOnline(false);
    press('Salvar');
    expect(await screen.findByText(/^Você está sem conexão\. O que você preencheu continua aqui/)).toBeTruthy();
    expect(calls.createEvent).not.toHaveBeenCalled();
    press('Voltar');
    fireEvent.click(within(await dialog('Sair sem salvar?')).getByRole('button', { name: 'Continuar aqui' }));
    expect((screen.getByLabelText(/^Título/) as HTMLInputElement).value).toBe('Ioga');
    press('Voltar');
    fireEvent.click(within(await dialog('Sair sem salvar?')).getByRole('button', { name: 'Sair sem salvar' }));
    await waitFor(() => expect(location()).toBe('/calendar'));
  });
});
