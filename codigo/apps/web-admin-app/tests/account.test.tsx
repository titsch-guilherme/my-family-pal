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

/** `refusals` answers the steps of the commands, in order, before they start to work. */
function api({ items = [PANEL, CODE, SCRIPT], refusals = [] as Response[] } = {}) {
  let open = items;
  const sent: { readonly name: string; readonly body: Record<string, unknown> }[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    if (url.includes('AdminGetMyOperator')) return operator(['support']);
    if (url.includes('AdminListConnectedClients')) return Response.json({ items: open, registeredClients: [], nextCursor: null });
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
