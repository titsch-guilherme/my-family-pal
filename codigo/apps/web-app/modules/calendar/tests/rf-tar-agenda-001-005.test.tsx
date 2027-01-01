// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AgendaRefusedError, type AgendaRefusal } from '../src/domain/agendas-gateway.ts';
import { block, renderAgendas, row } from './harness-agendas.ts';
import { createMemoryDevice, day, press, setOnline, sheet, tick, titles } from './harness.tsx';

const BACK = '/calendar/callback?state=state-of-the-service&code=code-of-google';
const refuse = (reason: AgendaRefusal) => async () => {
  throw new AgendaRefusedError(reason);
};
/** Less than the 45 s between two readings of a calendar left open. */
const SOON = { timeout: 6_000 };
const boxes = () => (screen.getAllByRole('checkbox') as HTMLInputElement[]).map((b) => b.checked);

describe('RF-TAR-AGENDA-001 Conectar uma conta do Google', () => {
  it('[RF-TAR-AGENDA-001] C01 says what it reads and opens Google', async () => {
    const leaveTo = vi.fn();
    const { calls } = await renderAgendas('none', undefined, { leaveTo });
    await screen.findByText('Tragam as agendas que vocês já usam');
    press('Conectar agenda');
    fireEvent.click(within(await sheet('De onde vem a agenda?')).getByRole('link', { name: /^Google/ }));
    const asked = await block('O que o app pede ao Google');
    expect(asked.textContent).toMatch(/Só leitura.*Nada é criado, mudado ou apagado.*As agendas começam todas desligadas/);
    press('Continuar no Google');
    await waitFor(() => expect(leaveTo).toHaveBeenCalledTimes(1));
    expect(calls.startConnection.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme' });
    expect(leaveTo.mock.calls[0]?.[0]).toContain('/calendar/callback?state=');
  });

  it('[RF-TAR-AGENDA-001] C01 back from Google, every calendar is off and nothing shows before the choice', async () => {
    const { calls, location } = await renderAgendas('none', BACK);
    await screen.findByText('guilherme@exemplo.com. Ligue só as que a família pode ver.');
    expect(calls.finishConnection.mock.calls.map(([input]) => input)).toEqual([{ familyId: 'familia-guilherme', state: 'state-of-the-service', code: 'code-of-google' }]);
    expect(location()).toBe('/calendar/connected/accounts/google-novo-1');
    expect(boxes()).toEqual([false, false, false, false]);
    press('Pronto');
    const account = await block('Google');
    expect(row(account, 'Família').textContent).toContain('Não aparece para a família');
    expect(calls.updateAgenda).not.toHaveBeenCalled();
  });

  it('[RF-TAR-AGENDA-001] one turned on for the first time shows only busy times (TAR-P-33)', async () => {
    const { calls } = await renderAgendas('none', BACK);
    await screen.findByText(/^guilherme@exemplo\.com/);
    fireEvent.click(screen.getByRole('checkbox', { name: /^Trabalho/ }));
    press('Pronto');
    await waitFor(() => expect(calls.updateAgenda.mock.calls[0]?.[0]).toMatchObject({ name: 'Trabalho', enabled: true, detail: 'busyOnly' }));
    await waitFor(async () => expect(row(await block('Google'), 'Trabalho').textContent).toContain('só ocupado'));
  });

  it('[RF-TAR-AGENDA-001] C02 another account comes in beside the one there was', async () => {
    await renderAgendas('connected', BACK);
    await screen.findByText(/^casa@exemplo\.com/);
    press('Pronto');
    await waitFor(() => expect(screen.getAllByRole('region', { name: 'Google' })).toHaveLength(2));
    expect(screen.getByText(/^guilherme@exemplo\.com/)).toBeTruthy();
  });

  it('[RF-TAR-AGENDA-001] C03 cancelled in Google: back to the list, with no account', async () => {
    const { calls, location } = await renderAgendas('none', '/calendar/callback?error=access_denied&state=state-of-the-service');
    await screen.findByText('Nenhuma conta foi conectada.');
    // The notice comes before the change of page.
    await waitFor(() => expect(location()).toBe('/calendar/connected'));
    expect(calls.finishConnection).not.toHaveBeenCalled();
  });

  it('[RF-TAR-AGENDA-001] without the permission to see events, says which one and tries again', async () => {
    const { calls } = await renderAgendas('none', BACK, { gateway: { finishConnection: refuse('permissionMissing') }, leaveTo: () => {} });
    await screen.findByText('Faltou uma permissão');
    press('Tentar de novo');
    await waitFor(() => expect(calls.startConnection).toHaveBeenCalled());
  });

  it('[RF-TAR-AGENDA-001] where Google is still off, says that it is unavailable and not that the connection failed (DEC-1269)', async () => {
    const leaveTo = vi.fn();
    await renderAgendas('none', '/calendar/connected/google', { gateway: { startConnection: refuse('notOffered') }, leaveTo });
    await screen.findByText('Ver suas agendas e eventos');
    press('Continuar no Google');
    await screen.findByText('Google indisponível no momento');
    expect(screen.queryByText(/Verifique a conexão/)).toBeNull();
    expect(leaveTo).not.toHaveBeenCalled();
  });

  it('[RF-TAR-AGENDA-001] back from Google with the button of the browser, it can be opened again', async () => {
    await renderAgendas('none', '/calendar/connected/google');
    await screen.findByText('Ver suas agendas e eventos');
    press('Continuar no Google');
    const button = screen.getByRole('button', { name: 'Continuar no Google' });
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBe('true'));
    fireEvent(window, Object.assign(new Event('pageshow'), { persisted: true }));
    await waitFor(() => expect(button.getAttribute('aria-busy')).not.toBe('true'));
  });

  it('[RF-TAR-AGENDA-001] an authorization that expired says so', async () => {
    const { location } = await renderAgendas('none', BACK, { gateway: { finishConnection: refuse('expired') } });
    await screen.findByText('A autorização venceu. Comece a conexão de novo.');
    await waitFor(() => expect(location()).toBe('/calendar/connected'));
  });

  it('[RF-TAR-AGENDA-001] offline it does not leave the app', async () => {
    const leaveTo = vi.fn();
    const { calls } = await renderAgendas('connected', '/calendar/connected/google', { leaveTo });
    await screen.findByText('Ver suas agendas e eventos');
    setOnline(false);
    press('Continuar no Google');
    await screen.findByText('Sem conexão. Tente quando estiver online');
    expect(calls.startConnection).not.toHaveBeenCalled();
  });
});

