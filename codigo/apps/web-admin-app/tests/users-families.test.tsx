// @vitest-environment jsdom
import { parseRuntimeConfig } from '@mfp/web-config';
import { assertFeatureModule } from '@mfp/web-navigation/react';
import { HttpError } from '@mfp/web-networking';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFamilyDirectory, SAMPLE_FAMILIES } from '../src/modules/users-families/adapters/outbound/fake-family-directory.ts';
import { FamiliesPage } from '../src/modules/users-families/adapters/inbound/ui/FamiliesPage.tsx';
import { createSearchFamilies } from '../src/modules/users-families/application/search-families.ts';
import { UsersFamiliesDependenciesProvider } from '../src/modules/users-families/di/users-families-dependencies.tsx';
import type { FamilyDirectory } from '../src/modules/users-families/domain/family-directory.ts';
import { parseSearchTerm } from '../src/modules/users-families/domain/search-term.ts';
import { USERS_FAMILIES_MOUNT, usersFamiliesModule } from '../src/modules/users-families/index.ts';

afterEach(cleanup);

describe('parseSearchTerm (domain)', () => {
  it('classifica e-mail, identificador e nome; rejeita vazio e curto', () => {
    expect(parseSearchTerm('  Marina@Example.com ')).toEqual({ ok: true, term: { kind: 'email', value: 'marina@example.com' } });
    expect(parseSearchTerm('fam_souza01')).toEqual({ ok: true, term: { kind: 'id', value: 'fam_souza01' } });
    expect(parseSearchTerm('Souza')).toEqual({ ok: true, term: { kind: 'name', value: 'Souza' } });
    expect(parseSearchTerm('  ')).toEqual({ ok: false, error: 'empty' });
    expect(parseSearchTerm('ab')).toEqual({ ok: false, error: 'too-short' });
  });
});

describe('searchFamilies (application)', () => {
  it('searches by e-mail through the port and respects the limit of 50', async () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ ...SAMPLE_FAMILIES[0]!, id: `fam_x${i}` }));
    const directory: FamilyDirectory = { search: async () => many };
    const result = await createSearchFamilies({ directory })('a@b.co');
    expect(result.status === 'done' && result.families.length).toBe(50);
  });

  it('does not call the port with an invalid term', async () => {
    let calls = 0;
    const directory: FamilyDirectory = { search: async () => (calls++, []) };
    expect(await createSearchFamilies({ directory })('')).toEqual({ status: 'invalid', error: 'empty' });
    expect(calls).toBe(0);
  });
});

function setup(flags: Record<string, boolean>, fetchImpl: typeof fetch = async () => Response.json({ items: [] })) {
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags });
  const runtime = createWebRuntime(config, { app: 'web-admin-app', origin: 'http://localhost', fetch: fetchImpl });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  return (children: ReactNode) => <WebRuntimeProvider runtime={runtime}>{children}</WebRuntimeProvider>;
}

const search = async (term: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Buscar família'), term);
  await user.click(screen.getByRole('button', { name: 'Buscar' }));
};

describe('users-families module', () => {
  it('fulfills the FeatureModule contract with an explicit mount', () => {
    expect(assertFeatureModule(usersFamiliesModule, { id: 'users-families', mounts: [USERS_FAMILIES_MOUNT] })).toBe(usersFamiliesModule);
  });

  it('full flow with the fake (dev.fakeAdapters flag): port → use case → page', async () => {
    const wrap = setup({ 'dev.fakeAdapters': true });
    render(wrap(<UsersFamiliesDependenciesProvider><FamiliesPage /></UsersFamiliesDependenciesProvider>));
    await search('marina@example.com');
    const list = await screen.findByRole('list', { name: 'Resultados da busca' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(list.textContent).toContain('Família Souza');
    expect(list.textContent).toContain('Ativa');
  });

  it('uses the administrative HTTP adapter when the flag is off', async () => {
    const calls: string[] = [];
    const wrap = setup({}, async (input) => {
      calls.push(String(input));
      return Response.json({
        items: [{ familyId: 'fam_abc123', name: 'Família Teste', status: 'blocked', adultCount: 1, dependentCount: 0, pendingInviteCount: 0, createdAt: '2026-01-01T00:00:00Z' }],
      });
    });
    render(wrap(<UsersFamiliesDependenciesProvider><FamiliesPage /></UsersFamiliesDependenciesProvider>));
    await search('fam_abc123');
    expect(await screen.findByText('Família Teste')).toBeTruthy();
    expect(screen.getByText('Bloqueada')).toBeTruthy();
    expect(calls).toEqual(['/api/family/v1/queries/AdminSearchFamilies?by=id&term=fam_abc123']);
  });

  it('shows validation, empty and permission error', async () => {
    const wrap = setup({});
    const view = render(wrap(<UsersFamiliesDependenciesProvider directory={createFakeFamilyDirectory([], 0)}><FamiliesPage /></UsersFamiliesDependenciesProvider>));
    await search('ab');
    expect((await screen.findByRole('alert')).textContent).toContain('pelo menos 3');
    view.unmount();

    render(wrap(<UsersFamiliesDependenciesProvider directory={createFakeFamilyDirectory([], 0)}><FamiliesPage /></UsersFamiliesDependenciesProvider>));
    await search('Inexistente');
    expect(await screen.findByText('Nenhuma família encontrada')).toBeTruthy();
    cleanup();

    const forbidden: FamilyDirectory = { search: () => Promise.reject(new HttpError({ kind: 'http', status: 403, correlationId: 'c' })) };
    render(wrap(<UsersFamiliesDependenciesProvider directory={forbidden}><FamiliesPage /></UsersFamiliesDependenciesProvider>));
    await search('Qualquer');
    expect((await screen.findByRole('alert')).textContent).toContain('permissão');
  });
});
