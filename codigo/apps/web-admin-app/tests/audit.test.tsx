// @vitest-environment jsdom
// Trilha: the management API is the only simulated part.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRole } from '../src/modules/operator-access/index.ts';
import { expectAccessible, open, operator, problem } from './support.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const DAY = 24 * 60 * 60_000;
const FAMILY = { type: 'family', id: 'fam_1', label: 'Família de Guilherme' };
let seq = 0;
const event = (over: Record<string, unknown> = {}) => ({
  auditId: `aud_${++seq}`, at: new Date().toISOString(), operatorId: 'op_bia', operatorName: 'Bia', roles: ['support'], channel: 'web', client: 'web-admin-app',
  operation: 'AdminGetFamily', target: FAMILY, reason: { category: 'support', text: 'caso 4821' }, outcome: 'done', errorCode: null, correlationId: 'c', recentPasskey: false, changes: [], ...over,
});
const blocked = event({
  operatorId: 'op_rafa', operatorName: 'Rafa', roles: ['platform-admin'], channel: 'api', client: 'Script', operation: 'AdminBlockFamily',
  target: { type: 'family', id: 'fam_2', label: 'Família Souza' }, recentPasskey: true, changes: [{ field: 'status', before: 'active', after: 'blocked' }],
});

function api(roles: readonly OperatorRole[], answers: { readonly search?: (params: URLSearchParams) => Response; readonly exporting?: (body: Record<string, unknown>) => Response } = {}) {
  const searches: Record<string, string>[] = [];
  const exports: Record<string, unknown>[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const name = pathname.split('/').pop();
    if (name === 'AdminGetMyOperator') return operator(roles);
    if (name === 'AdminListOperators') return Response.json({ items: [{ operatorId: 'op_rafa', name: 'Rafa' }, { operatorId: 'op_caio', name: 'Caio' }], nextCursor: null });
    if (name === 'AdminExportAuditLog') {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      exports.push(body);
      const given = answers.exporting?.(body);
      if (given) return given;
      if (body['dryRun']) return Response.json({ result: { confirmationId: 'conf-0001', expiresAt: new Date(Date.now() + 300_000).toISOString(), recentPasskeyRequired: false } });
      return Response.json({ result: { events: 2, download: { url: 'https://files.example/trilha.csv', fileName: 'trilha.csv', expiresAt: new Date().toISOString() } } });
    }
    searches.push(Object.fromEntries(searchParams));
    return answers.search?.(searchParams) ?? Response.json({ items: searchParams.get('targetId') === 'fam_1' ? [event()] : [event(), blocked], nextCursor: null });
  };
  return { answer, searches, exports };
}
const table = (caption: string) => screen.findByRole('table', { name: caption });
const openEvent = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const factsOf = (title: string) => (screen.getByRole('heading', { name: title }).parentElement as HTMLElement).textContent;