describe('RF-TAR-AGENDA-004 Manter as agendas atualizadas', () => {
  it('[RF-TAR-AGENDA-004] C03 "Atualizar agora" asks for a reading and says the time of the last one', async () => {
    const { calls } = await renderAgendas('connected', '/calendar');
    await day(/^Terça-feira, 8 de dezembro/);
    press('Mais opções');
    const menu = await sheet('Mais opções');
    await waitFor(() => expect(menu.textContent).toContain('3 agendas · atualizadas às 10h30'));
    fireEvent.click(within(menu).getByRole('button', { name: 'Atualizar agora' }));
    await screen.findByText('Agendas atualizadas às 9h40.');
    expect(calls.refreshAgendas).toHaveBeenCalledTimes(1);
  });

  it('[RF-TAR-AGENDA-004] C03 the refresh of the page asks too; without any calendar on, it asks nothing', async () => {
    const { calls } = await renderAgendas('connected', '/calendar');
    await screen.findByText('Dentista do Theo');
    await waitFor(() => expect(calls.listConnections).toHaveBeenCalled());
    press('Atualizar');
    await waitFor(() => expect(calls.refreshAgendas).toHaveBeenCalledTimes(1));
  });

  it('[RF-TAR-AGENDA-004] C03 one that stopped does not hold the others back: the time is the one of the new reading', async () => {
    const harness = await renderAgendas('stale', '/calendar', {
      // The reading ends a little after it is asked for.
      gateway: { refreshAgendas: async () => void setTimeout(() => harness.state.agendas.accounts.forEach((a, i, all) => (all[i] = { ...a, calendars: a.calendars.map((c) => (c.enabled ? { ...c, lastSyncedAt: new Date('2026-12-08T09:40:00').toISOString() } : c)) })), 500) },
    });
    await day(/^Terça-feira, 8 de dezembro/);
    press('Mais opções');
    fireEvent.click(within(await sheet('Mais opções')).getByRole('button', { name: 'Atualizar agora' }));
    await screen.findByText('Agendas atualizadas às 9h40.', undefined, SOON);
  });

  it('[RF-TAR-AGENDA-004] a dependent does not ask what is connected', async () => {
    const { calls } = await renderAgendas('connected', '/calendar', { which: 'dependent', state: undefined as never });
    await day(/^Terça-feira, 8 de dezembro/);
    expect(calls.listConnections).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Mais opções' })).toBeNull();
  });
});

