// @vitest-environment jsdom
import { parseRuntimeConfig } from '@mfp/web-config';
import { assertFeatureModule, StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { HttpError } from '@mfp/web-networking';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFamilyRepository } from '../src/adapters/outbound/fake-family-repository.ts';
import { FamilyMembersPage } from '../src/adapters/inbound/ui/FamilyMembersPage.tsx';
import { FamilyDependenciesProvider } from '../src/di/family-dependencies.tsx';
import type { FamilyRepository } from '../src/domain/family-repository.ts';
import familyModule from '../src/module.tsx';

afterEach(cleanup);

function setup(flags: Record<string, boolean>, fetchImpl: typeof fetch = async () => Response.json({ items: [] })) {
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: fetchImpl });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  return (children: ReactNode) => <WebRuntimeProvider runtime={runtime}>{children}</WebRuntimeProvider>;
}

describe('remote family', () => {
  it('cumpre o contrato FeatureModule (inclui a montagem /invite)', () => {
    expect(assertFeatureModule(familyModule, { id: 'family' })).toBe(familyModule);
  });

  it('lista membros via flag dev.fakeAdapters (fluxo completo porta → caso de uso → hook → página)', async () => {
    const wrap = setup({ 'dev.fakeAdapters': true });
    render(wrap(<MemoryRouter initialEntries={['/family']}><StandaloneModuleRoutes module={familyModule} /></MemoryRouter>));
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'MSMarina SouzaAdministrador',
      'BSBruno SouzaMembro',
      'LLiaDependente',
      'RRafaConvite pendente',
    ]);
  });

  it('usa o adaptador HTTP quando a flag está desligada', async () => {
    const calls: string[] = [];
    const wrap = setup({}, async (input) => {
      calls.push(String(input));
      return Response.json({ items: [{ memberId: 'x', displayName: 'Xavier', kind: 'adult', role: 'admin', status: 'active' }] });
    });
    render(wrap(<MemoryRouter initialEntries={['/family']}><StandaloneModuleRoutes module={familyModule} /></MemoryRouter>));
    expect(await screen.findByText('Xavier')).toBeTruthy();
    expect(calls).toEqual(['/api/family/v1/queries/ListFamilyMembers']);
  });

  it('mostra erro de acesso sem botão de nova tentativa em 403', async () => {
    const forbidden: FamilyRepository = {
      listMembers: () => Promise.reject(new HttpError({ kind: 'http', status: 403, correlationId: 'c' })),
    };
    const wrap = setup({});
    render(
      wrap(
        <FamilyDependenciesProvider repository={forbidden}>
          <FamilyMembersPage />
        </FamilyDependenciesProvider>,
      ),
    );
    expect((await screen.findByRole('alert')).textContent).toContain('não tem acesso');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('mostra estado vazio', async () => {
    const wrap = setup({});
    render(
      wrap(
        <FamilyDependenciesProvider repository={createFakeFamilyRepository([], 0)}>
          <FamilyMembersPage />
        </FamilyDependenciesProvider>,
      ),
    );
    expect(await screen.findByText('Sua família ainda está vazia')).toBeTruthy();
  });

  it('abre o deep link de convite para anônimo', async () => {
    const wrap = setup({});
    render(wrap(<MemoryRouter initialEntries={['/invite/tok']}><StandaloneModuleRoutes module={familyModule} /></MemoryRouter>));
    expect(await screen.findByText('Você recebeu um convite')).toBeTruthy();
  });
});
