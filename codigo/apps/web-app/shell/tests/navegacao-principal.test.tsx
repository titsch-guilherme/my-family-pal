// @vitest-environment jsdom
// RF-APP-NAV-001 a -010 (01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal) no shell do web-app.
import { createDevSessionProvider } from '@mfp/web-auth';
import { parseRuntimeConfig } from '@mfp/web-config';
import { publishDestinationBadge, type ModuleId } from '@mfp/web-navigation';
import { useDestinationSections, type FeatureModule } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Link, MemoryRouter, Navigate, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/app/App.tsx';
import { NavigationOrderStoreProvider } from '../src/navigation/navigation-context.tsx';
import { createMemoryNavigationOrderStore, type NavigationOrderStore } from '../src/navigation/order-store.ts';
import { RemoteRegistryProvider } from '../src/remotes/remote-context.tsx';
import { createRemoteRegistry, type RemoteLoader } from '../src/remotes/remote-registry.ts';

function Where() {
  const { pathname } = useLocation();
  return <output data-testid="where">{pathname}</output>;
}

/** Tela raiz de uma seção, com o seletor de seção que o shell fornece (RN-APP-NAV-008). */
function SectionRoot(props: { readonly title: string }) {
  const sections = useDestinationSections();
  return (
    <>
      <h1>{props.title}</h1>
      {sections ? (
        <nav aria-label={sections.label}>
          {sections.sections.map((s) => (
            <Link key={s.id} to={s.to} aria-current={s.current ? 'page' : undefined}>
              {s.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </>
  );
}

const page = (moduleId: ModuleId, path: string, title: string, children: FeatureModule['routes'][number]['children'] = []): FeatureModule => ({
  id: moduleId,
  title,
  routes: [{ path, children: [{ index: true, element: <SectionRoot title={title} /> }, ...(children ?? [])] }],
  navItems: [],
});

const modules: Partial<Record<ModuleId, FeatureModule>> = {
  account: { id: 'account', title: 'Conta', routes: [{ path: 'account', children: [{ path: 'start', element: <Navigate to="/home" replace /> }] }], navItems: [] },
  home: page('home', 'home', 'Hoje'),
  menu: page('menu', 'menu', 'Cardápio da semana'),
  recipes: page('recipes', 'recipes', 'Receitas'),
  foods: page('foods', 'foods', 'Alimentos'),
  workouts: page('workouts', 'workouts', 'Treinos'),
  goals: {
    id: 'goals',
    title: 'Objetivos',
    routes: [
      { path: 'goals', children: [{ index: true, element: <SectionRoot title="Objetivos" /> }] },
      { path: 'measurements', children: [{ index: true, element: <SectionRoot title="Medidas" /> }] },
    ],
    navItems: [],
  },
  assistant: page('assistant', 'assistant', 'Assistente'),
  family: {
    id: 'family',
    title: 'Família',
    routes: [
      { path: 'family', children: [{ index: true, element: <Link to="/family/members/m1">Membros</Link> }, { path: 'members/:id', element: <h1>Perfil do membro</h1> }] },
      { path: 'invite', children: [{ path: ':token', element: <p>convite</p> }] },
    ],
    navItems: [],
  },
};

let store: NavigationOrderStore;

async function renderShell(path: string, width = 390, user?: { readonly subject: string; readonly name: string; readonly email: string }) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  const loader: RemoteLoader = { load: async (id) => modules[id] };
  const registry = createRemoteRegistry({ loader, configured: Object.keys(modules) });
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } });
  const session = createDevSessionProvider({ autoSignIn: true, ...(user ? { user } : {}) });
  await session.initialize();
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', session, fetch: async () => Response.json({}) });
  await registry.preloadAll();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <RemoteRegistryProvider registry={registry}>
        <NavigationOrderStoreProvider store={store}>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
            <Where />
          </MemoryRouter>
        </NavigationOrderStoreProvider>
      </RemoteRegistryProvider>
    </WebRuntimeProvider>,
  );
}

const mainNav = () => screen.getByRole('navigation', { name: 'Navegação principal' });
const labels = () => within(mainNav()).getAllByRole('link').map((a) => a.textContent);
const where = () => screen.getByTestId('where').textContent;

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  store = createMemoryNavigationOrderStore();
});
afterEach(() => {
  cleanup();
  publishDestinationBadge('family', null);
});