describe('RF-TAR-AGENDA-005 Avisar e reconectar quando a conexão cai', () => {
  it('[RF-TAR-AGENDA-005] C01 the account needs to reconnect, with the last update; the calendar says it too', async () => {
    const { location } = await renderAgendas('reauth', '/calendar');
    await screen.findByText('A agenda “Trabalho” não atualiza desde ontem às 14h10.');
    fireEvent.click(screen.getByRole('link', { name: 'Ver agendas' }));
    const account = await block('Google');
    expect(location()).toBe('/calendar/connected');
    expect(account.textContent).toContain('Precisa reconectar');
    expect(account.textContent).toContain('Última atualização: ontem às 14h10. Suas escolhas continuam guardadas.');
  });

  it('[RF-TAR-AGENDA-005] C02 connected again, the choices are the ones of before', async () => {
    const leaveTo = vi.fn();
    const first = await renderAgendas('reauth', undefined, { leaveTo });
    fireEvent.click(within(await block('Google')).getByRole('link', { name: 'Reconectar' }));
    await screen.findByText('Ver suas agendas e eventos');
    press('Continuar no Google');
    await waitFor(() => expect(first.calls.startConnection.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', connectionId: 'google-1' }));
  });

  it('[RF-TAR-AGENDA-005] C02 connected again, the warning goes away soon, without waiting for the next reading of the screen', async () => {
    const harness = await renderAgendas('reauth', '/calendar/connected/google?connection=google-1');
    await screen.findByText('Ver suas agendas e eventos');
    press('Continuar no Google');
    await waitFor(() => expect(harness.calls.startConnection).toHaveBeenCalled());
    cleanup();
    const { finishConnection, listConnections } = harness.calls;
    await renderAgendas('reauth', BACK, { gateway: { finishConnection, listConnections } as never });
    expect((await block('Google')).textContent).toContain('Precisa reconectar');
    await waitFor(async () => expect((await block('Google')).textContent).not.toContain('Precisa reconectar'), SOON);
  }, 10_000);

  it('[RF-TAR-AGENDA-005] C02 without the permission, trying again is still for the same account', async () => {
    const device = createMemoryDevice();
    await renderAgendas('reauth', '/calendar/connected/google?connection=google-1', { device });
    await screen.findByText('Ver suas agendas e eventos');
    press('Continuar no Google');
    await waitFor(() => expect(device.reconnecting()).toBe('google-1'));
    cleanup();
    const { calls } = await renderAgendas('reauth', BACK, { device, gateway: { finishConnection: refuse('permissionMissing') } });
    await screen.findByText('Faltou uma permissão');
    press('Tentar de novo');
    await waitFor(() => expect(calls.startConnection.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', connectionId: 'google-1' }));
  });

  it('[RF-TAR-AGENDA-005] C02 back with the same account, straight to the list', async () => {
    const { location, state } = await renderAgendas('reauth', BACK, {
      gateway: { finishConnection: async () => ({ connectionId: 'google-1', calendars: [{ calendarId: 'cal-trabalho', name: 'Trabalho', enabled: true, detail: 'busyOnly', ownerMemberId: 'guilherme', lastSyncedAt: null, problem: null }] }) },
    });
    const account = await block('Google');
    expect(location()).toBe('/calendar/connected');
    expect(row(account, 'Trabalho').textContent).toContain('Guilherme · só ocupado');
    expect(state.agendas.accounts).toHaveLength(1);
  });

  it('[RF-TAR-AGENDA-005] C03 a link that stopped keeps its events and offers another link', async () => {
    const { calls } = await renderAgendas('stale');
    const links = await block('Links');
    expect(links.textContent).toContain('“Escola da Lia” não está atualizando');
    expect(links.textContent).toContain('O link não responde desde domingo às 10h30.');
    fireEvent.click(within(links).getByRole('link', { name: 'Trocar o link' }));
    const address = await screen.findByLabelText('Link da agenda');
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Escola da Lia');
    fireEvent.change(address, { target: { value: 'https://agenda.escola.example/nova.ics' } });
    press('Salvar agenda');
    // The service takes the problem away when it ends reading the new link; the screen looks for it.
    expect((await block('Links')).textContent).toContain('não está atualizando');
    await waitFor(async () => expect((await block('Links')).textContent).not.toContain('não está atualizando'), SOON);
    expect(calls.subscribeLink.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', calendarId: 'cal-escola', url: 'https://agenda.escola.example/nova.ics', name: 'Escola da Lia', ownerMemberId: 'lia', detail: 'full' });
  });
});

describe('RF-TAR-AGENDA-003 Escolher agendas', () => {
  it('[RF-TAR-AGENDA-003] C01 only the one turned on shows', async () => {
    const { calls } = await renderAgendas('none', BACK);
    await screen.findByText(/^guilherme@exemplo\.com/);
    tick('Família');
    press('Pronto');
    const account = await block('Google');
    expect(row(account, 'Família').textContent).toContain('Ligada');
    expect(row(account, 'Pessoal').textContent).toContain('Desligada');
    expect(calls.updateAgenda.mock.calls.map(([input]) => [input.calendarId, input.enabled])).toEqual([['google-novo-1-2', true]]);
  });

  it('[RF-TAR-AGENDA-003] C01 a calendar turned off takes its events with it', async () => {
    await renderAgendas('connected', '/calendar/connected/cal-trabalho');
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Mostrar no calendário da família' }));
    press('Salvar');
    await block('Google');
    press('Voltar');
    press((await sheet('Mais opções')) && 'Fechar');
    await waitFor(async () => expect(titles(await day(/^Terça-feira, 8 de dezembro/))).not.toContain('Ocupado'));
  });

  it('[RF-TAR-AGENDA-003] with the family at the limit, only what is on can be changed', async () => {
    await renderAgendas('limit', '/calendar/connected/accounts/google-1');
    await screen.findByText('A família já tem 20 agendas ligadas. Desligue uma para ligar outra.');
    const box = (name: string) => screen.getByRole('checkbox', { name }) as HTMLInputElement;
    expect([box('Trabalho').disabled, box('Pessoal').disabled]).toEqual([false, true]);
    tick('Trabalho');
    expect(box('Pessoal').disabled).toBe(false);
  });

  it('[RF-TAR-AGENDA-003] the family reached the limit with the box already ticked: it can be unticked', async () => {
    const { state } = await renderAgendas('connected', '/calendar/connected/cal-pessoal');
    const box = (await screen.findByRole('checkbox', { name: 'Mostrar no calendário da família' })) as HTMLInputElement;
    fireEvent.click(box);
    state.agendas.enabledLimit = 3;
    setOnline(false);
    setOnline(true);
    await screen.findByText('A família já tem 20 agendas ligadas. Desligue uma para ligar outra.');
    expect([box.checked, box.disabled]).toEqual([true, false]);
  });
});
