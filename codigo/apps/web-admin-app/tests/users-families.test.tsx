// @vitest-environment jsdom
// Search and records of users and families (RF-BKO-VISAO) with a simulated management API.
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
    await screen.findByText('Família · fam_7Q2K', { exact: false });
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

  it('tells the operator who only reads what the role allows', async () => {
    await openSearch(() => page([]), ['read-only']);
    expect(screen.getByText(/Seu papel é Leitura/)).toBeTruthy();
  });
});
