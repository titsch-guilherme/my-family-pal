// @vitest-environment jsdom
// Search and records of users and families (RF-BKO-VISAO) with a simulated management API.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createReasonBook } from '../src/modules/users-families/domain/reason.ts';
import { expectAccessible, open, operator, problem } from './support.tsx';

const GUILHERME = {
  kind: 'user',
  id: 'usr_GU1L',
  name: 'Guilherme',
  email: 'guilherme@exemplo.com',
  familyId: 'fam_7Q2K',
  familyName: 'Família de Guilherme',
  familyRole: 'admin',
  createdAt: '2026-12-02T12:00:00Z',
  status: 'active',
  lastAccessAt: '2026-11-20T12:00:00Z',
};
const FAMILY = { kind: 'family', id: 'fam_7Q2K', name: 'Família de Guilherme', memberCount: 5, createdAt: '2026-12-02T12:00:00Z', status: 'active', lastAccessAt: null };

const decode = (header: string | null) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(header!.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))));

interface Search {
  readonly url: URL;
  readonly params: { readonly term: string };
}

/** Opens the search; `answer` gives each page. */
async function openSearch(answer: (search: Search) => unknown, roles: Parameters<typeof operator>[0] = ['support']) {
  const searches: Search[] = [];
  const { requests } = await open('/families', (url, init) => {
    if (!url.includes('AdminSearchAccounts')) return operator(roles);
    const search = { url: new URL(url, 'http://localhost'), params: decode(new Headers(init?.headers).get('x-mfp-admin-params')) };
    searches.push(search);
    const result = answer(search);
    return result instanceof Response ? result : Response.json(result);
  });
  await screen.findByRole('heading', { level: 1, name: 'Busca' });
  return { searches, requests };
}

const page = (items: readonly unknown[], nextCursor: string | null = null) => ({ items, nextCursor });
const search = (term: string) => userEvent.type(screen.getByRole('searchbox'), `${term}{Enter}`);
const rows = async () => within(await screen.findByRole('table')).getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));

beforeEach(() => void (document.documentElement.lang = 'pt-BR'));
afterEach(cleanup);

describe('Busca', () => {
  it('[RF-BKO-VISAO-001] C01 finds the account by e-mail, with the family, the role and the status', async () => {
    const { searches } = await openSearch(() => page([GUILHERME]));
    expect(screen.getByText('Busque um usuário ou uma família')).toBeTruthy();
    await search('guilherme@exemplo.com');
    expect(await rows()).toEqual([['Guilhermeguilherme@exemplo.com', 'Usuário', 'Família de Guilherme', 'Administrador', 'Ativo', '20/11/2026']]);
    expect(searches.map((s) => s.params)).toEqual([{ term: 'guilherme@exemplo.com' }]);
    expect(screen.getByRole('link', { name: 'Guilherme' }).getAttribute('href')).toBe('/families/users/usr_GU1L');
    await expectAccessible();
  });

  it('[RF-BKO-VISAO-001] C02 finds by name, filters, and loads the next page', async () => {
    const { searches } = await openSearch(({ url }) => (url.searchParams.get('cursor') ? page([GUILHERME]) : page([FAMILY, { ...FAMILY, id: 'fam_B', status: 'blocked', createdAt: null }], 'next')));
    await search('Família');
    expect((await rows()).map((r) => [r[0], r[3], r[4], r[5]])).toEqual([
      ['Família de Guilhermefam_7Q2K · criada em 02/12/2026', '5 membros', 'Ativa', '—'],
      ['Família de Guilhermefam_B', '5 membros', 'Bloqueada', '—'],
    ]);
    expect(screen.getByText('2+ resultados para "Família"')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));
    expect(await screen.findByText('3 resultados para "Família"')).toBeTruthy();
    expect(screen.getByText('Página 2 de 2')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Bloqueados' }));
    await screen.findByText('2+ resultados para "Família"');
    expect(searches.map(({ url }) => url.search)).toEqual(['?kind=all&status=any', '?kind=all&status=any&cursor=next', '?kind=all&status=blocked']);
  });

  it('[RF-BKO-VISAO-001] C03 goes straight to the record of a pasted family id', async () => {
    await openSearch(() => page([FAMILY]));
    await search('fam_7Q2K');
    expect(await screen.findByRole('dialog', { name: 'Por que abrir esta ficha?' })).toBeTruthy();
    // Leaving the record goes back to the results, without jumping to it again.
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(await screen.findByRole('link', { name: 'Família de Guilherme' })).toBeTruthy();
  });

  it('[RF-BKO-VISAO-001] C04 says that nothing was found, and offers to try again after a failure', async () => {
    let failed = false;
    await openSearch(() => {
      if (failed) return page([]);
      failed = true;
      return problem(400, 'unexpected');
    });
    await search('joana@exemplo.com');
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Nada encontrado para "joana@exemplo.com"')).toBeTruthy();
  });

  it('[RF-BKO-VISAO-001] C05 keeps the term out of every address, and searches only when the operator asks', async () => {
    const { requests, searches } = await openSearch(() => page([]));
    await search('Jo');
    expect(searches).toEqual([]);
    await search('ão Ávila');
    await screen.findByText('Nada encontrado para "João Ávila"');
    expect(searches.map((s) => s.params.term)).toEqual(['João Ávila']);
    expect(decodeURIComponent(requests.join(' '))).not.toMatch(/Jo|vila/);
  });

  it('[RF-BKO-VISAO-001] C05 asks the service again when the operator repeats a search', async () => {
    const { searches } = await openSearch(() => page(searches.length > 1 ? [{ ...GUILHERME, status: 'blocked' }] : [GUILHERME]));
    await search('Guilherme');
    expect((await rows())[0]?.[4]).toBe('Ativo');
    await userEvent.type(screen.getByRole('searchbox'), '{Enter}');
    expect(await screen.findByText('Bloqueado')).toBeTruthy();
    expect(searches).toHaveLength(2);
  });

  it('tells the operator who only reads what the role allows', async () => {
    await openSearch(() => page([]), ['read-only']);
    expect(screen.getByText(/Seu papel é Leitura/)).toBeTruthy();
  });
});