describe('RF-APP-NAV-001 Destinos principais e ordem padrão', () => {
  it('[RF-APP-NAV-001] C01 os cinco destinos, na ordem padrão, com rótulo escrito', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(labels()).toEqual(['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família']);
    expect(mainNav().className).toBe('mfp-tab-bar');
  });

  it('[RF-APP-NAV-001] C02 mesma ordem e nomes no rail e na gaveta', async () => {
    await renderShell('/home', 900);
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(mainNav().className).toBe('mfp-nav-rail');
    expect(labels()).toEqual(['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família']);
    cleanup();
    await renderShell('/home', 1300);
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(mainNav().className).toBe('mfp-nav-rail mfp-nav-rail--expanded');
    expect(labels()).toEqual(['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família']);
  });
});

describe('RF-APP-NAV-002 Forma pela largura da janela', () => {
  it('[RF-APP-NAV-002] C01-C03 barra, rail e gaveta pela classe de largura; C04 a largura decide', async () => {
    for (const [width, cls] of [[599, 'mfp-tab-bar'], [600, 'mfp-nav-rail'], [1199, 'mfp-nav-rail'], [1200, 'mfp-nav-rail mfp-nav-rail--expanded']] as const) {
      await renderShell('/home', width);
      await screen.findByRole('heading', { name: 'Hoje' });
      expect(mainNav().className).toBe(cls);
      cleanup();
    }
  });
});

describe('RF-APP-NAV-003 Trocar de destino sem perder o lugar', () => {
  it('[RF-APP-NAV-003] C01 voltar a um destino retoma onde parou', async () => {
    await renderShell('/family', 900);
    fireEvent.click(await screen.findByRole('link', { name: 'Membros' }));
    expect(where()).toBe('/family/members/m1');
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Assistente' }));
    expect(where()).toBe('/assistant');
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(where()).toBe('/family/members/m1');
  });

  it('[RF-APP-NAV-003] C03 tocar no destino atual numa tela interna volta à raiz', async () => {
    await renderShell('/family/members/m1', 900);
    await screen.findByRole('heading', { name: 'Perfil do membro' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(where()).toBe('/family');
  });

  it('[RF-APP-NAV-003] C04 tocar no destino atual já na raiz rola ao topo, sem navegar', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    const main = document.getElementById('conteudo')!;
    let scrolled = false;
    main.scrollTop = 300;
    main.scrollTo = (() => {
      scrolled = true;
    }) as typeof main.scrollTo;
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Início' }));
    expect(where()).toBe('/home');
    expect(scrolled).toBe(true);
  });
});

describe('RF-APP-NAV-004 Destino atual visível e anunciado', () => {
  it('[RF-APP-NAV-004] C01/C02 destino atual com aria-current e cor do módulo; navegação nomeada', async () => {
    await renderShell('/goals');
    await screen.findByRole('heading', { name: 'Objetivos' });
    const current = within(mainNav()).getByRole('link', { current: 'page' });
    expect(current.textContent).toBe('Saúde');
    expect(current.getAttribute('data-module')).toBe('saude');
  });
});

describe('RF-APP-NAV-005 Onde a navegação aparece', () => {
  it('[RF-APP-NAV-005] C01 telas de entrada sem navegação', async () => {
    await renderShell('/invite/abc');
    await screen.findByText('convite');
    expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).toBeNull();
  });

  it('[RF-APP-NAV-005] C03 tela interna no celular: sem barra; C04 em tela larga: rail continua', async () => {
    await renderShell('/family/members/m1');
    await screen.findByRole('heading', { name: 'Perfil do membro' });
    expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).toBeNull();
    cleanup();
    await renderShell('/family/members/m1', 700);
    await screen.findByRole('heading', { name: 'Perfil do membro' });
    expect(mainNav().className).toBe('mfp-nav-rail');
  });
});

