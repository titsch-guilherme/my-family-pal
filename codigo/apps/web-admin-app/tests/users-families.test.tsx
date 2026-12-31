// @vitest-environment jsdom
// Search and records of users and families (RF-BKO-VISAO) with a simulated management API.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
const rows = async (name?: RegExp) => within(await screen.findByRole('table', name ? { name } : {})).getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));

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

const hidden = { hidden: true, reveal: { command: 'CMD-AdminRevealSensitiveData', memberId: 'mar' } };
const items = (values: Record<string, unknown>) => Object.entries(values).map(([key, value]) => ({ key, value }));
const FAMILY_DATA = { weeklyMenu: { weekStart: '2026-12-21', status: 'approved', plannedDays: 6, days: 7, previousWeeks: 2 }, recipes: { count: 14 }, familyFoods: { count: 9 } };
/** What each service answers before the reveal, and after it. */
const memberData = (service: string, open = false) =>
  service === 'nutrition'
    ? {
        module: 'nutrition',
        items: items({
          ...FAMILY_DATA,
          macroTargets: open ? { kcal: 1800, proteinG: null, carbsG: 200, fatG: 60 } : hidden,
          dietaryRestrictions: open ? { diet: 'vegetarian', restrictions: ['lactose-intolerance'], excludedAllergens: ['milk', 'egg'] } : hidden,
          foodDiaryToday: open ? { date: '2026-12-24', entries: 3, kcal: 1240 } : hidden,
        }),
      }
    : {
        module: 'health',
        items: items({
          workoutPlan: open ? { name: 'Força A/B', model: 'weekly', workouts: 3 } : hidden,
          workouts: open ? { count: 2 } : hidden,
          recentSessions: open ? { days: 30, count: 9, lastDate: '2026-12-12' } : hidden,
          goals: open ? [{ title: null, measureId: 'body-weight', performanceName: null, targetValue: 60, unit: 'kg', percentComplete: 10 }] : hidden,
          lastProgress: open ? { measureId: 'body-weight', performanceName: null, value: 64.2, unit: 'kg', date: '2026-12-10' } : hidden,
          bodyAssessments: open ? { count: 1, lastDate: '2026-12-10' } : hidden,
        }),
      };

