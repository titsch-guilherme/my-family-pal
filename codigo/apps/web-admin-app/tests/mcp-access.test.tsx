// @vitest-environment jsdom
// The access of the members to the MCP: the card in the record of a person and the tab of the assistant usage. The
// management API is the only simulated part.
import { createDevSessionProvider } from '@mfp/web-auth/local';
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
  sessionStorage.clear();
});

const REASON = { category: 'support', text: 'caso 4821' };
const FAMILY = { familyId: 'fam_g', familyName: 'Família de Guilherme' };
const change = (at: string, over: Record<string, unknown> = {}) => ({ at, change: 'granted', cause: 'operator', by: 'Rafa', reason: { category: 'other', text: 'Teste com a equipe' }, channel: 'web', ...over });
const off = (id: string, memberName: string) => ({ ...FAMILY, memberId: `m_${id}`, userId: `usr_${id}`, memberName, status: 'not_granted', grantedBy: null, grantedAt: null, lastUsedAt: null, connectedClients: 0, history: [] as object[] });
const on = (id: string, memberName: string, over: Record<string, unknown> = {}) => ({ ...off(id, memberName), status: 'granted', grantedBy: 'Rafa', grantedAt: '2026-12-05T10:55:00-03:00', history: [change('2026-12-05T10:55:00-03:00')], ...over });
type Member = ReturnType<typeof off> | ReturnType<typeof on>;

interface Options {
  readonly members?: readonly Member[];
  readonly role?: 'member' | 'dependent';
  readonly status?: 'active' | 'blocked';
  readonly passkeyAsked?: boolean;
  readonly refuse?: () => Response;
  /** Answers instead of the list. */
  readonly list?: (params: URLSearchParams) => Response;
}

function api(options: Options = {}) {
  let members = options.members ?? [off('g', 'Guilherme'), off('m', 'Marina')];
  const calls: { readonly name: string; readonly body: Record<string, unknown>; readonly key: string | null }[] = [];
  const lists: Record<string, string>[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const name = pathname.split('/').pop()!;
    if (name === 'AdminGetUser') {
      const member = members.find(({ userId }) => userId === searchParams.get('userId'));
      return Response.json({
        userId: searchParams.get('userId'), name: member?.memberName ?? 'Lia', email: 'pessoa@example.test', loginProviders: ['google'], createdAt: null, lastAccessAt: null, status: options.status ?? 'active', block: null, locale: 'pt-BR',
        unitSystem: 'metric', family: { familyId: FAMILY.familyId, name: FAMILY.familyName, role: options.role ?? 'member', joinedAt: '2026-12-02T18:00:00-03:00' }, sessions: [], openPrivacyRequests: [],
      });
    }
    if (name === 'AdminGetFamily') {
      return Response.json({
        familyId: FAMILY.familyId, name: FAMILY.familyName, createdAt: null, status: 'active', block: null, hasActiveAdmin: true, invites: [],
        members: members.map((m) => ({ memberId: m.memberId, displayName: m.memberName, role: 'member', status: 'active', accountStatus: 'active', userId: m.userId, email: null, guardians: [], lastAccessAt: null })),
      });
    }
    if (name === 'AdminListMemberMcpAccess') {
      lists.push(Object.fromEntries(searchParams));
      if (options.list) return options.list(searchParams);
      const [userId, memberId] = [searchParams.get('userId'), searchParams.get('memberId')];
      if (userId || memberId) return Response.json({ items: members.filter((m) => m.userId === userId || m.memberId === memberId), nextCursor: null });
      return Response.json({ items: members.filter(({ status }) => status === 'granted').map(({ history: _, ...m }) => m), nextCursor: null });
    }
    if (!/McpAccess$/.test(name)) return problem(404, 'not_found');
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    calls.push({ name, body, key: new Headers(init?.headers).get('idempotency-key') });
    if (body['dryRun']) {
      return Response.json({ result: { effect: '', target: '', counts: {}, confirmationId: 'conf-1', expiresAt: new Date(Date.now() + 300_000).toISOString(), recentPasskeyRequired: options.passkeyAsked ?? false } });
    }
    if (options.refuse) return options.refuse();
    const granting = name === 'AdminGrantMemberMcpAccess';
    members = members.map((m) => (m.memberId === body['memberId'] ? (granting ? on(m.userId.slice(4), m.memberName) : off(m.userId.slice(4), m.memberName)) : m));
    return Response.json({ result: granting ? { grantedAt: new Date().toISOString() } : { disconnectedClients: 1 } });
  };
  return { answer, calls, lists };
}