const AT = '2026-12-03T18:02:00Z';
const USER = {
  userId: 'usr_M4R1',
  name: 'Marina',
  email: 'marina@exemplo.com',
  loginProviders: ['google'],
  createdAt: AT,
  lastAccessAt: '2026-11-20T12:00:00Z',
  status: 'active',
  block: null,
  locale: 'pt-BR',
  unitSystem: 'metric',
  family: { familyId: 'fam_7Q2K', name: 'Família de Guilherme', role: 'member', joinedAt: AT },
  sessions: [
    { device: 'android', lastUsedAt: '2026-11-20T12:00:00Z' },
    { device: 'web', lastUsedAt: '2026-11-19T12:00:00Z' },
  ],
  openPrivacyRequests: [],
};
const member = (memberId: string, displayName: string, over: object = {}) => ({
  memberId,
  displayName,
  kind: 'adult',
  role: 'member',
  status: 'active',
  accountStatus: 'active',
  userId: `usr_${memberId}`,
  email: `${displayName.toLowerCase()}@exemplo.com`,
  guardians: [],
  lastAccessAt: null,
  ...over,
});
const guest = { status: 'pending', accountStatus: null, userId: null, email: null };
const FAMILY_RECORD = {
  familyId: 'fam_7Q2K',
  name: 'Família de Guilherme',
  createdAt: '2026-12-02T12:00:00Z',
  status: 'active',
  block: null,
  hasActiveAdmin: true,
  members: [
    member('gui', 'Guilherme', { role: 'admin' }),
    member('mar', 'Marina', { userId: 'usr_M4R1' }),
    member('ped', 'Pedro', guest),
    member('ana', 'Ana', guest),
    member('lia', 'Lia', { kind: 'dependent', role: 'dependent', accountStatus: null, userId: null, email: null, guardians: ['gui', 'mar'] }),
  ],
  invites: [
    { inviteId: 'i1', memberId: 'ped', invitedName: 'Pedro', type: 'join', status: 'valid', createdAt: '2026-12-12T12:00:00Z', expiresAt: '2026-12-19T12:00:00Z' },
    { inviteId: 'i2', memberId: 'ana', invitedName: 'Ana', type: 'join', status: 'expired', createdAt: '2026-11-28T12:00:00Z', expiresAt: '2026-12-05T12:00:00Z' },
  ],
};

/** Opens a record; `records` lists what was asked to the API, with the reason. */
async function openRecord(path: string, over: { readonly user?: object; readonly family?: object; readonly roles?: Parameters<typeof operator>[0] } = {}) {
  const records: { readonly name: string; readonly id: string | null; readonly reason: unknown }[] = [];
  const { requests } = await open(path, (address, init) => {
    const url = new URL(address, 'http://localhost');
    const name = url.pathname.split('/').at(-1) ?? '';
    if (name === 'AdminSearchAccounts') return Response.json(page([{ ...GUILHERME, id: USER.userId, name: USER.name, email: USER.email }]));
    if (name !== 'AdminGetUser' && name !== 'AdminGetFamily') return operator(over.roles ?? ['support']);
    const id = url.searchParams.get(name === 'AdminGetUser' ? 'userId' : 'familyId');
    records.push({ name, id, reason: decode(new Headers(init?.headers).get('x-mfp-admin-params')).reason });
    if (name === 'AdminGetUser') return id === USER.userId ? Response.json({ ...USER, ...over.user }) : problem(404, 'user-not-found');
    return Response.json({ ...FAMILY_RECORD, ...over.family });
  });
  return { records, requests };
}