describe('the audit trail', () => {
  it('[RF-BKO-AUDIT-002] C01 Filtros: by family and by the last 30 days, of every operator and channel', async () => {
    const { answer, searches } = api(['platform-admin']);
    await open('/audit', answer);
    const first = await table('2 eventos nos últimos 7 dias');
    expect(within(first).getAllByRole('row').slice(1).map((r) => r.textContent)).toEqual([
      expect.stringMatching(/^hoje, \d\d:\d\dBiawebAbriu a fichaFamília de Guilhermecaso 4821$/),
      expect.stringMatching(/^hoje, \d\d:\d\dRafaAPIBloqueou famíliaFamília Souzacaso 4821$/),
    ]);
    await userEvent.type(screen.getByRole('combobox', { name: 'Alvo' }), 'família de guilherme');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Período' }), 'Últimos 30 dias');
    expect(within(await table('1 eventos: Família de Guilherme')).getAllByRole('row')).toHaveLength(2);
    const { from, to, ...rest } = searches.at(-1)!;
    expect(rest).toEqual({ targetId: 'fam_1' });
    expect(Date.parse(to!) - Date.parse(from!)).toBe(30 * DAY);
    // Typing the name of the family never searched for a part of it.
    expect(searches).toHaveLength(3);
    await expectAccessible();
  });

  it('[RF-BKO-AUDIT-002] C01 Filtros: by operator, channel, only the actions and an identifier typed by hand', async () => {
    const { answer, searches } = api(['platform-admin']);
    await open('/audit', answer);
    await table('2 eventos nos últimos 7 dias');
    const operators = screen.getByRole('combobox', { name: 'Operador' });
    // Also who has no event among those on screen.
    await waitFor(() => expect(within(operators).getAllByRole('option').map((o) => o.textContent)).toEqual(['Todos', 'Rafa', 'Caio', 'Bia']));
    await userEvent.selectOptions(operators, 'Caio');
    await userEvent.click(screen.getByRole('button', { name: 'MCP' }));
    await userEvent.click(screen.getByRole('button', { name: 'Só ações' }));
    await userEvent.type(screen.getByRole('combobox', { name: 'Alvo' }), ' usr_9{Enter}');
    await waitFor(() => expect(searches.at(-1)).toMatchObject({ operatorId: 'op_caio', channel: 'mcp', onlyActions: 'true', targetId: 'usr_9' }));
    await userEvent.click(screen.getByRole('button', { name: 'Todos os canais' }));
    await userEvent.click(screen.getByRole('button', { name: 'Só ações' }));
    await userEvent.clear(screen.getByRole('combobox', { name: 'Alvo' }));
    await userEvent.selectOptions(operators, 'Todos');
    expect(screen.getByRole('button', { name: 'Todos os canais' }).getAttribute('aria-pressed')).toBe('true');
    await table('2 eventos nos últimos 7 dias');
  });

  it('[RF-BKO-AUDIT-002] C01 Filtros: tells apart two targets with the same name', async () => {
    const [one, two] = ['usr_1', 'usr_2'].map((id) => event({ target: { type: 'user', id, label: 'Marina' } }));
    const search = (params: URLSearchParams) => Response.json({ items: [one, two].filter((e) => !params.get('targetId') || e!.target.id === params.get('targetId')), nextCursor: null });
    const { answer, searches } = api(['platform-admin'], { search });
    await open('/audit', answer);
    await table('2 eventos nos últimos 7 dias');
    const field = screen.getByRole('combobox', { name: 'Alvo' });
    const offered = [...document.querySelectorAll('datalist option')].map((o) => (o as HTMLOptionElement).value);
    expect(offered).toEqual(['Marina · usr_1', 'Marina · usr_2']);
    await userEvent.type(field, 'Marina · usr_2{Enter}');
    await table('1 eventos: Marina · usr_2');
    expect(searches.at(-1)).toMatchObject({ targetId: 'usr_2' });
  });

  it('shows everything the trail keeps of the chosen event', async () => {
    await open('/audit', api(['platform-admin']).answer);
    await table('2 eventos nos últimos 7 dias');
    expect(factsOf('Abriu a ficha')).toContain('Bia (Suporte)Canalweb');
    await openEvent('Bloqueou família');
    expect(factsOf('Bloqueou família')).toMatch(/hoje, \d\d:\d\d:\d\dOperadorRafa \(Administrador da plataforma\), passkey confirmadaCanalAPI · cliente ScriptAlvoFamília Souza · fam_2Motivocaso 4821AntesactiveDepoisblockedResultadookId/);
  });

  it('[RF-BKO-AUDIT-001] C01 Ação pelo frontend: shows who, the channel, the action, the target, why, when and the result', async () => {
    const block = event({ operation: 'AdminBlockUser', target: { type: 'user', id: 'usr_M4R1', label: 'Marina' }, reason: { category: 'abuse', text: 'caso 4830' }, changes: [{ field: 'status', before: 'active', after: 'blocked' }] });
    await open('/audit', api(['platform-admin'], { search: () => Response.json({ items: [block], nextCursor: null }) }).answer);
    await table('1 eventos nos últimos 7 dias');
    expect(factsOf('Bloqueou conta')).toMatch(/hoje, \d\d:\d\d:\d\dOperadorBia \(Suporte\)Canalweb.*AlvoMarina · usr_M4R1Motivocaso 4830.*Resultadook/);
  });

  it('[RF-BKO-AUDIT-001] C03 Revelação: shows which groups were revealed and that they are of a dependent, named by the id only', async () => {
    const reveal = event({
      operation: 'AdminRevealSensitiveData', target: { type: 'member', id: 'mem_L1A', label: null },
      changes: [{ field: 'revealedData', before: null, after: ['macroTargets', 'workoutHistory'] }, { field: 'dependentData', before: null, after: true }],
    });
    await open('/audit', api(['platform-admin'], { search: () => Response.json({ items: [reveal], nextCursor: null }) }).answer);
    await table('1 eventos nos últimos 7 dias');
    const facts = factsOf('Revelou dados sensíveis');
    expect(facts).toContain('Alvomem_L1A');
    expect(facts).toMatch(/macroTargets.*workoutHistory/);
    expect(facts).toMatch(/dependent/);
  });

  it('tells what was refused or never ended, and shows an operation without a text by its name', async () => {
    const items = [
      event({ operation: 'AdminBlockFamily', outcome: 'refused', errorCode: 'role_not_allowed' }),
      event({ operation: 'AdminRemoveMember', outcome: 'failed', errorCode: 'outcome-unknown' }),
      event({ operation: 'AdminDoSomethingNew', target: { type: 'none', id: null, label: null }, reason: null }),
    ];
    await open('/audit', api(['read-only'], { search: () => Response.json({ items, nextCursor: null }) }).answer);
    const rows = within(await table('3 eventos nos últimos 7 dias')).getAllByRole('row').map((r) => r.textContent);
    expect(rows[1]).toContain('Bloqueou famíliarecusada (role_not_allowed)');
    expect(rows[2]).toContain('Removeu membronão concluída (outcome-unknown)');
    expect(rows[3]).toContain('AdminDoSomethingNew——');
  });

  it('[RF-BKO-AUDIT-002] C02 Próprias ações: support and curator have no operator filter nor export; reading has the filter', async () => {
    for (const role of ['support', 'catalog-curator'] as const) {
      await open('/audit', api([role]).answer);
      await table('2 eventos nos últimos 7 dias');
      expect(screen.queryByRole('combobox', { name: 'Operador' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Exportar' })).toBeNull();
      cleanup();
    }
    const { requests } = await open('/audit', api(['read-only']).answer);
    await table('2 eventos nos últimos 7 dias');
    expect(within(screen.getByRole('combobox', { name: 'Operador' })).getAllByRole('option').map((o) => o.textContent)).toEqual(['Todos', 'Bia', 'Rafa']);
    expect(screen.queryByRole('button', { name: 'Exportar' })).toBeNull();
    expect(requests.some((r) => r.includes('AdminListOperators'))).toBe(false);
  });

  it('goes on to the next page, and keeps what was read when one fails', async () => {
    let fail = true;
    const search = (params: URLSearchParams) => {
      if (!params.get('cursor')) return Response.json({ items: [event()], nextCursor: 'next' });
      return fail ? problem(500, 'internal') : Response.json({ items: [blocked], nextCursor: null });
    };
    await open('/audit', api(['platform-admin'], { search }).answer);
    await table('1+ eventos nos últimos 7 dias');
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));
    const again = await screen.findByRole('button', { name: 'Tentar de novo' });
    await table('1+ eventos nos últimos 7 dias');
    fail = false;
    await userEvent.click(again);
    await table('2 eventos nos últimos 7 dias');
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).toBeNull();
  });

  it('tells when nothing was found and when it could not be read', async () => {
    let answer = () => problem(500, 'internal');
    await open('/audit', api(['platform-admin'], { search: () => answer() }).answer);
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar');
    answer = () => Response.json({ items: [], nextCursor: null });
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Nenhum evento neste filtro.')).toBeTruthy();
  });
});