type Answer = ReturnType<typeof api>['answer'];
const signedIn = (answer: Answer, role: OperatorRole) => (url: string, init?: RequestInit) => (url.includes('AdminGetMyOperator') ? operator([role], { name: role === 'support' ? 'Bia' : 'Rafa' }) : answer(url, init));
async function giveReason() {
  const asked = within(await screen.findByRole('dialog', { name: 'Por que abrir esta ficha?' }));
  await userEvent.type(asked.getByRole('textbox', { name: 'Motivo' }), REASON.text);
  await userEvent.click(asked.getByRole('button', { name: 'Abrir ficha' }));
}
async function openRecord(answer: Answer, { role = 'platform-admin' as OperatorRole, path = '/families/users/usr_g', session = createDevSessionProvider() } = {}) {
  const opened = await open(path, signedIn(answer, role), session);
  await giveReason();
  return opened;
}
const card = async () => (await screen.findByRole('heading', { name: 'Acesso ao MCP' })).closest('section')!;
const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));
const confirmIn = async (title: string) => userEvent.click(within(await screen.findByRole('dialog', { name: title })).getByRole('button', { name: 'Confirmar' }));
const rows = (table: HTMLElement) => within(table).getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));

describe('granting the access', () => {
  it('[RF-BKO-MCPMEM-001] C01 Liberar: with the reason and the passkey, and the record shows since when and who granted it', async () => {
    const { answer, calls } = api({ passkeyAsked: true });
    const session = createDevSessionProvider();
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue(undefined);
    await openRecord(answer, { session });
    expect((await card()).textContent).toContain('MCP não liberado');
    await press('Liberar MCP');
    const panel = await screen.findByRole('dialog', { name: 'Liberar o MCP para Guilherme?' });
    expect(panel.textContent).toContain('Esse cliente recebe os dados que a pessoa consultar, inclusive os de saúde.');
    expect(panel.textContent).toContain('Será pedida a sua passkey');
    await expectAccessible();
    await confirmIn('Liberar o MCP para Guilherme?');
    await waitFor(() => expect(signIn).toHaveBeenCalledWith(expect.objectContaining({ returnTo: '/families/users/usr_g?confirmed=conf-1', reauthenticate: true })));
    expect(calls).toHaveLength(1);

    cleanup();
    // The reason of the record crossed the sign-in too: nothing is asked again (RN-BKO-VISAO-002).
    await open('/families/users/usr_g?confirmed=conf-1', signedIn(answer, 'platform-admin'), createDevSessionProvider());
    expect(await screen.findByText('MCP liberado para Guilherme.')).toBeTruthy();
    expect(sessionStorage.getItem('mfp.admin.kept-reason')).toBeNull();
    expect((await card()).textContent).toMatch(/MCP liberadoLiberado em\d\d\/\d\d\/\d{4}, \d\d:\d\dPorRafaMotivocaso 4821Último usoainda não usouClientes conectadosnenhum/);
    const body = { familyId: 'fam_g', memberId: 'm_g', reason: REASON };
    expect(calls).toEqual([
      { name: 'AdminGrantMemberMcpAccess', body: { ...body, dryRun: true }, key: expect.any(String) },
      { name: 'AdminGrantMemberMcpAccess', body: { ...body, confirmationId: 'conf-1' }, key: 'conf-1' },
    ]);
  });

  it('[RF-BKO-VISAO-002] C02 asks for the reason again when another operator comes back from the sign-in', async () => {
    const { answer } = api({ passkeyAsked: true });
    const session = createDevSessionProvider();
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue(undefined);
    await openRecord(answer, { session });
    await press('Liberar MCP');
    await confirmIn('Liberar o MCP para Guilherme?');
    await waitFor(() => expect(signIn).toHaveBeenCalled());
    cleanup();
    await open('/families/users/usr_g', (url, init) => (url.includes('AdminGetMyOperator') ? operator(['platform-admin'], { operatorId: 'op_2' }) : answer(url, init)), createDevSessionProvider());
    expect(await screen.findByRole('dialog', { name: 'Por que abrir esta ficha?' })).toBeTruthy();
    expect(sessionStorage.getItem('mfp.admin.kept-reason')).toBeNull();
  });

  it('[RF-BKO-MCPMEM-001] C01 Liberar: shows the change even while the list of the service is still behind', async () => {
    const behind = off('g', 'Guilherme');
    const { answer } = api({ list: () => Response.json({ items: [behind], nextCursor: null }) });
    await openRecord(answer);
    await press('Liberar MCP');
    await confirmIn('Liberar o MCP para Guilherme?');
    expect(await screen.findByText('MCP liberado para Guilherme.')).toBeTruthy();
    expect(within(await card()).getByRole('button', { name: 'Retirar MCP' })).toBeTruthy();
  });

  it('[RF-BKO-MCPMEM-001] C02 Só aquele membro: the others of the family stay without it', async () => {
    const { answer, calls } = api();
    await openRecord(answer);
    await press('Liberar MCP');
    await confirmIn('Liberar o MCP para Guilherme?');
    await screen.findByText('MCP liberado para Guilherme.');
    expect(calls.map(({ body }) => body['memberId'])).toEqual(['m_g', 'm_g']);
    cleanup();
    await openRecord(answer, { path: '/families/users/usr_m' });
    expect((await card()).textContent).toContain('MCP não liberado');
    expect((await card()).textContent).toContain('Vale só para Marina, não para a família.');
  });

  it('[RF-BKO-MCPMEM-001] C03 Sem liberação em grupo: the record of the family has no way to grant it', async () => {
    await openRecord(api().answer, { path: '/families/fam_g' });
    await screen.findByRole('heading', { name: 'Família de Guilherme' });
    expect(screen.queryByText(/MCP/)).toBeNull();
  });

  it('[RF-BKO-MCPMEM-001] C04 Dependente: the action is off, and says that it is only for adults', async () => {
    await openRecord(api({ members: [], role: 'dependent' }).answer, { path: '/families/users/usr_l' });
    const grant = within(await card()).getByRole('button', { name: 'Liberar MCP', description: 'Só adultos podem usar o MCP' });
    expect((grant as HTMLButtonElement).disabled).toBe(true);
    await expectAccessible();
  });

  it('[RF-BKO-MCPMEM-001] C04 a blocked account can only lose the access', async () => {
    await openRecord(api({ status: 'blocked' }).answer);
    expect(within(await card()).queryByRole('button')).toBeNull();
  });

  it('[RF-BKO-MCPMEM-001] C05 Suporte não libera: sees the access, without the buttons', async () => {
    await openRecord(api({ members: [on('g', 'Guilherme', { connectedClients: 2 })] }).answer, { role: 'support' });
    expect((await card()).textContent).toContain('MCP liberadoLiberado em05/12/2026');
    expect((await card()).textContent).toContain('Clientes conectados2');
    expect(within(await card()).queryByRole('button')).toBeNull();
    expect(within(await card()).getByRole('link', { name: 'Ver histórico' }).getAttribute('href')).toBe('/assistant-monitoring/mcp/m_g');
  });

  it('[RF-BKO-MCPMEM-001] C06 Trilha: the audit trail shows the member, the reason, the operator, the channel and the time', async () => {
    const event = {
      auditId: 'aud_1', at: new Date().toISOString(), operatorId: 'op_rafa', operatorName: 'Rafa', roles: ['platform-admin'], channel: 'web', client: 'web-admin-app', operation: 'AdminGrantMemberMcpAccess',
      target: { type: 'member', id: 'm_g', label: 'Guilherme' }, reason: REASON, outcome: 'done', errorCode: null, correlationId: 'c', recentPasskey: true, changes: [{ field: 'mcpAccess', before: 'not_granted', after: 'granted' }],
    };
    await open('/audit', signedIn((url) => Response.json({ items: url.includes('AdminListOperators') ? [] : [event], nextCursor: null }), 'platform-admin'));
    const facts = (await screen.findByRole('heading', { name: 'Liberou o acesso ao MCP' })).parentElement!.textContent;
    expect(facts).toMatch(/hoje, \d\d:\d\d:\d\dOperadorRafa \(Administrador da plataforma\), passkey confirmadaCanalweb.*AlvoGuilherme · m_gMotivocaso 4821/);
  });

  it('asks for the reason, and keeps the panel open to say why it was not done', async () => {
    const { answer, calls } = api({ refuse: () => problem(409, 'mcp-access-already-granted') });
    await openRecord(answer);
    await press('Liberar MCP');
    const reason = within(await screen.findByRole('dialog')).getByRole('textbox', { name: 'Motivo' });
    await userEvent.clear(reason);
    await press('Confirmar');
    expect((await screen.findByRole('alert')).textContent).toBe('Informe o motivo.');
    expect(calls).toEqual([]);
    await userEvent.type(reason, 'caso 1');
    await press('Confirmar');
    expect(await screen.findByText('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('revoking the access', () => {
  it('[RF-BKO-MCPMEM-002] C01 Retirar: with the reason and the confirmation, and no passkey', async () => {
    const { answer, calls } = api({ members: [on('g', 'Guilherme', { connectedClients: 1 })] });
    await openRecord(answer);
    await press('Retirar MCP');
    const panel = await screen.findByRole('dialog', { name: 'Retirar o MCP de Guilherme?' });
    expect(panel.textContent).toContain('Os clientes de IA conectados param na próxima chamada.');
    expect(panel.textContent).not.toContain('passkey');
    const reason = within(panel).getByRole('textbox', { name: 'Motivo' });
    await userEvent.clear(reason);
    await userEvent.type(reason, 'caso 4900');
    await confirmIn('Retirar o MCP de Guilherme?');
    expect(await screen.findByText('MCP retirado de Guilherme.')).toBeTruthy();
    expect((await card()).textContent).toContain('MCP não liberado');
    expect(calls.at(-1)).toEqual({ name: 'AdminRevokeMemberMcpAccess', body: { familyId: 'fam_g', memberId: 'm_g', reason: { category: 'support', text: 'caso 4900' }, confirmationId: 'conf-1' }, key: 'conf-1' });
  });

  it('[RF-BKO-MCPMEM-002] C02 Liberar de novo: starts with no client connected', async () => {
    await openRecord(api({ members: [on('g', 'Guilherme', { connectedClients: 1, lastUsedAt: '2026-12-06T10:00:00-03:00' })] }).answer);
    expect((await card()).textContent).toContain('Clientes conectados1');
    await press('Retirar MCP');
    expect((await screen.findByRole('dialog')).textContent).toContain('Para usar de novo, é preciso liberar e conectar outra vez.');
    await confirmIn('Retirar o MCP de Guilherme?');
    await press('Liberar MCP');
    await confirmIn('Liberar o MCP para Guilherme?');
    await waitFor(async () => expect((await card()).textContent).toContain('Último usoainda não usouClientes conectadosnenhum'));
  });
});

describe('who has the access', () => {
  const GRANTED = [on('g', 'Guilherme', { lastUsedAt: '2026-12-07T12:40:00-03:00', connectedClients: 1 }), on('p', 'Paula', { familyId: 'fam_a', familyName: 'Família Andrade' }), off('m', 'Marina')];
  const TAB = '/assistant-monitoring/mcp';

  it('[RF-BKO-MCPMEM-003] C01 Lista: each member, the family, who granted it, when and the last use', async () => {
    await open(TAB, signedIn(api({ members: GRANTED }).answer, 'support'));
    expect(rows(await screen.findByRole('table', { name: 'Membros com o MCP liberado (2)' }))).toEqual([
      ['Guilherme', 'Família de Guilherme', 'Rafa', '05/12/2026', '07/12/2026'],
      ['Paula', 'Família Andrade', 'Rafa', '05/12/2026', 'ainda não usou'],
    ]);
    expect(screen.getByRole('tab', { name: 'Acesso ao MCP' }).getAttribute('aria-selected')).toBe('true');
    await expectAccessible();
  });

  it('[RF-BKO-MCPMEM-003] C01 Lista: goes on to the next page, and does not claim a total before the last', async () => {
    const { answer, lists } = api({ list: (params) => Response.json(params.get('cursor') ? { items: [GRANTED[1]], nextCursor: null } : { items: [GRANTED[0]], nextCursor: 'c2' }) });
    await open(TAB, signedIn(answer, 'support'));
    await screen.findByRole('table', { name: 'Membros com o MCP liberado (1+)' });
    await press('Mostrar mais');
    expect(rows(await screen.findByRole('table', { name: 'Membros com o MCP liberado (2)' }))).toHaveLength(2);
    expect(lists).toEqual([{}, { cursor: 'c2' }]);
  });

  it('[RF-BKO-MCPMEM-003] C02 Sem conteúdo: shows nothing of what the member asked for, even if the API sent more', async () => {
    await open(TAB, signedIn(api({ members: [on('g', 'Guilherme', { lastTool: 'peso de hoje', email: 'g@example.test' })] }).answer, 'support'));
    const table = await screen.findByRole('table');
    expect(table.textContent).not.toMatch(/peso|@/);
    expect(screen.getByText(/^Só o acesso e o último uso\./)).toBeTruthy();
  });

  it('[RF-BKO-MCPMEM-003] C03 Histórico de um membro: what was granted and revoked, with the reasons', async () => {
    const history = [
      change('2026-12-05T10:55:00-03:00'),
      change('2026-12-04T18:20:00-03:00', { change: 'revoked', cause: 'user-blocked', by: null, reason: null, channel: null }),
      change('2026-12-03T09:10:00-03:00', { reason: { category: 'support', text: 'caso 4790' }, channel: 'mcp' }),
    ];
    const { answer, lists } = api({ members: [on('g', 'Guilherme', { history })] });
    await open(TAB, signedIn(answer, 'support'));
    await userEvent.click(await screen.findByRole('link', { name: 'Guilherme' }));
    expect(rows(await screen.findByRole('table', { name: 'Acesso de Guilherme ao MCP' })).map(([at, ...rest]) => [at!.slice(0, 10), ...rest])).toEqual([
      ['05/12/2026', 'Liberado', 'Teste com a equipe', 'Rafa', 'web'],
      ['04/12/2026', 'Retirado', 'Conta bloqueada', 'sistema', '—'],
      ['03/12/2026', 'Liberado', 'caso 4790', 'Rafa', 'MCP'],
    ]);
    expect(lists.at(-1)).toEqual({ memberId: 'm_g' });
    expect(screen.getByRole('link', { name: 'Abrir a ficha de Guilherme' }).getAttribute('href')).toBe('/families/users/usr_g');
    await expectAccessible();
    await press('Voltar à lista');
    expect(await screen.findByRole('table', { name: 'Membros com o MCP liberado (1)' })).toBeTruthy();
  });

  it('[RF-BKO-MCPMEM-003] C04 Ninguém liberado: says so, with the way to search for a member', async () => {
    await open(TAB, signedIn(api().answer, 'support'));
    expect(await screen.findByText('Nenhum membro liberado')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Buscar um membro' }).getAttribute('href')).toBe('/families');
    await expectAccessible();
  });

  it('goes back to the list from a member who is no longer there, and offers to try again when it does not load', async () => {
    await open(`${TAB}/m_x`, signedIn(api().answer, 'support'));
    expect(await screen.findByText('Nenhum membro liberado')).toBeTruthy();
    cleanup();
    await open(TAB, signedIn(api({ list: () => problem(500, 'internal') }).answer, 'support'));
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar. Tente de novo.');
  });

  it('[RF-BKO-MCPMEM-003] C01 a curator does not see it', async () => {
    const { answer, lists } = api({ members: GRANTED });
    await open(TAB, signedIn(answer, 'catalog-curator'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(lists).toEqual([]);
  });
});
