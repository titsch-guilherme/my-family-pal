// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EventRefusedError } from '../src/domain/calendar-gateway.ts';
import { instantOf } from '../src/domain/dates.ts';
import { cell, day, dialog, line, press, renderCalendar, setOnline, sheet, titles, type } from './harness.tsx';

const openLine = async (path: string, name: RegExp, title: string, options?: Parameters<typeof renderCalendar>[1]) => {
  const harness = await renderCalendar(path, options);
  const list = await day(name);
  await waitFor(() => expect(titles(list)).toContain(title));
  fireEvent.click(line(list, title));
  return { ...harness, details: await sheet(title) };
};
const swimming = (options?: Parameters<typeof renderCalendar>[1]) => openLine('/calendar?date=2027-01-05', /^Terça-feira, 5 de janeiro/, 'Natação', options);
const choose = (box: HTMLElement, name: string) => fireEvent.click(within(box).getByRole('button', { name }));

describe('RF-TAR-CALENDARIO-003 Editar e excluir um evento', () => {
  it('[RF-TAR-CALENDARIO-003] the details say when, who, where, the reminder and who gets it', async () => {
    const { details } = await openLine('/calendar', /^Terça-feira, 8 de dezembro/, 'Consulta da Lia');
    await within(details).findByText('Criado por Marina.');
    const text = details.textContent;
    for (const part of ['Hoje, terça-feira, 8 de dez.', '14h às 15h', 'Lia e Marina', 'Clínica Girassol', 'Levar a carteira de vacinação.', 'Lembrete 1 hora antes', 'Como Lia não tem conta, vai para Marina']) expect(text).toContain(part);
  });

  it('[RF-TAR-CALENDARIO-003] C01 the hour of only one of them', async () => {
    const { details, calls, location } = await swimming();
    fireEvent.click(await within(details).findByRole('button', { name: 'Editar' }));
    await screen.findByLabelText(/^Título/);
    type('Hora de início', '17:00');
    press('Salvar');
    choose(await dialog('Mudar quais eventos?'), 'Só este, de 5 de jan. de 2027');
    await waitFor(() => expect(location()).toBe('/calendar?date=2027-01-05'));
    expect(calls.updateEvent.mock.calls[0]?.[0]).toMatchObject({ eventId: 'e-natacao', occurrenceDate: '2027-01-05', scope: 'this', changes: { when: { allDay: false, start: instantOf('2027-01-05', '17:00'), end: instantOf('2027-01-05', '18:00') } }, expectedVersion: 1 });
    await waitFor(async () => expect(line(await day(/^Terça-feira, 5 de janeiro/), 'Natação').textContent).toMatch(/17h.*18h/));
    fireEvent.click(await cell(/^12 de janeiro/));
    expect(line(await day(/^Terça-feira, 12 de janeiro/), 'Natação').textContent).toMatch(/18h.*19h/);
  });

  it('[RF-TAR-CALENDARIO-003] a new repetition is never for only one', async () => {
    const { details } = await swimming();
    fireEvent.click(await within(details).findByRole('button', { name: 'Editar' }));
    await screen.findByLabelText(/^Título/);
    press('Quinta-feira');
    press('Salvar');
    const box = await dialog('Mudar quais eventos?');
    expect(within(box).getAllByRole('button').map((b) => b.textContent)).toEqual(['Este e os próximos', 'Todos', 'Cancelar']);
  });

  it('[RF-TAR-CALENDARIO-003] only what changed goes again over what somebody else saved', async () => {
    const { details, calls, state } = await openLine('/calendar', /^Terça-feira, 8 de dezembro/, 'Consulta da Lia');
    fireEvent.click(await within(details).findByRole('button', { name: 'Editar' }));
    await screen.findByLabelText(/^Título/);
    state.events = state.events.map((e) => (e.id === 'e-consulta' ? { ...e, title: 'Pediatra', version: 2 } : e));
    type('Local', 'Clínica Sol');
    press('Salvar');
    await waitFor(() => expect(calls.updateEvent).toHaveBeenCalledTimes(2));
    expect(calls.updateEvent.mock.calls[1]?.[0]).toMatchObject({ changes: { location: 'Clínica Sol' }, expectedVersion: 2 });
    await waitFor(() => expect(state.events.find((e) => e.id === 'e-consulta')).toMatchObject({ title: 'Pediatra', location: 'Clínica Sol' }));
  });

  it('[RF-TAR-CALENDARIO-003] C02 deleting this and the next ones keeps the ones before', async () => {
    const { details, calls } = await swimming();
    fireEvent.click(await within(details).findByRole('button', { name: 'Excluir' }));
    const box = await dialog('Excluir “Natação”?');
    expect(box.textContent).toContain('Este evento se repete toda terça-feira.');
    choose(box, 'Este e os próximos');
    expect(await screen.findByText('“Natação” foi excluído.')).toBeTruthy();
    expect(calls.deleteEvent.mock.calls[0]?.[0]).toMatchObject({ eventId: 'e-natacao', occurrenceDate: '2027-01-05', scope: 'thisAndFollowing' });
    await cell(/^5 de janeiro, sem eventos/);
    press('Anterior');
    expect(await cell(/^29 de dezembro, 1 evento/)).toBeTruthy();
  });

  it('[RF-TAR-CALENDARIO-003] too many changes of only one time: deleting one more says what to do instead', async () => {
    const { details } = await swimming({ gateway: { deleteEvent: async () => Promise.reject(new EventRefusedError('tooManyChanges')) } });
    fireEvent.click(await within(details).findByRole('button', { name: 'Excluir' }));
    const box = await dialog('Excluir “Natação”?');
    fireEvent.click(within(box).getAllByRole('button', { name: /^Só este/ })[0]!);
    await screen.findByText('Muitas mudanças de uma vez só neste evento. Mude este e os próximos.');
    expect(screen.getByRole('alertdialog', { name: 'Excluir “Natação”?' })).toBeTruthy();
  });

  it('[RF-TAR-CALENDARIO-003] one that does not repeat only asks to confirm, and nothing goes without connection', async () => {
    const { details, calls } = await openLine('/calendar', /^Terça-feira, 8 de dezembro/, 'Consulta da Lia');
    fireEvent.click(await within(details).findByRole('button', { name: 'Excluir' }));
    const box = await dialog('Excluir “Consulta da Lia”?');
    expect(within(box).getAllByRole('button').map((b) => b.textContent)).toEqual(['Cancelar', 'Excluir']);
    setOnline(false);
    choose(box, 'Excluir');
    expect(calls.deleteEvent).not.toHaveBeenCalled();
    setOnline(true);
    choose(box, 'Excluir');
    await cell(/^8 de dezembro, 3 eventos/);
  });

  it('[RF-TAR-CALENDARIO-003] C03 one of a connected agenda says where it comes from and does not change here', async () => {
    const { details } = await openLine('/calendar?date=2026-12-10', /^Quinta-feira, 10 de dezembro/, 'Dia de uniforme livre');
    expect(await within(details).findByText('Vem da agenda “Escola da Lia”')).toBeTruthy();
    expect(details.textContent).toContain('Só dá para mudar na agenda de origem');
    expect(within(details).queryByRole('button', { name: /Editar|Excluir/ })).toBeNull();
  });

  it('[RF-TAR-CALENDARIO-003] a busy hour shows only whose it is', async () => {
    const { details } = await openLine('/calendar', /^Terça-feira, 8 de dezembro/, 'Ocupado');
    expect(await within(details).findByText('Guilherme mostra só o horário. O título não é guardado no app.')).toBeTruthy();
  });

  it('[RF-TAR-CALENDARIO-003] an event somebody deleted closes with a warning', async () => {
    const { location } = await renderCalendar('/calendar?event=e-gone');
    expect(await screen.findByText('Este evento não existe mais.')).toBeTruthy();
    await waitFor(() => expect(location()).toBe('/calendar'));
  });
});
