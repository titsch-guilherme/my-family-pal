// @vitest-environment jsdom
// "Minha conta" and the connected clients (RF-BKO-MCP-007): the management API is the only simulated part.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectAccessible, open, operator, problem } from './support.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

const at = (hours: number, minutes: number): string => new Date(2026, 11, 13, hours, minutes).toISOString();
const connection = (connectionId: string, client: string, kind: string, over: object = {}) => ({
  connectionId, operatorId: 'op_1', operatorName: 'Bia', client, kind, device: null, connectedAt: at(8, 0), lastUsedAt: at(11, 14), current: false, ...over,
});
const PANEL = connection('con_web', 'Painel', 'frontend', { current: true, lastUsedAt: new Date().toISOString() });
const CODE = connection('con_code', 'Claude Code', 'mcp');
const SCRIPT = connection('con_script', 'Script de importação', 'api', { lastUsedAt: null });

const passkey = (passkeyId: string, name: string, createdAt: string) => ({ passkeyId, name, createdAt });

/** `refusals` answers the steps of the commands, in order, before they start to work. */
function api({ items = [PANEL, CODE, SCRIPT], refusals = [] as Response[] } = {}) {
  let open = items;
  const sent: { readonly name: string; readonly body: Record<string, unknown> }[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    if (url.includes('AdminGetMyOperator')) return operator(['support']);
    if (url.includes('AdminListConnectedClients')) return Response.json({ items: open, registeredClients: [], nextCursor: null });
    if (url.includes('AdminListMyPasskeys')) return Response.json({ items: [passkey('pk_old', 'Windows Hello', '2026-11-12T12:05:00.000Z')] });
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    sent.push({ name: url.split('/').at(-1) as string, body });
    const refused = refusals.shift();
    if (refused) return refused;
    if (body.dryRun) return Response.json({ result: { confirmationId: 'conf_1' } });
    open = open.filter((c) => c.connectionId !== body.connectionId);
    return Response.json({ result: {} });
  };
  return { answer, sent };
}
const rowOf = async (name: string) => (await screen.findByText(name)).closest('tr') as HTMLElement;
const button = (name: string) => screen.findByRole('button', { name });

