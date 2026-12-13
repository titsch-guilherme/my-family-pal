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
  it('validates the contract coming from a remote', () => {
    expect(assertFeatureModule(familyModule, { id: 'family' })).toBe(familyModule);
    expect(() => assertFeatureModule({ ...familyModule, id: 'goals' }, { id: 'family' })).toThrow(FeatureModuleContractError);
    expect(() =>
      assertFeatureModule({ ...familyModule, routes: [{ path: 'recipes', children: [] }] }, { id: 'family' }),
    ).toThrow(/is not a mount/);
    expect(() => assertFeatureModule(null, { id: 'family' })).toThrow(FeatureModuleContractError);
  });

  it('renders the routes of each mount with parameters and layout', () => {
    render(
      <MemoryRouter initialEntries={['/invite/tok-1']}>
        <StandaloneModuleRoutes module={familyModule} />
      </MemoryRouter>,
    );
    expect(screen.getByText('convite tok-1')).toBeTruthy();
  });

  it('redirects unknown paths to the first destination of the module', () => {
    render(
      <MemoryRouter initialEntries={['/qualquer']}>
        <StandaloneModuleRoutes module={familyModule} />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('layout família').textContent).toBe('membros');
  });
});