/** Opens a record; `records` lists what was asked to the API, with the reason. */
async function openRecord(path: string, over: { readonly access?: () => Response; readonly user?: object; readonly family?: object; readonly roles?: Parameters<typeof operator>[0]; readonly command?: (init?: RequestInit) => Response | Promise<Response>; readonly timeline?: (params: URLSearchParams) => object | Response; readonly data?: (service: string, reason: unknown) => object | Response } = {}) {
  const records: { readonly name: string; readonly id: string | null; readonly reason: unknown }[] = [];
  const { requests } = await open(path, (address, init) => {
    const url = new URL(address, 'http://localhost');
    const name = url.pathname.split('/').at(-1) ?? '';
    if (over.command && name === 'AdminRevealSensitiveData') return over.command(init);
    if (name === 'AdminGetFamilyTimeline') {
      const answer = over.timeline?.(url.searchParams) ?? page([]);
      return answer instanceof Response ? answer : Response.json(answer);
    }
    if (name === 'AdminGetMemberData') {
      const service = url.pathname.split('/')[2] ?? '';
      const answer = over.data?.(service, decode(new Headers(init?.headers).get('x-mfp-admin-params')).reason) ?? memberData(service);
      return answer instanceof Response ? answer : Response.json(answer);
    }
    if (name === 'AdminSearchAccounts') return Response.json(page([{ ...GUILHERME, id: USER.userId, name: USER.name, email: USER.email }]));
    if (name !== 'AdminGetUser' && name !== 'AdminGetFamily') return over.access?.() ?? operator(over.roles ?? ['support']);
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

  it('[RF-BKO-VISAO-002] C02 opens from the search whoever is in a family with a reason already given', async () => {
    const { records } = await openRecord('/families/fam_7Q2K', { family: { members: FAMILY_RECORD.members.slice(0, 1) } });
    await giveReason();
    await screen.findByRole('heading', { level: 1, name: 'Família de Guilherme' });
    expect(records).toHaveLength(1);
    await userEvent.click(screen.getAllByRole('link', { name: 'Busca' })[0]!);
    await search('Marina');
    await userEvent.click(await screen.findByRole('link', { name: 'Marina' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Marina' })).toBeTruthy();
    expect(records.at(-1)?.reason).toEqual(records[0]?.reason);
  });

  it('[RF-BKO-VISAO-002] C02 asks again after 30 minutes, also for the family that shares the reason', () => {
    let now = 0;
    const book = createReasonBook(() => now);
    const reason = { kind: 'support', text: 'caso 4821' } as const;
    book.give('user', reason);
    now = 29 * 60_000;
    book.share('user', ['family']);
    expect(book.current('family')).toEqual(reason);
    // Crossing a sign-in does not give it more time.
    const back = createReasonBook(() => now, book.kept('family'));
    expect([back.current('user'), back.current('family')]).toEqual([reason, reason]);
    now = 30 * 60_000;
    expect([book, back].flatMap((each) => [each.current('user'), each.current('family')])).toEqual([null, null, null, null]);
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
    expect(await rows(/Membros/)).toEqual([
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

  it('[RF-BKO-VISAO-003] C02 shows who is responsible also for a dependent with an account', async () => {
    const leo = member('leo', 'Léo', { kind: 'dependent', role: 'dependent', guardians: ['gui', 'mar'] });
    await openRecord('/families/fam_7Q2K', { family: { members: [...FAMILY_RECORD.members, leo] } });
    await giveReason();
    expect((await rows(/Membros/)).at(-1)?.[0]).toBe(`Léo${leo.email} · responsáveis: Guilherme, Marina`);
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
    expect((await rows(/Membros/))[0]).toEqual(['Guilhermeguilherme@exemplo.com', 'Administrador', 'Bloqueado', '—']);
  });

  it('shows a blocked family, and what the operator who only reads may do', async () => {
    await openRecord('/families/fam_7Q2K', { roles: ['read-only'], family: { status: 'blocked', block: { since: '2026-12-01T12:00:00Z', by: 'Rafa', reasonCategory: 'abuse' } } });
    await giveReason();
    expect(await screen.findByText('Família bloqueada 01/12/2026, por Rafa')).toBeTruthy();
    expect(screen.getByText('Papel Leitura: sem ações e sem revelar dados sensíveis.')).toBeTruthy();
  });
});

/** The data of the chosen member: value of each row, by module and name. */
const dataOf = (name: string) => {
  const card = within(screen.getByRole('heading', { level: 2, name: `Dados de ${name}` }).closest('section')!);
  const cells = card.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));
  return Object.fromEntries(cells.map(([module, label, value]) => [`${module}: ${label}`, value]));
};
const HIDDEN = 'Dado de saúde escondido';

describe('Dados do membro', () => {
  const openMarina = async (over: Parameters<typeof openRecord>[1] = {}) => {
    const opened = await openRecord('/families/fam_7Q2K', over);
    await giveReason();
    await userEvent.click(await screen.findByRole('button', { name: 'Marina' }));
    return opened;
  };

  it('[RF-BKO-VISAO-004] C01 shows the menu of the week with its state, the recipes and the foods of the family', async () => {
    const reasons: unknown[] = [];
    const { requests } = await openMarina({ data: (service, reason) => (reasons.push(reason), memberData(service)) });
    await waitFor(() =>
      expect(dataOf('Marina')).toMatchObject({
        'Alimentação: Cardápio da semana': '6 de 7 dias montados · Aprovado',
        'Alimentação: Cardápios anteriores': '2',
        'Alimentação: Receitas da família': '14 receitas',
        'Alimentação: Alimentos próprios': '9',
      }),
    );
    expect(reasons.at(-1)).toEqual({ category: 'support', text: 'caso 4821' });
    expect(requests.join(' ')).not.toContain('4821');
    await expectAccessible();
  });

  it('[RF-BKO-VISAO-004] C01 says when there is no menu, and tells a draft from an approved one', async () => {
    const answer = (menu: object) => () => ({ items: items({ ...FAMILY_DATA, weeklyMenu: { ...FAMILY_DATA.weeklyMenu, ...menu }, recipes: { count: 1 } }) });
    await openMarina({ data: answer({ status: 'draft', plannedDays: 2 }) });
    await waitFor(() => expect(dataOf('Marina')).toMatchObject({ 'Alimentação: Cardápio da semana': '2 de 7 dias montados · Rascunho', 'Alimentação: Receitas da família': '1 receita' }));
    cleanup();
    await openMarina({ data: answer({ status: null }) });
    await waitFor(() => expect(dataOf('Marina')['Alimentação: Cardápio da semana']).toBe('Sem cardápio nesta semana'));
  });

  it('[RF-BKO-VISAO-004] C02 hides the targets, the restrictions and the diary, with the button to reveal them', async () => {
    await openMarina();
    const data = dataOf('Marina');
    for (const name of ['Meta diária de energia', 'Meta diária de proteína', 'Restrições', 'Diário de hoje']) expect(data[`Alimentação: ${name}`]).toBe(HIDDEN);
    expect(screen.getByRole('button', { name: 'Revelar dados sensíveis' })).toBeTruthy();
  });

  it('[RF-BKO-VISAO-004] C03 hides the plan, the goals and the progress, and asks the health service for nothing', async () => {
    const { requests } = await openMarina();
    const data = dataOf('Marina');
    for (const name of ['Plano de treino', 'Objetivo', 'Última medida', 'Avaliações corporais']) expect(data[`Saúde: ${name}`]).toBe(HIDDEN);
    expect(requests.filter((r) => r.includes('/health/'))).toEqual([]);
  });

  it('[RF-BKO-VISAO-004] C04 has no field to change anything', async () => {
    await openMarina();
    const card = within(screen.getByRole('heading', { level: 2, name: 'Dados de Marina' }).closest('section')!);
    for (const role of ['textbox', 'combobox', 'checkbox', 'spinbutton']) expect(card.queryAllByRole(role)).toEqual([]);
  });

  it('[RF-BKO-VISAO-004] C05 shows no conversation with the assistant', async () => {
    await openMarina();
    expect(Object.keys(dataOf('Marina')).join(' ')).not.toMatch(/conversa|assistente|mensage/i);
  });

  it('offers to try again when a service fails', async () => {
    let failing = true;
    await openMarina({ data: (service) => (failing ? problem(400, 'any') : memberData(service)) });
    const card = screen.getByRole('heading', { level: 2, name: 'Dados de Marina' }).closest('section')!;
    const alert = await within(card).findByRole('alert');
    failing = false;
    await userEvent.click(within(alert).getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(dataOf('Marina')['Alimentação: Alimentos próprios']).toBe('9'));
  });
});

describe('Revelar dados sensíveis', () => {
  const button = () => screen.queryByRole('button', { name: 'Revelar dados sensíveis' });

  /** Opens the record with a member chosen; `answer` is what the API says to each command. */
  async function openMember(name: string, answer: (body: Record<string, unknown>) => Response | Promise<Response>, roles?: Parameters<typeof operator>[0], data?: (service: string) => object) {
    const commands: { readonly body: Record<string, unknown>; readonly key: string | null }[] = [];
    await openRecord('/families/fam_7Q2K', {
      ...(roles ? { roles } : {}),
      ...(data ? { data } : {}),
      command: (init) => {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        commands.push({ body, key: new Headers(init?.headers).get('idempotency-key') });
        return answer(body);
      },
    });
    await giveReason('meta errada');
    await userEvent.click(await screen.findByRole('button', { name }));
    return commands;
  }
  const completed = (result: object) => Response.json({ status: 'completed', result });
  const granted = (until: number) => (body: Record<string, unknown>) =>
    completed(body.dryRun ? { confirmationId: 'conf-1', expiresAt: '2026-12-24T12:05:00Z', recentPasskeyRequired: false } : { revealedUntil: new Date(until).toISOString() });
  const reveal = async () => {
    await userEvent.click(button()!);
    await userEvent.click(screen.getByRole('button', { name: 'Revelar por 30 min' }));
  };

  it('[RF-BKO-VISAO-005] C01 reveals with the reason already given, shows until when, and hides again', async () => {
    const until = Date.now() + 30 * 60_000;
    const commands = await openMember('Marina', granted(until));
    await userEvent.click(button()!);
    expect(screen.getByRole('dialog', { name: 'Revelar dados sensíveis de Marina?' })).toBeTruthy();
    await expectAccessible();
    await userEvent.click(screen.getByRole('button', { name: 'Revelar por 30 min' }));
    const time = new Date(until).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    expect(await screen.findByText(`Visível até ${time} (30 min)`)).toBeTruthy();
    const body = { familyId: 'fam_7Q2K', memberId: 'mar', reason: { category: 'support', text: 'meta errada' } };
    expect(commands.map((c) => c.body)).toEqual([{ ...body, dryRun: true }, { ...body, confirmationId: 'conf-1' }]);
    expect(commands[1]?.key).toBe('conf-1');
    await userEvent.click(screen.getByRole('button', { name: 'Esconder agora' }));
    expect(button()).toBeTruthy();
  });

  it('[RF-BKO-ACESSO-008] C02 closes the dashboard when the reveal is the first to be refused', async () => {
    let over = false;
    const refused = () => problem(403, 'operator_inactive');
    await openRecord('/families/fam_7Q2K', {
      access: () => (over ? refused() : operator(['support'])),
      command: () => {
        over = true;
        return refused();
      },
    });
    await giveReason();
    await userEvent.click(await screen.findByRole('button', { name: 'Marina' }));
    await reveal();
    expect(await screen.findByRole('heading', { name: 'Sem acesso ao backoffice' })).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 1, name: 'Família de Guilherme' })).toBeNull();
  });

  it('[RF-BKO-VISAO-005] C01 keeps the data revealed while the operator visits another area', async () => {
    await openMember('Marina', granted(Date.now() + 30 * 60_000), ['platform-admin']);
    await reveal();
    await screen.findByText(/^Visível até/);
    await userEvent.click(screen.getByRole('link', { name: 'Uso do assistente' }));
    await waitFor(() => expect(screen.queryByText(/^Visível até/)).toBeNull());
    await userEvent.click(screen.getByRole('link', { name: 'Busca' }));
    await search('Marina');
    await userEvent.click(await screen.findByRole('link', { name: 'Marina' }));
    await userEvent.click((await screen.findAllByRole('link', { name: 'Família de Guilherme' }))[0]!);
    expect(await screen.findByText(/^Visível até/)).toBeTruthy();
  });

  it('[RF-BKO-VISAO-005] C01 shows the data as soon as each service knows of the reveal', async () => {
    const reads: Record<string, number> = {};
    // The first answer after the reveal is still hidden: the event has not arrived.
    let revealedAt = Infinity;
    const data = (service: string) => {
      if (Date.now() < revealedAt) return memberData(service);
      reads[service] = (reads[service] ?? 0) + 1;
      return memberData(service, reads[service] > 1);
    };
    await openMember(
      'Marina',
      (body) => {
        if (!body.dryRun) revealedAt = Date.now();
        return granted(Date.now() + 30 * 60_000)(body);
      },
      undefined,
      data,
    );
    await reveal();
    expect(await screen.findByText('Buscando os dados revelados…')).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('Buscando os dados revelados…')).toBeNull(), { timeout: 4_000 });
    expect(dataOf('Marina')).toMatchObject({
      'Alimentação: Meta diária de energia': '1.800 kcal',
      'Alimentação: Meta diária de proteína': 'Sem meta',
      'Alimentação: Restrições': 'Vegetariana, Intolerância à lactose, Ovo',
      'Alimentação: Diário de hoje': '3 registros · 1.240 kcal',
      'Saúde: Plano de treino': 'Força A/B · 3 por semana',
      'Saúde: Treinos': '2',
      'Saúde: Treinos feitos em 30 dias': '9 · mais recente em 12/12/2026',
      'Saúde: Objetivo': 'Peso: 60 kg',
      'Saúde: Última medida': 'Peso: 64,2 kg em 10/12/2026',
      'Saúde: Avaliações corporais': '1 · mais recente em 10/12/2026',
    });
    await userEvent.click(screen.getByRole('button', { name: 'Esconder agora' }));
    expect(dataOf('Marina')['Saúde: Objetivo']).toBe(HIDDEN);
  });

  it('[RF-BKO-VISAO-005] C02 asks for the reason and says that the data are of a dependent', async () => {
    const commands = await openMember('Lia', granted(Date.now() + 30 * 60_000));
    await userEvent.click(button()!);
    expect(screen.getByText(/a marca "dado de dependente"/)).toBeTruthy();
    await userEvent.clear(screen.getByLabelText('Motivo'));
    await userEvent.click(screen.getByRole('button', { name: 'Revelar por 30 min' }));
    expect(screen.getByText('Informe o motivo.')).toBeTruthy();
    expect(commands).toEqual([]);
  });

  it('[RF-BKO-VISAO-005] C03 offers nothing to who only reads', async () => {
    await openMember('Marina', granted(0), ['read-only']);
    expect(await screen.findByRole('heading', { name: 'Dados de Marina' })).toBeTruthy();
    expect(button()).toBeNull();
  });

  it('[RF-BKO-VISAO-005] C04 hides the data when the time is over', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      await openMember('Marina', granted(Date.now() + 5 * 60_000));
      await reveal();
      expect(await screen.findByText(/Visível até/)).toBeTruthy();
      await act(() => vi.advanceTimersByTimeAsync(5 * 60_000));
      await waitFor(() => expect(button()).toBeTruthy());
      expect(screen.queryByText(/Visível até/)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('[RF-BKO-VISAO-005] C04 hides the data also when the timer fires before the clock gets there', async () => {
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    try {
      await openMember('Marina', granted(now + 300));
      await reveal();
      expect(await screen.findByText(/Visível até/)).toBeTruthy();
      // The timer fires at 300 ms, and the clock still says the time is not over.
      await new Promise((resolve) => setTimeout(resolve, 400));
      expect(screen.queryByText(/Visível até/)).toBeTruthy();
    } finally {
      clock.mockRestore();
    }
    await waitFor(() => expect(button()).toBeTruthy(), { timeout: 2_000 });
    expect(dataOf('Marina')['Saúde: Objetivo']).toBe(HIDDEN);
  });

  it('[RF-BKO-VISAO-005] C04 checks the time again when the operator comes back to the tab', async () => {
    await openMember('Marina', granted(Date.now() + 5 * 60_000));
    await reveal();
    expect(await screen.findByText(/Visível até/)).toBeTruthy();
    // The computer slept: the clock moved on and the timer did not.
    const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 6 * 60_000);
    try {
      fireEvent(document, new Event('visibilitychange'));
      await waitFor(() => expect(button()).toBeTruthy());
      expect(dataOf('Marina')['Saúde: Objetivo']).toBe(HIDDEN);
    } finally {
      clock.mockRestore();
    }
  });

  it('[RF-BKO-VISAO-005] C01 cannot be cancelled once it was confirmed, and shows the result', async () => {
    let answer!: () => void;
    const waiting = new Promise<void>((resolve) => (answer = resolve));
    await openMember('Marina', async (body) => (await waiting, granted(Date.now() + 30 * 60_000)(body)));
    await reveal();
    const cancel = screen.getByRole('button', { name: 'Cancelar' });
    expect((cancel as HTMLButtonElement).disabled).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Revelar dados sensíveis de Marina?' })).toBeTruthy();
    answer();
    expect(await screen.findByText(/^Visível até/)).toBeTruthy();
  });

  it('keeps the dialog open, with the reason, when the reveal fails', async () => {
    await openMember('Marina', () => problem(500, 'internal-error'));
    await reveal();
    expect(await screen.findByText('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    expect((screen.getByLabelText('Motivo') as HTMLInputElement).value).toBe('meta errada');
  });

  it('has nothing to reveal of who has not joined yet', async () => {
    await openMember('Pedro', granted(0));
    expect(await screen.findByRole('heading', { name: 'Dados de Pedro' })).toBeTruthy();
    expect(button()).toBeNull();
  });
});

describe('Linha do tempo', () => {
  const event = (name: string, at: string, over: object = {}) => ({ at, type: 'family', event: name, summaryKey: `timeline.${name}`, actor: { type: 'user', name: 'Guilherme' }, channel: null, subjectMemberId: null, subjectName: null, reason: null, ...over });
  const EVENTS = [
    event('AdminBlockUser', '2026-12-14T12:00:00Z', { type: 'team', actor: { type: 'operator', name: null }, channel: 'web', reason: { category: 'support', text: 'Caso 4821' } }),
    event('MacroTargetsSet', '2026-12-13T12:00:00Z', { type: 'nutrition', subjectMemberId: 'lia', subjectName: 'Lia' }),
    event('WorkoutCreated', '2026-12-12T12:00:00Z', { type: 'health', actor: { type: 'agent', name: 'Marina' }, channel: 'agent', subjectMemberId: 'mar', subjectName: 'Marina' }),
    event('SomethingNewer', '2026-12-11T12:00:00Z', { actor: { type: 'user', name: null } }),
    event('InviteExpired', '2026-12-10T12:00:00Z', { type: 'account', actor: { type: 'system', name: null } }),
  ];
  const card = () => within(screen.getByRole('heading', { level: 2, name: 'Linha do tempo' }).closest('section')!);
  const items = async () => (await card().findAllByRole('listitem')).map((li) => [...li.childNodes].map((node) => node.textContent));
  const when = (day: string) => `${day}/12/2026, ${new Date(`2026-12-${day}T12:00:00Z`).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

  it('[RF-BKO-VISAO-006] C01 shows what happened to the family, when and who did it, with the reason of the opening', async () => {
    const { requests } = await openRecord('/families/fam_7Q2K', { timeline: () => page(EVENTS) });
    await giveReason();
    expect(await items()).toEqual([
      ['Conta bloqueada', `${when('14')} · Equipe My Family Pal`, 'Motivo: Caso 4821'],
      ['Meta de macros alterada: Lia', `${when('13')} · Guilherme`],
      ['Treino criado', `${when('12')} · Marina, pelo assistente`],
      ['Outra atividade', `${when('11')} · Alguém que saiu`],
      ['Convite expirado', `${when('10')} · Sistema`],
    ]);
    const asked = requests.filter((r) => String(r).includes('AdminGetFamilyTimeline'));
    expect(asked.join()).not.toContain('4821');
    await expectAccessible();
  });

  it('[RF-BKO-VISAO-006] C01 says when somebody discarded the menu of the week (BKO-P-27)', async () => {
    await openRecord('/families/fam_7Q2K', { timeline: () => page([event('WeeklyMenuDiscarded', '2026-12-13T12:00:00Z', { type: 'nutrition' })]) });
    await giveReason();
    expect(await items()).toEqual([['Cardápio descartado', `${when('13')} · Guilherme`]]);
  });

  it('[RF-BKO-VISAO-006] C02 marks the actions of the team in the record of a user, with the reason and the channel', async () => {
    const asked: string[] = [];
    await openRecord('/families/users/usr_M4R1', { timeline: (params) => (asked.push(params.toString()), page(EVENTS.slice(0, 2))) });
    await giveReason();
    await screen.findByText('Sessões ativas');
    expect(asked).toEqual([]);
    await userEvent.click(screen.getByRole('tab', { name: 'Linha do tempo' }));
    expect(await rows()).toEqual([
      [when('14'), 'Conta bloqueadaMotivo: Caso 4821', 'Equipe My Family Pal', 'web'],
      // Of another member: without the name it would read as if it were of who did it.
      [when('13'), 'Meta de macros alterada: Lia', 'Guilherme', '—'],
    ]);
    expect(asked).toEqual(['userId=usr_M4R1']);
    expect(screen.queryByText('Sessões ativas')).toBeNull();
    await expectAccessible();
    await userEvent.click(screen.getByRole('tab', { name: 'Ficha' }));
    expect(screen.getByText('Sessões ativas')).toBeTruthy();
  });

  it('[RF-BKO-VISAO-006] C03 filters by type, and loads what is older', async () => {
    const asked: string[] = [];
    await openRecord('/families/fam_7Q2K', {
      timeline: (params) => {
        asked.push(params.toString());
        return params.get('cursor') ? page(EVENTS.slice(4)) : page(params.get('types') ? EVENTS.slice(0, 1) : [], params.get('types') ? 'older' : null);
      },
    });
    await giveReason();
    expect(await card().findByText('Nada por aqui nos últimos 12 meses.')).toBeTruthy();
    await userEvent.selectOptions(card().getByLabelText('Mostrar'), 'Conta e acesso');
    expect(await items()).toHaveLength(1);
    await userEvent.click(card().getByRole('button', { name: 'Carregar mais' }));
    await waitFor(() => expect(card().getAllByRole('listitem')).toHaveLength(2));
    expect(card().queryByRole('button', { name: 'Carregar mais' })).toBeNull();
    expect(asked).toEqual(['familyId=fam_7Q2K', 'familyId=fam_7Q2K&types=account', 'familyId=fam_7Q2K&types=account&cursor=older']);
  });

  it('[RF-BKO-VISAO-006] C03 goes on past a page where the filter found nothing yet', async () => {
    await openRecord('/families/fam_7Q2K', { timeline: (params) => (params.get('cursor') ? page(EVENTS.slice(4)) : page([], 'older')) });
    await giveReason();
    const more = await card().findByRole('button', { name: 'Carregar mais' });
    expect(card().queryByText('Nada por aqui nos últimos 12 meses.')).toBeNull();
    await userEvent.click(more);
    expect(await items()).toHaveLength(1);
  });

  it('[RF-BKO-VISAO-006] C04 shows only the fact, even if an answer carried a value', async () => {
    await openRecord('/families/fam_7Q2K', { timeline: () => page([event('MacroTargetsSet', '2026-12-13T12:00:00Z', { type: 'nutrition', proteinG: 137 })]) });
    await giveReason();
    expect((await items())[0]?.[0]).toBe('Meta de macros alterada');
    expect(document.body.textContent).not.toContain('137');
  });

  it('keeps the record when only the timeline fails, and tries again', async () => {
    let failures = 5;
    await openRecord('/families/fam_7Q2K', { timeline: () => (failures-- > 0 ? problem(500, 'internal') : page(EVENTS)) });
    await giveReason();
    expect(await screen.findByText('Membros (5)')).toBeTruthy();
    const retry = await card().findByRole('button', { name: 'Tentar de novo' }, { timeout: 4000 });
    failures = 0;
    await userEvent.click(retry);
    expect(await items()).toHaveLength(5);
  });
});
