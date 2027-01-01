// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeCalendarState } from '../src/adapters/outbound/fake-calendar-gateway.ts';
import { AgendaRefusedError } from '../src/domain/agendas-gateway.ts';
import { block, renderAgendas, row } from './harness-agendas.ts';
import { day, dialog, line, press, renderCalendar, sheet, titles } from './harness.tsx';

const LINK = '/calendar/connected/link';
const fill = async (url: string, name = 'Escola da Maya') => {
  fireEvent.change(await screen.findByLabelText('Link da agenda'), { target: { value: url } });
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: name } });
};
const pick = (group: string, name: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name }));

describe('RF-TAR-AGENDA-002 Assinar uma agenda por link', () => {
  it('[RF-TAR-AGENDA-002] C01 a link with a name goes to the family calendar', async () => {
    const { calls, location } = await renderAgendas('none', LINK);
    await fill(' webcal://agenda.escola.example/publica.ics ');
    pick('De quem é', 'Lia');
    press('Salvar agenda');
    expect(row(await block('Links'), 'Escola da Maya').textContent).toMatch(/Lia · tudo.*Ligada/);
    expect(location()).toBe('/calendar/connected');
    expect(calls.subscribeLink.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', url: 'webcal://agenda.escola.example/publica.ics', name: 'Escola da Maya', ownerMemberId: 'lia', detail: 'full' });
  });

  it('[RF-TAR-AGENDA-002] C02 the address of a page is not saved, and the answer goes away with another address', async () => {
    const { state } = await renderAgendas('none', LINK);
    await fill('https://www.escola.example');
    press('Salvar agenda');
    await screen.findByText('Este endereço não é de uma agenda. Procure por um link que termina em .ics.');
    expect(state.agendas.links).toHaveLength(0);
    await fill('https://www.escola.example/a.ics');
    expect(screen.queryByText(/Este endereço não é/)).toBeNull();
  });

  it('[RF-TAR-AGENDA-002] C03 an address without HTTPS does not even leave the device', async () => {
    const { calls } = await renderAgendas('none', LINK);
    await fill('http://192.168.0.10/agenda.ics', ' ');
    press('Salvar agenda');
    await screen.findByText('Só aceitamos links públicos que começam com https:// ou webcal://.');
    expect(screen.getByText('Dê um nome para a agenda.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText('Link da agenda'));
    expect(calls.subscribeLink).not.toHaveBeenCalled();
  });

  it('[RF-TAR-AGENDA-002] C04 how to get the link in iCloud and in Outlook', async () => {
    await renderAgendas('none', '/calendar/connected?connect=1');
    fireEvent.click(within(await sheet('De onde vem a agenda?')).getByRole('link', { name: /^iCloud/ }));
    expect((await block('Como conseguir o link')).textContent).toContain('Ligue “Calendário Público”');
    press('Voltar');
    press('Conectar agenda');
    fireEvent.click(within(await sheet('De onde vem a agenda?')).getByRole('link', { name: /^Outlook/ }));
    expect((await block('Como conseguir o link')).textContent).toContain('Copie o link ICS e cole aqui.');
  });

  it('[RF-TAR-AGENDA-002] C05 says that whoever has the link sees the calendar', async () => {
    await renderAgendas('none', LINK);
    await screen.findByText('Quem tem este link consegue ver a agenda. Guardamos com segurança.');
  });

  it('[RF-TAR-AGENDA-002] a refusal that is not about the link shows above the form', async () => {
    await renderAgendas('none', LINK, {
      gateway: {
        subscribeLink: async () => {
          throw new AgendaRefusedError('limit');
        },
      },
    });
    await fill('https://agenda.escola.example/a.ics');
    press('Salvar agenda');
    expect((await screen.findByRole('alert')).textContent).toContain('A família já tem 20 agendas ligadas.');
  });
});

describe('RF-TAR-AGENDA-003 Donos e o que mostrar', () => {
  it('[RF-TAR-AGENDA-003] C02 only busy says what is kept', async () => {
    const { calls } = await renderAgendas('connected', '/calendar/connected/cal-escola');
    await screen.findByText('Título, horário, local e notas. Convidados e anexos nunca são guardados.');
    pick('O que a família vê', 'Só ocupado');
    expect(screen.getByText(/Título, local e notas não são guardados\./)).toBeTruthy();
    press('Salvar');
    expect(row(await block('Links'), 'Escola da Lia').textContent).toContain('Lia · só ocupado');
    expect(calls.updateAgenda.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', calendarId: 'cal-escola', enabled: true, name: 'Escola da Lia', ownerMemberId: 'lia', detail: 'busyOnly' });
  });

  it('[RF-TAR-AGENDA-003] C03 whose it is: one member or the whole family', async () => {
    const { calls } = await renderAgendas('connected', '/calendar/connected/cal-feriados');
    await screen.findByLabelText('Nome');
    pick('De quem é', 'Theo');
    press('Salvar');
    expect(row(await block('Google'), 'Feriados').textContent).toContain('Theo · tudo');
    expect(calls.updateAgenda.mock.calls[0]?.[0]).toMatchObject({ ownerMemberId: 'theo' });
  });

  it('[RF-TAR-AGENDA-003] C04 another adult sees what there is, and changes nothing', async () => {
    const { location } = await renderCalendar('/calendar/connected', { which: 'otherAdult' });
    const theirs = await block('Google de Guilherme');
    expect(theirs.textContent).toContain('Guilherme · só ocupado');
    expect(theirs.textContent).not.toContain('exemplo.com');
    expect(theirs.textContent).not.toContain('Pessoal');
    expect((await block('Link de Guilherme')).textContent).toContain('Escola da Lia');
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Desconectar conta' })).toBeNull();
    expect(location()).toBe('/calendar/connected');
  });

  it('[RF-TAR-AGENDA-003] C04 the address of a calendar of somebody else goes back to the list', async () => {
    const { location } = await renderCalendar('/calendar/connected/cal-trabalho', { which: 'otherAdult' });
    await block('Google de Guilherme');
    expect(location()).toBe('/calendar/connected');
  });

  it('[RF-TAR-AGENDA-003] C04 an account of another adult with everything off is not there', async () => {
    const state = createFakeCalendarState('otherAdult');
    state.agendas.accounts = state.agendas.accounts.map((a) => ({ ...a, calendars: a.calendars.map((c) => ({ ...c, enabled: false })) }));
    await renderCalendar('/calendar/connected', { state });
    await block('Link de Guilherme');
    expect(screen.queryByRole('region', { name: 'Google de Guilherme' })).toBeNull();
    state.agendas.links = [];
    await renderCalendar('/calendar/connected', { state });
    await screen.findByText('Tragam as agendas que vocês já usam');
  });

  it('[RF-TAR-AGENDA-003] a dependent goes back to the calendar', async () => {
    const { location } = await renderCalendar('/calendar/connected', { which: 'dependent' });
    await waitFor(() => expect(location()).toBe('/calendar'));
  });
});

describe('RF-TAR-AGENDA-006 Desconectar', () => {
  it('[RF-TAR-AGENDA-006] C01 says what leaves, and the account leaves', async () => {
    const { calls } = await renderAgendas();
    press((await block('Google')) && 'Desconectar conta');
    const box = await dialog('Desconectar guilherme@exemplo.com?');
    expect(box.textContent).toContain('Os eventos de “Trabalho” e “Feriados” saem do calendário da família');
    expect(box.textContent).toContain('Nada é apagado no Google.');
    const button = within(box).getByRole('button', { name: 'Desconectar' });
    // Twice before the screen changes, as with Enter held down.
    act(() => {
      button.click();
      button.click();
    });
    await screen.findByText('Conta desconectada. Os eventos dela saíram do calendário.');
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Google' })).toBeNull());
    expect(calls.disconnectAccount).toHaveBeenCalledTimes(1);
    expect(calls.disconnectAccount.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', connectionId: 'google-1' });
  });

  it('[RF-TAR-AGENDA-006] C02 what somebody connected left with them', async () => {
    const { state } = await renderAgendas();
    await block('Google');
    // The service takes them out with the member (RN-TAR-AGENDA-012); the next reading has nothing.
    state.agendas.accounts = [];
    state.agendas.links = [];
    await renderCalendar('/calendar/connected', { state });
    await screen.findByText('Tragam as agendas que vocês já usam');
  });

  it('[RF-TAR-AGENDA-006] C03 a link taken out, after confirming', async () => {
    const { calls } = await renderAgendas('connected', '/calendar/connected/cal-escola');
    press((await screen.findByLabelText('Nome')) && 'Tirar agenda');
    const box = await dialog('Tirar “Escola da Lia”?');
    fireEvent.click(within(box).getByRole('button', { name: 'Tirar agenda' }));
    await screen.findByText('Agenda retirada. Os eventos dela saíram do calendário.');
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Links' })).toBeNull());
    expect(calls.removeLink).toHaveBeenCalledTimes(1);
  });
});

describe('RF-TAR-CALENDARIO-004 Filtrar o calendário', () => {
  const FRIDAY = /^Quinta-feira, 10 de dezembro/;
  it('[RF-TAR-CALENDARIO-004] C02 a calendar hidden on this device; the family still has it', async () => {
    const { calls } = await renderAgendas('connected', '/calendar?date=2026-12-10');
    await waitFor(async () => expect(line(await day(FRIDAY), 'Dia de uniforme livre').textContent).toContain('Escola da Lia'));
    press('Filtrar');
    const box = await sheet('O que mostrar');
    const group = within(box).getByRole('group', { name: 'Agendas conectadas' });
    expect(group.textContent).toMatch(/Trabalho.*Guilherme · só ocupado/);
    fireEvent.click(within(group).getByRole('checkbox', { name: /^Escola da Lia/ }));
    fireEvent.click(within(box).getByRole('button', { name: 'Mostrar calendário' }));
    await waitFor(async () => expect(titles(await day(FRIDAY))).not.toContain('Dia de uniforme livre'));
    expect(calls.updateAgenda).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole('group', { name: 'Filtro ligado' })).getByRole('button', { name: 'Limpar filtros' }));
    await waitFor(async () => expect(titles(await day(FRIDAY))).toContain('Dia de uniforme livre'));
  });

  it('[RF-TAR-CALENDARIO-003] C03 an event of a connected calendar leads to the connected calendars', async () => {
    const { location } = await renderAgendas('connected', '/calendar?date=2026-12-10&event=x-uniforme');
    fireEvent.click(await screen.findByRole('button', { name: 'Ver agendas conectadas' }));
    await block('Google');
    expect(location()).toBe('/calendar/connected');
  });
});