describe('connected clients (RF-BKO-MCP-007)', () => {
  it('[RF-BKO-MCP-007] C01 Lista de clientes: shows each connection of the operator, from the name in the menu', async () => {
    const { answer } = api();
    const { requests } = await open('/', answer);
    await userEvent.click(await screen.findByRole('link', { name: 'Minha conta, Bia' }));
    await screen.findByRole('heading', { name: 'Clientes conectados' });
    const panel = await screen.findByText('Esta sessão');
    expect(panel.closest('tr')?.textContent).toMatch(/^Painel Esta sessãoNavegador.*agora$/);
    expect((await rowOf('Claude Code')).textContent).toMatch(/MCP.*08:00.*11:14/);
    expect((await rowOf('Script de importação')).textContent).toMatch(/API.*—/);
    // Only their own, also for an administrator.
    expect(requests.find((url) => url.includes('AdminListConnectedClients'))).toContain('operatorId=op_1');
    expect(within(panel.closest('tr') as HTMLElement).queryByRole('button')).toBeNull();
    await expectAccessible();
  });

  it('[RF-BKO-MCP-007] C01 tells when no other client is connected', async () => {
    await open('/account', api({ items: [PANEL] }).answer);
    expect(await screen.findByText('Nenhum outro cliente está conectado com o seu login.')).toBeTruthy();
  });

  it('[RF-BKO-MCP-007] C02 Desconectar: asks first, disconnects that client in two steps and keeps the others', async () => {
    const { answer, sent } = api();
    await open('/account', answer);
    await userEvent.click(await button('Desconectar: Claude Code'));
    expect(await screen.findByText('Desconectar Claude Code?')).toBeTruthy();
    expect(sent).toEqual([]);
    await userEvent.click(await button('Desconectar'));
    expect(await screen.findByText('Claude Code foi desconectado.')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Desconectar: Claude Code' })).toBeNull());
    expect(await rowOf('Script de importação')).toBeTruthy();
    expect(sent.map(({ body }) => body)).toEqual([
      { connectionId: 'con_code', dryRun: true },
      { connectionId: 'con_code', confirmationId: 'conf_1' },
    ]);
  });

  it('[RF-BKO-MCP-007] C02 treats a connection that had already ended as disconnected', async () => {
    await open('/account', api({ refusals: [problem(404, 'connection_not_found')] }).answer);
    await userEvent.click(await button('Desconectar: Claude Code'));
    await userEvent.click(await button('Desconectar'));
    expect(await screen.findByText('Claude Code foi desconectado.')).toBeTruthy();
  });

  it('[RF-BKO-MCP-007] C02 says so when it could not disconnect, and lets the operator try again', async () => {
    const { answer, sent } = api({ refusals: [problem(400, 'invalid')] });
    await open('/account', answer);
    await userEvent.click(await button('Desconectar: Claude Code'));
    await userEvent.click(await button('Desconectar'));
    expect((await screen.findByRole('alert')).textContent).toBeTruthy();
    await userEvent.click(await button('Desconectar'));
    expect(await screen.findByText('Claude Code foi desconectado.')).toBeTruthy();
    expect(sent).toHaveLength(3);
  });

  it('[RF-BKO-ACESSO-003] C03 Sessão vencida em todos os canais: asks for a new sign-in when the API ends the session', async () => {
    let ended = false;
    const { answer } = api();
    const { session } = await open('/', (url, init) => (ended ? problem(401, 'unauthenticated') : answer(url, init)));
    const account = await screen.findByRole('link', { name: 'Minha conta, Bia' });
    ended = true;
    await userEvent.click(account);
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
    expect(session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-BKO-ACESSO-008] C02 closes the dashboard of an operator who was invited again or deactivated', async () => {
    let over = false;
    const { answer } = api();
    await open('/', (url, init) => (over ? problem(403, 'operator_inactive') : answer(url, init)));
    const account = await screen.findByRole('link', { name: 'Minha conta, Bia' });
    over = true;
    await userEvent.click(account);
    expect(await screen.findByRole('heading', { name: 'Sem acesso ao backoffice' })).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('[RF-BKO-ACESSO-003] C04 signs out of every device and client, this session included', async () => {
    const { answer, sent } = api();
    const { session } = await open('/account', answer);
    const signOut = vi.spyOn(session, 'signOut');
    await userEvent.click(await button('Sair de todos os aparelhos e clientes'));
    await userEvent.click(await button('Sair de todos'));
    await waitFor(() => expect(signOut).toHaveBeenCalledOnce());
    expect(sent.map(({ name }) => name)).toEqual(['AdminSignOutEverywhere', 'AdminSignOutEverywhere']);
  });
});

describe('own passkeys (RF-BKO-ACESSO-008)', () => {
  const OLD = passkey('pk_old', 'Chaves do iCloud', '2026-11-12T12:05:00.000Z');
  const NEW = passkey('pk_new', 'Chaves do iCloud', new Date().toISOString());
  const LATER = new Date(Date.now() + 5 * 60_000).toISOString();
  /** `recent`: whether the operator used the passkey just now. `refusal` answers the removal itself. */
  function passkeysApi({ items = [NEW, OLD], recent = true, refusal = undefined as Response | undefined } = {}) {
    let own = items;
    const sent: { readonly body: Record<string, unknown>; readonly key: string | null }[] = [];
    const others = api({ items: [PANEL] }).answer;
    const answer = (url: string, init?: RequestInit): Response => {
      if (url.includes('AdminListMyPasskeys')) return Response.json({ items: own });
      if (!url.includes('AdminRemoveMyPasskey')) return others(url, init);
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      sent.push({ body, key: new Headers(init?.headers).get('idempotency-key') });
      if (body.dryRun) return Response.json({ result: { confirmationId: 'conf-0001', expiresAt: LATER, recentPasskeyRequired: !recent } });
      if (refusal) return refusal;
      own = own.filter((p) => p.passkeyId !== body.passkeyId);
      return Response.json({ result: {} });
    };
    return { answer, sent };
  }
  const removals = () => screen.findAllByRole('button', { name: /^Remover: / });

  it('[RF-BKO-ACESSO-008] C01 goes to register another passkey, and says so on the way back only when there is one more', async () => {
    const { session } = await open('/account', passkeysApi({ items: [OLD] }).answer);
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue();
    await userEvent.click(await button('Cadastrar outra passkey'));
    await waitFor(() => expect(signIn).toHaveBeenCalledWith(expect.objectContaining({ addPasskey: true, returnTo: '/account?passkeys=1' })));
    cleanup();
    await open('/account?passkeys=1', passkeysApi().answer);
    expect(await screen.findByText('Passkey cadastrada.')).toBeTruthy();
    await expectAccessible();
    cleanup();
    await open('/account?passkeys=1', passkeysApi({ items: [OLD] }).answer);
    expect(await screen.findByText('Esta é a sua única passkey. Para trocar, cadastre a nova antes.')).toBeTruthy();
    expect(screen.queryByText('Passkey cadastrada.')).toBeNull();
  });

  it('[RF-BKO-ACESSO-008] C01 removes the lost one, told apart by the date, after asking', async () => {
    const { answer, sent } = passkeysApi();
    await open('/account', answer);
    const [, old] = await removals();
    expect(old!.getAttribute('aria-label')).toMatch(/^Remover: Chaves do iCloud, 12\/11\/2026, /);
    await userEvent.click(old!);
    const dialog = await screen.findByRole('alertdialog', { name: 'Remover a passkey Chaves do iCloud?' });
    expect(dialog.textContent).toMatch(/Cadastrada em 12\/11\/2026, .*Será pedida a sua passkey/);
    expect(sent).toEqual([]);
    await expectAccessible();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));
    expect(await screen.findByText('Passkey removida.')).toBeTruthy();
    expect(await screen.findByText('Esta é a sua única passkey. Para trocar, cadastre a nova antes.')).toBeTruthy();
    expect(sent.map(({ body }) => body)).toEqual([{ passkeyId: 'pk_old', dryRun: true }, { passkeyId: 'pk_old', confirmationId: 'conf-0001' }]);
    expect(sent[1]!.key).toBe('conf-0001');
  });

  it('[RF-BKO-ACESSO-008] C01 writes the date of a passkey registered today in full, in the middle of the sentence', async () => {
    await open('/account', passkeysApi({ items: [OLD, { ...OLD, passkeyId: 'pk_today', createdAt: new Date().toISOString() }] }).answer);
    const today = (await removals()).find((b) => b.getAttribute('aria-label')?.includes('hoje'));
    await userEvent.click(today!);
    expect((await screen.findByRole('alertdialog')).textContent).toContain(`Cadastrada em ${new Date().toLocaleDateString('pt-BR')}, `);
  });

  it('[RF-BKO-ACESSO-004] C01 asks for the passkey first, and removes when the operator comes back from it', async () => {
    const { answer, sent } = passkeysApi({ recent: false });
    const { session } = await open('/account', answer);
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue();
    await userEvent.click((await removals())[1]!);
    await userEvent.click(await button('Remover'));
    await waitFor(() => expect(signIn).toHaveBeenCalledWith(expect.objectContaining({ reauthenticate: true, returnTo: '/account?confirmed=conf-0001' })));
    expect(sent).toHaveLength(1);
    cleanup();
    await open('/account?confirmed=conf-0001', answer);
    expect(await screen.findByText('Passkey removida.')).toBeTruthy();
    expect(sent.map(({ body }) => body).at(-1)).toEqual({ passkeyId: 'pk_old', confirmationId: 'conf-0001' });
  });

  it('[RF-BKO-ACESSO-008] C04 A última passkey não sai: offers only to register another', async () => {
    await open('/account', passkeysApi({ items: [OLD] }).answer);
    expect(await screen.findByText('Esta é a sua única passkey. Para trocar, cadastre a nova antes.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Remover/ })).toBeNull();
    expect((await button('Cadastrar outra passkey') as HTMLButtonElement).disabled).toBe(false);
  });

  it('[RF-BKO-ACESSO-008] C04 says so when the API refuses the removal', async () => {
    await open('/account', passkeysApi({ refusal: problem(409, 'last_passkey') }).answer);
    await userEvent.click((await removals())[1]!);
    await userEvent.click(await button('Remover'));
    expect((await screen.findByRole('alert')).textContent).toBe('Não deu certo. Nada mudou. Tente de novo.');
  });
});

describe('clients of the team (RF-BKO-MCP-007)', () => {
  const REGISTERED = [
    { client: 'Claude Code', kind: 'mcp', redirect: 'http://localhost:8765/callback' },
    { client: 'Claude', kind: 'mcp', redirect: 'https://claude.ai/callback' },
  ];
  const TEAM = [PANEL, connection('con_rafa', 'Claude Code', 'mcp', { operatorId: 'op_2', operatorName: 'Rafa' }), CODE, connection('con_bia_2', 'Claude Code', 'mcp'), SCRIPT];
  /** `failing` is a connection the API does not manage to end. */
  function teamApi({ roles = ['platform-admin'] as Parameters<typeof operator>[0], failing = '' } = {}) {
    let items = TEAM;
    const ended: unknown[] = [];
    const answer = (url: string, init?: RequestInit): Response => {
      if (url.includes('AdminGetMyOperator')) return operator(roles);
      if (url.includes('AdminListOperators')) return Response.json({ items: [], nextCursor: null });
      // Two pages, so what is counted is the whole team.
      if (url.includes('AdminListConnectedClients')) {
        const second = url.includes('cursor=');
        return Response.json({ items: second ? items.slice(2) : items.slice(0, 2), registeredClients: REGISTERED, nextCursor: second ? null : 'page-2' });
      }
      const { connectionId, dryRun } = JSON.parse(String(init?.body)) as { connectionId: string; dryRun?: boolean };
      if (connectionId === failing) return problem(503, 'unavailable');
      if (dryRun) return Response.json({ result: { confirmationId: `conf_${connectionId}` } });
      ended.push(connectionId);
      items = items.filter((c) => c.connectionId !== connectionId);
      return Response.json({ result: {} });
    };
    return { answer, ended, recover: () => void (failing = '') };
  }

  it('[RF-BKO-MCP-007] C01 lists the clients that may ask for a sign-in and who is using each one', async () => {
    const { requests } = await open('/operators', teamApi().answer);
    await userEvent.click(await screen.findByRole('tab', { name: 'Clientes MCP e API' }));
    expect((await rowOf('Claude Code')).textContent).toBe('Claude CodeMCPhttp://localhost:8765/callback3 (Rafa, Bia)Revogar');
    expect((await rowOf('Claude')).textContent).toBe('ClaudeMCPhttps://claude.ai/callback0Revogar');
    // In use without being registered: it still has to be possible to end its access.
    expect((await rowOf('Script de importação')).textContent).toBe('Script de importaçãoAPI—1 (Bia)Revogar');
    expect(screen.queryByText('Painel')).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Revogar: Claude' }).disabled).toBe(true);
    expect(requests.filter((url) => url.includes('AdminListConnectedClients')).some((url) => url.includes('operatorId'))).toBe(false);
    await expectAccessible();
    await userEvent.click(screen.getByRole('tab', { name: 'Pessoas' }));
    expect(await screen.findByText('O que cada papel pode fazer')).toBeTruthy();
  });

  it('[RF-BKO-MCP-007] C02 revokes every sign-in open in that client, after asking, and no other', async () => {
    const { answer, ended } = teamApi();
    await open('/operators?tab=clients', answer);
    await userEvent.click(await button('Revogar: Claude Code'));
    expect(await screen.findByText('Desconectar Claude Code?')).toBeTruthy();
    expect(ended).toEqual([]);
    await userEvent.click(await button('Revogar'));
    expect(await screen.findByText('Claude Code foi desconectado.')).toBeTruthy();
    expect([...ended].sort()).toEqual(['con_bia_2', 'con_code', 'con_rafa']);
    await waitFor(async () => expect((await rowOf('Claude Code')).textContent).toContain('callback0'));
    expect((await rowOf('Script de importação')).textContent).toContain('1 (Bia)');
  });

  it('[RF-BKO-MCP-007] C02 says so when one sign-in could not be ended, and a new try ends it', async () => {
    const { answer, ended, recover } = teamApi({ failing: 'con_rafa' });
    await open('/operators?tab=clients', answer);
    await userEvent.click(await button('Revogar: Claude Code'));
    await userEvent.click(await button('Revogar'));
    expect(await screen.findByText('Não deu para confirmar se a mudança foi feita. Confira a lista antes de tentar de novo.')).toBeTruthy();
    expect([...ended].sort()).toEqual(['con_bia_2', 'con_code']);
    recover();
    await userEvent.click(await button('Revogar'));
    expect(await screen.findByText('Claude Code foi desconectado.')).toBeTruthy();
    expect(ended).toContain('con_rafa');
  });

  it('[RF-BKO-MCP-007] C01 keeps the tab from who does not manage the operators', async () => {
    const { requests } = await open('/operators?tab=clients', teamApi({ roles: ['support'] }).answer);
    expect(await screen.findByText('Seu papel não permite esta ação.')).toBeTruthy();
    expect(requests.some((url) => url.includes('AdminListConnectedClients'))).toBe(false);
  });
});
