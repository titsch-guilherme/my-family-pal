// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, useParams } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { assertFeatureModule, FeatureModuleContractError, StandaloneModuleRoutes, type FeatureModule } from '../src/react/index.tsx';

afterEach(cleanup);

function Invite() {
  const { token } = useParams();
  return <p>convite {token}</p>;
}

const familyModule: FeatureModule = {
  id: 'family',
  title: 'Família',
  routes: [
    {
      path: 'family',
      element: (
        <section aria-label="layout família">
          <Outlet />
        </section>
      ),
      children: [{ index: true, element: <p>membros</p> }],
    },
    { path: 'invite', children: [{ path: ':token', element: <Invite /> }] },
  ],
  navItems: [{ id: 'family', moduleId: 'family', label: 'Família', to: '/family', icon: 'family', order: 50, placement: 'primary' }],
};

describe('FeatureModule', () => {
  it('valida o contrato vindo de um remote', () => {
    expect(assertFeatureModule(familyModule, { id: 'family' })).toBe(familyModule);
    expect(() => assertFeatureModule({ ...familyModule, id: 'goals' }, { id: 'family' })).toThrow(FeatureModuleContractError);
    expect(() =>
      assertFeatureModule({ ...familyModule, routes: [{ path: 'recipes', children: [] }] }, { id: 'family' }),
    ).toThrow(/não é montagem/);
    expect(() => assertFeatureModule(null, { id: 'family' })).toThrow(FeatureModuleContractError);
  });

  it('renderiza as rotas de cada montagem com parâmetros e layout', () => {
    render(
      <MemoryRouter initialEntries={['/invite/tok-1']}>
        <StandaloneModuleRoutes module={familyModule} />
      </MemoryRouter>,
    );
    expect(screen.getByText('convite tok-1')).toBeTruthy();
  });

  it('redireciona caminhos desconhecidos para o primeiro destino do módulo', () => {
    render(
      <MemoryRouter initialEntries={['/qualquer']}>
        <StandaloneModuleRoutes module={familyModule} />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('layout família').textContent).toBe('membros');
  });
});