describe('exporting the trail', () => {
  const ask = async () => {
    await table('2 eventos nos últimos 7 dias');
    await userEvent.click(screen.getByRole('button', { name: 'Exportar' }));
    return within(screen.getByRole('dialog', { name: 'Exportar a trilha' }));
  };

  it('[RF-BKO-AUDIT-002] C03 Exportar para o titular: asks for a reason, repeats the same filter in both steps and downloads the file', async () => {
    const { answer, exports } = api(['platform-admin']);
    const clicked: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this.href);
    });
    await open('/audit', answer);
    await userEvent.type(await screen.findByRole('combobox', { name: 'Alvo' }), 'usr_9{Enter}');
    await table('2 eventos: usr_9');
    await userEvent.click(screen.getByRole('button', { name: 'Exportar' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Exportar a trilha' }));
    expect(dialog.getByText('Gera um CSV com os 2 eventos do filtro atual (usr_9 · Últimos 7 dias · Todos os canais). A exportação também entra na trilha.')).toBeTruthy();
    await expectAccessible();
    await userEvent.click(dialog.getByRole('button', { name: 'Exportar CSV' }));
    expect(exports).toEqual([]);
    await userEvent.selectOptions(dialog.getByRole('combobox', { name: 'Tipo de motivo' }), 'Privacidade');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Pedido 42');
    await userEvent.click(dialog.getByRole('button', { name: 'Exportar CSV' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(clicked).toEqual(['https://files.example/trilha.csv']);
    const [preview, execution] = exports as [Record<string, unknown>, Record<string, unknown>];
    expect(preview).toMatchObject({ dryRun: true, reason: { category: 'privacy', text: 'Pedido 42' }, filter: { targetId: 'usr_9' } });
    expect(execution).toEqual({ filter: preview['filter'], reason: preview['reason'], confirmationId: 'conf-0001' });
  });

  it('[RF-BKO-ACESSO-008] C02 closes the dashboard when a command that keeps the dialog open is the first to be refused', async () => {
    let over = false;
    const { answer } = api(['platform-admin']);
    await open('/audit', (url, init) => (over ? problem(403, 'operator_inactive') : answer(url, init)));
    const dialog = await ask();
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Pedido 42');
    over = true;
    await userEvent.click(dialog.getByRole('button', { name: 'Exportar CSV' }));
    expect(await screen.findByRole('heading', { name: 'Sem acesso ao backoffice' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('explains a refusal and keeps the dialog', async () => {
    let refusal = problem(422, 'export_too_large');
    await open('/audit', api(['platform-admin'], { exporting: () => refusal.clone() }).answer);
    const dialog = await ask();
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Auditoria');
    await userEvent.click(dialog.getByRole('button', { name: 'Exportar CSV' }));
    expect((await dialog.findByRole('alert')).textContent).toContain('O arquivo teria mais de 50.000 eventos');
    refusal = problem(500, 'internal');
    await userEvent.click(dialog.getByRole('button', { name: 'Exportar CSV' }));
    expect(await dialog.findByText('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
  });
});