const giveReason = async (text = 'caso 4821') => {
  await screen.findByRole('dialog', { name: 'Por que abrir esta ficha?' });
  if (text) await userEvent.type(screen.getByLabelText('Motivo'), text);
  await userEvent.click(screen.getByRole('button', { name: 'Abrir ficha' }));
};
const facts = (card: string) => {
  const terms = within(screen.getByRole('heading', { level: 2, name: card }).closest('section')!).getAllByRole('term');
  return Object.fromEntries(terms.map((term) => [term.textContent, term.nextElementSibling?.textContent]));
};

describe('Ficha do usuário', () => {
  it('[RF-BKO-VISAO-002] C01 shows the account, the family and the sessions, after the reason', async () => {
    const { records, requests } = await openRecord('/families/users/usr_M4R1');
    await giveReason('');
    expect(screen.getByRole('alert').textContent).toBe('Informe o motivo.');
    expect(records).toEqual([]);
    await giveReason('não consegue entrar');
    await screen.findByRole('heading', { level: 1, name: 'Marina' });
    expect(records).toEqual([{ name: 'AdminGetUser', id: 'usr_M4R1', reason: { category: 'support', text: 'não consegue entrar' } }]);
    expect(requests.join(' ')).not.toContain('consegue');
    expect(screen.getByText('marina@exemplo.com · usr_M4R1 · conta Google')).toBeTruthy();
    expect(facts('Conta')).toEqual({
      Nome: 'Marina',
      'E-mail': 'marina@exemplo.com',
      Login: 'Google',
      Idioma: 'Português (Brasil)',
      Unidades: 'métricas',
      'Criada em': '03/12/2026',
      'Último acesso': '20/11/2026 · Android',
      'Sessões ativas': '2 (Android, web)',
    });
    expect(facts('Família')).toEqual({ Família: 'Família de Guilherme', Papel: 'Membro', 'Entrou em': '03/12/2026' });
    await expectAccessible();
  });

  it.each([
    [['password'], 'E-mail e senha', ' · E-mail e senha'],
    [['google', 'password'], 'Google · E-mail e senha', ' · conta Google'],
    [[], '—', ''],
  ])('[RF-BKO-VISAO-002] C01 tells how the person signs in: %j', async (loginProviders, login, ofAccount) => {
    await openRecord('/families/users/usr_M4R1', { user: { loginProviders } });
    await giveReason('Caso 4821');
    expect(await screen.findByText(`marina@exemplo.com · usr_M4R1${ofAccount}`)).toBeTruthy();
    expect(facts('Conta').Login).toBe(login);
  });

  it('[RF-BKO-VISAO-002] C02 uses the same reason for the family of the user', async () => {
    const { records } = await openRecord('/families/users/usr_M4R1');
    await giveReason();
    await userEvent.click((await screen.findAllByRole('link', { name: 'Família de Guilherme' }))[0]!);
    await screen.findByRole('heading', { level: 1, name: 'Família de Guilherme' });
    expect(records.map((r) => r.name)).toEqual(['AdminGetUser', 'AdminGetFamily']);
    expect(records[1]?.reason).toEqual({ category: 'support', text: 'caso 4821' });
  });

  it('[RF-BKO-VISAO-002] C02 keeps the reason while the operator visits another area', async () => {
    const { records } = await openRecord('/families/users/usr_M4R1', { roles: ['platform-admin'] });
    await giveReason();
    await screen.findByRole('heading', { level: 1, name: 'Marina' });
    await userEvent.click(screen.getByRole('link', { name: 'Uso do assistente' }));
    await waitFor(() => expect(screen.queryByRole('heading', { level: 1, name: 'Marina' })).toBeNull());
    await userEvent.click(screen.getByRole('link', { name: 'Busca' }));
    await search('Marina');
    await userEvent.click(await screen.findByRole('link', { name: 'Marina' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Marina' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(records.every((r) => (r.reason as { text: string }).text === 'caso 4821')).toBe(true);
  });

  it('[RF-BKO-VISAO-002] C02 asks again after 30 minutes, also for the family that shares the reason', () => {
    let now = 0;
    const book = createReasonBook(() => now);
    const reason = { kind: 'support', text: 'caso 4821' } as const;
    book.give('user', reason);
    now = 29 * 60_000;
    book.share('user', ['family']);
    expect(book.current('family')).toEqual(reason);
    now = 30 * 60_000;
    expect([book.current('user'), book.current('family')]).toEqual([null, null]);
  });

  it('[RF-BKO-VISAO-002] C03 hides the search and the records from who only curates the catalog', async () => {
    const { records } = await openRecord('/families/users/usr_M4R1', { roles: ['catalog-curator'] });
    expect((await screen.findByRole('alert')).textContent).toContain('Seu papel não permite esta ação.');
    expect(screen.queryByRole('link', { name: 'Busca' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(records).toEqual([]);
  });

  it('shows since when, by whom and why the account is blocked', async () => {
    await openRecord('/families/users/usr_M4R1', { user: { status: 'blocked', block: { since: '2026-12-01T12:00:00Z', by: 'Bia', reasonCategory: 'abuse' }, family: null, sessions: [], locale: 'und' } });
    await giveReason();
    expect(await screen.findByText('Bloqueio desde 01/12/2026, por Bia')).toBeTruthy();
    expect(facts('Conta')).toMatchObject({ Idioma: '—', 'Sessões ativas': '0' });
  });

  it('says that there is no such account', async () => {
    await openRecord('/families/users/usr_X');
    await giveReason();
    expect(await screen.findByText('Nada encontrado para "usr_X"')).toBeTruthy();
  });
});

describe('Ficha da família', () => {
  it('[RF-BKO-VISAO-003] C01 shows the members, their accounts and the pending invites', async () => {
    await openRecord('/families/fam_7Q2K');
    await giveReason();
    await screen.findByRole('heading', { level: 1, name: 'Família de Guilherme' });
    expect(screen.getByText('Família · fam_7Q2K · criada em 02/12/2026')).toBeTruthy();
    expect(await rows()).toEqual([
      ['Guilhermeguilherme@exemplo.com', 'Administrador', 'Ativo', '—'],
      ['Marinamarina@exemplo.com', 'Membro', 'Ativo', '—'],
      ['Pedroconvite enviado em 12/12/2026', 'Convidado', 'Pendente', '—'],
      ['Anaconvite de 28/11/2026', 'Convidado', 'Expirado', '—'],
      ['Liasem conta · responsáveis: Guilherme, Marina', 'Dependente', 'Dependente', '—'],
    ]);
    expect(facts('Família')).toEqual({
      Administradores: 'Guilherme',
      'Adultos com conta': '2',
      'Convites pendentes': '2 (Pedro: até 19/12/2026; Ana: expirado 05/12/2026)',
      Dependentes: '1 (Lia)',
    });
    await expectAccessible();
  });

  it('[RF-BKO-VISAO-003] C02 shows who is responsible for a dependent, and none of the data of the dependent', async () => {
    await openRecord('/families/fam_7Q2K');
    await giveReason();
    const row = (await screen.findByText(/responsáveis: Guilherme, Marina/)).closest('tr')!;
    expect(within(row).queryByRole('link')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Lia' }));
    expect(row.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('heading', { name: 'Dados de Lia' })).toBeTruthy();
    expect(screen.getByText('Dado de dependente')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Abrir a ficha do usuário' })).toBeNull();
  });

  it('chooses the first member of the list when the operator does not come from the record of a person (DEC-1400)', async () => {
    await openRecord('/families/fam_7Q2K');
    await giveReason();
    expect(await screen.findByRole('heading', { name: 'Dados de Guilherme' })).toBeTruthy();
  });

  it('opens the record of the chosen member, and comes back with that member chosen', async () => {
    await openRecord('/families/fam_7Q2K');
    await giveReason();
    await userEvent.click(await screen.findByRole('button', { name: 'Marina' }));
    await userEvent.click(screen.getByRole('link', { name: 'Abrir a ficha do usuário' }));
    await screen.findByRole('heading', { level: 1, name: 'Marina' });
    await userEvent.click(screen.getAllByRole('link', { name: 'Família de Guilherme' })[0]!);
    expect(await screen.findByRole('heading', { name: 'Dados de Marina' })).toBeTruthy();
  });

  it('[RF-BKO-VISAO-003] C03 warns about a family without an active administrator', async () => {
    await openRecord('/families/fam_7Q2K', { family: { hasActiveAdmin: false, members: [member('gui', 'Guilherme', { role: 'admin', accountStatus: 'blocked' })] } });
    await giveReason();
    expect(await screen.findByText('Família sem administrador ativo')).toBeTruthy();
    expect((await rows())[0]).toEqual(['Guilhermeguilherme@exemplo.com', 'Administrador', 'Bloqueado', '—']);
  });

  it('shows a blocked family, and what the operator who only reads may do', async () => {
    await openRecord('/families/fam_7Q2K', { roles: ['read-only'], family: { status: 'blocked', block: { since: '2026-12-01T12:00:00Z', by: 'Rafa', reasonCategory: 'abuse' } } });
    await giveReason();
    expect(await screen.findByText('Família bloqueada 01/12/2026, por Rafa')).toBeTruthy();
    expect(screen.getByText('Papel Leitura: sem ações e sem revelar dados sensíveis.')).toBeTruthy();
  });
});