describe('RF-APP-NAV-006 Selo de atenção', () => {
  it('[RF-APP-NAV-006] C01 selo com número e texto para o leitor de tela; C03 some quando resolvido', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    act(() => publishDestinationBadge('family', { count: 1, label: '1 convite falhou' }));
    const family = within(mainNav()).getByRole('link', { name: /Família/ });
    expect(family.textContent).toBe('1Família, 1 convite falhou');
    act(() => publishDestinationBadge('family', null));
    expect(within(mainNav()).getByRole('link', { name: /Família/ }).textContent).toBe('Família');
  });
});

describe('RF-APP-NAV-007 Seções dentro de um destino', () => {
  it('[RF-APP-NAV-007] C01 Saúde abre em Treinos com o seletor Treinos · Objetivos · Medidas', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Saúde' }));
    expect(where()).toBe('/workouts');
    const sections = screen.getByRole('navigation', { name: 'Seções de saúde' });
    expect(within(sections).getAllByRole('link').map((a) => a.textContent)).toEqual(['Treinos', 'Objetivos', 'Medidas']);
    expect(within(sections).getByRole('link', { current: 'page' }).textContent).toBe('Treinos');
  });

  it('[RF-APP-NAV-007] C03 seção lembrada ao voltar ao destino', async () => {
    await renderShell('/measurements');
    await screen.findByRole('heading', { name: 'Medidas' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Início' }));
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Saúde' }));
    expect(where()).toBe('/measurements');
  });

  it('[RF-APP-NAV-007] C04 seções na gaveta; C05 Alimentação abre em Cardápio', async () => {
    await renderShell('/home', 1300);
    await screen.findByRole('heading', { name: 'Hoje' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Alimentação' }));
    expect(where()).toBe('/menu');
    expect([...mainNav().querySelectorAll('.mfp-nav-rail__section')].map((a) => a.textContent)).toEqual(['Cardápio', 'Receitas', 'Alimentos']);
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Receitas' }));
    expect(where()).toBe('/recipes');
  });
});

describe('RF-APP-NAV-009 Endereços', () => {
  it('[RF-APP-NAV-009] C01 endereço de cada destino', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    const paths = ['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família'].map((name) => {
      fireEvent.click(within(mainNav()).getByRole('link', { name }));
      return where();
    });
    expect(paths).toEqual(['/home', '/menu', '/workouts', '/assistant', '/family']);
  });
});

describe('RF-APP-NAV-010 Ordem configurável', () => {
  it('[RF-APP-NAV-010] C01 reordenar: Assistente em segundo; C02 Início fixo; C08 a ordem é do membro', async () => {
    await renderShell('/settings/navigation');
    const page = await screen.findByRole('heading', { name: 'Personalizar navegação' });
    expect(page).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mover Início para baixo' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mover Assistente para cima' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mover Assistente para cima' }));
    expect(screen.getByText('Assistente, posição 2').getAttribute('aria-live')).toBe('polite');
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(store.get('dev-user')?.order).toEqual(['home', 'assistant', 'nutrition', 'health', 'family']);
    expect(store.get('outra-pessoa')).toBeNull();
  });

  it('[RF-APP-NAV-010] C07 restaurar a ordem padrão, com confirmação', async () => {
    store.set('dev-user', ['home', 'family', 'assistant', 'health', 'nutrition']);
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(labels()).toEqual(['Início', 'Família', 'Assistente', 'Saúde', 'Alimentação']);
    cleanup();
    await renderShell('/settings/navigation');
    fireEvent.click(await screen.findByRole('button', { name: 'Restaurar padrão' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Restaurar a ordem padrão?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Restaurar' }));
    expect(store.get('dev-user')).toBeNull();
  });
});

describe('RF-APP-NAV-008 Mesma navegação para o dependente', () => {
  it('[RF-APP-NAV-008] C01 a dependente com conta vinculada vê os mesmos cinco destinos, na mesma ordem', async () => {
    await renderShell('/home', 390, { subject: 'dependent-lia', name: 'Lia', email: 'lia@exemplo.com' });
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(labels()).toEqual(['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família']);
  });
});
