// @vitest-environment jsdom
// RF-APP-NAV-001 a -010 (01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal) no shell do web-app.
import { SnackbarProvider } from '@mfp/ui';
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import {
  arrangeDestinations,
  configureMemberPreferences,
  isCurrentInMore,
  normalizeOrder,
  publishDestinationBadge,
  retryMemberPreferences,
  type ModuleId,
  type PreferencesUpdate,
} from '@mfp/web-navigation';
import { useDestinationSections, type FeatureModule } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { useEffect } from 'react';
import { Link, MemoryRouter, Navigate, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/app/App.tsx';
import { NavigationOrderStoreProvider } from '../src/navigation/navigation-context.tsx';
import { createMemoryNavigationOrderStore, createPreferencesNavigationOrderStore, type NavigationOrderStore } from '../src/navigation/order-store.ts';
import { RemoteRegistryProvider } from '../src/remotes/remote-context.tsx';
import { createRemoteRegistry, type RemoteLoader } from '../src/remotes/remote-registry.ts';

function Where() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="where">{pathname}</output>
      <button type="button" onClick={() => navigate(-1)}>
        voltar do navegador
      </button>
    </>
  );
}

/** Tela raiz de uma seção, com o seletor de seção que o shell fornece (RN-APP-NAV-008). */
function SectionRoot(props: { readonly title: string }) {
  const sections = useDestinationSections();
  return (
    <>
      <h1>{props.title}</h1>
      <input aria-label="Busca" />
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

async function renderShell(path: string, width = 390, user?: { readonly subject: string; readonly name: string; readonly email: string }, available: Partial<Record<ModuleId, FeatureModule>> = modules) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  const loader: RemoteLoader = { load: async (id) => available[id] };
  const registry = createRemoteRegistry({ loader, configured: Object.keys(available) });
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
  it('[RF-APP-NAV-002] C01, C02 e C03 barra, rail e gaveta pela classe de largura; C04 a largura decide', async () => {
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

  it('[RF-APP-NAV-003] C01 voltar a um destino retoma a posição de rolagem', async () => {
    await renderShell('/family', 900);
    fireEvent.click(await screen.findByRole('link', { name: 'Membros' }));
    const main = document.getElementById('conteudo')!;
    main.scrollTop = 240;
    fireEvent.scroll(main);
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Assistente' }));
    // The next screen starts at the top (the browser does it; here the test stands in for it).
    main.scrollTop = 0;
    fireEvent.scroll(main);
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(where()).toBe('/family/members/m1');
    expect(main.scrollTop).toBe(240);
    // What scrolls may be an element of the screen, of any class (the wide Family layout scrolls its own panes).
    const inner = () => main.firstElementChild as HTMLElement;
    inner().scrollTop = 130;
    fireEvent.scroll(inner());
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Assistente' }));
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(inner().scrollTop).toBe(130);
    inner().scrollTop = 0;
    fireEvent.scroll(inner());
    // Another screen of the same destination is ordinary navigation: nothing is put back.
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(where()).toBe('/family');
    main.scrollTop = 0;
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Assistente' }));
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(main.scrollTop).toBe(0);
  });

  it('[RF-TAR-LEMBRETE-005] uma tela aberta a partir de outro destino marca esse destino e não vira o último lugar do dela (DIV-1259)', async () => {
    const calendar: FeatureModule = {
      id: 'calendar',
      title: 'Calendário',
      routes: [{ path: 'calendar', children: [{ path: 'search', element: <Link to="/calendar/reminders?from=tasks">Lembretes</Link> }, { path: 'reminders', element: <h1>Lembretes</h1> }] }],
      navItems: [],
    };
    await renderShell('/calendar/search', 1300, undefined, { ...modules, tasks: page('tasks', 'tasks', 'Tarefas'), calendar });
    const marked = () => within(mainNav()).getAllByRole('link').filter((a) => a.getAttribute('aria-current')).map((a) => a.textContent);
    const reminders = await screen.findByRole('link', { name: 'Lembretes' });
    expect(marked()).toEqual(['Calendário']);
    fireEvent.click(reminders);
    await screen.findByRole('heading', { name: 'Lembretes' });
    expect(marked()).toEqual(['Tarefas']);
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Calendário' }));
    expect(where()).toBe('/calendar/search');
  });

  it('[RF-APP-NAV-003] C01 a entrada (/account/start) não vira o último lugar de Família', async () => {
    // Teste manual de 2026-12-13 (B1): depois do login, Família levava sempre de volta ao Início.
    await renderShell('/account/start', 900);
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(within(mainNav()).getByRole('link', { name: 'Família' }).getAttribute('href')).toBe('/family');
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Família' }));
    expect(where()).toBe('/family');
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

describe('RF-APP-NAV-006 Selo publicado ao entrar (cr01 CMP-007)', () => {
  function BadgeEffect() {
    useEffect(() => {
      publishDestinationBadge('family', { count: 2, label: '2 convites falharam' });
      return () => publishDestinationBadge('family', null);
    }, []);
    return null;
  }
  it('[RF-APP-NAV-006] C01 o shell desenha os sessionEffects dos módulos: o selo aparece no Início sem abrir Família', async () => {
    await renderShell('/home', 390, undefined, { ...modules, family: { ...modules.family!, sessionEffects: <BadgeEffect /> } });
    await screen.findByRole('heading', { name: 'Hoje' });
    await waitFor(() => expect(within(mainNav()).getByRole('link', { name: /Família/ }).textContent).toBe('2Família, 2 convites falharam'));
  });
});

describe('RF-SAU-EXECUCAO-015 Treino em andamento nas telas principais', () => {
  const withBar = { ...modules, workouts: { ...modules.workouts!, aboveNavigation: <a href="#treino">Treino em andamento</a> } };
  const bar = () => screen.queryByRole('link', { name: 'Treino em andamento' });

  it('[RF-SAU-EXECUCAO-015] C01 o shell desenha o cartão em cada tela principal, logo antes da barra de navegação', async () => {
    for (const path of ['/home', '/goals', '/measurements']) {
      await renderShell(path, 390, undefined, withBar);
      const link = await screen.findByRole('link', { name: 'Treino em andamento' });
      expect(document.getElementById('conteudo')!.lastElementChild).toBe(link);
      expect(link.compareDocumentPosition(mainNav()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      cleanup();
    }
  });

  it('[RF-SAU-EXECUCAO-015] C02 não aparece nas telas internas', async () => {
    await renderShell('/settings/navigation', 390, undefined, withBar);
    await screen.findByRole('heading', { level: 1 });
    await act(async () => {});
    expect(bar()).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-015] C05 Tela larga: na área de conteúdo, fora da barra lateral', async () => {
    await renderShell('/home', 1280, undefined, withBar);
    const link = await screen.findByRole('link', { name: 'Treino em andamento' });
    expect(document.getElementById('conteudo')!.contains(link)).toBe(true);
    expect(mainNav().contains(link)).toBe(false);
  });

  it('[RF-SAU-EXECUCAO-015] C08 Aviso com o cartão na tela: o aviso sobe para cima do cartão, e volta ao lugar sem ele', async () => {
    // jsdom lays the page out 1024 px wide; the phone is measured in the capture objetivos-aviso-com-treino.
    const style = document.createElement('style');
    style.textContent = readFileSync('../../../pacotes/ui-web/src/styles.css', 'utf8');
    document.head.append(style);
    const bottom = async (aboveNavigation: React.ReactNode) => {
      const goals = { ...modules.goals!, aboveNavigation: <SnackbarProvider>{null}</SnackbarProvider> };
      await renderShell('/goals', 390, undefined, { ...modules, goals, workouts: { ...modules.workouts!, aboveNavigation } });
      await screen.findByRole('heading', { level: 1 });
      const value = getComputedStyle(document.querySelector('.mfp-snackbar-host')!).bottom;
      cleanup();
      return value;
    };
    expect(await bottom(<a href="#treino" className="mfp-session-bar">Treino em andamento</a>)).toBe('84px');
    expect(await bottom(null)).not.toBe('84px');
    style.remove();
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

  it('[RF-APP-NAV-007] C02 o membro escolhido acompanha a troca de seção', async () => {
    await renderShell('/workouts?member=theo');
    const sections = await screen.findByRole('navigation', { name: 'Seções de saúde' });
    expect(within(sections).getByRole('link', { name: 'Objetivos' }).getAttribute('href')).toBe('/goals?member=theo');
    expect(within(sections).getByRole('link', { name: 'Medidas' }).getAttribute('href')).toBe('/measurements?member=theo');
    fireEvent.click(within(sections).getByRole('link', { name: 'Objetivos' }));
    expect(where()).toBe('/goals');
    // Still chosen in the next section.
    expect(within(screen.getByRole('navigation', { name: 'Seções de saúde' })).getByRole('link', { name: 'Treinos' }).getAttribute('href')).toBe('/workouts?member=theo');
  });

  it('[RF-APP-NAV-007] C03 seção lembrada ao voltar ao destino', async () => {
    await renderShell('/measurements');
    await screen.findByRole('heading', { name: 'Medidas' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Início' }));
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Saúde' }));
    expect(where()).toBe('/measurements');
  });

  it('[RF-APP-NAV-007] C04 seções na gaveta; C05 Alimentação abre em Diário', async () => {
    await renderShell('/home', 1300);
    await screen.findByRole('heading', { name: 'Hoje' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Alimentação' }));
    expect(where()).toBe('/diary');
    expect([...mainNav().querySelectorAll('.mfp-nav-rail__section')].map((a) => a.textContent)).toEqual(['Diário', 'Cardápio', 'Receitas', 'Alimentos']);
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
    expect(paths).toEqual(['/home', '/diary', '/workouts', '/assistant', '/family']);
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

  it('[RF-APP-NAV-010] C01 depois de salvar, o app confirma "Ordem da navegação salva"', async () => {
    await renderShell('/settings/navigation');
    fireEvent.click(await screen.findByRole('button', { name: 'Mover Assistente para cima' }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    const saved = await screen.findByText('Ordem da navegação salva');
    expect(saved.closest('.mfp-snackbar-host')?.getAttribute('data-message')).toBe('navigation-order');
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

  it('[RF-APP-NAV-010] C07 restaurar desfaz a ordem e os atalhos mudados na tela, também de quem nunca salvou (DIV-2672)', async () => {
    await renderShell('/settings/navigation');
    const list = () => screen.getAllByRole('button', { name: /^Mover .* para cima$/ }).map((b) => b.getAttribute('aria-label'));
    const checked = () => screen.getAllByRole('checkbox').filter((c) => (c as HTMLInputElement).checked).map((c) => c.closest('label')?.textContent);
    await screen.findByRole('button', { name: 'Restaurar padrão' });
    const [before, shortcuts] = [list(), checked()];
    fireEvent.click(screen.getByRole('checkbox', { name: /Receitas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Mover Assistente para cima' }));
    expect(list()).not.toEqual(before);
    expect(checked()).not.toEqual(shortcuts);
    fireEvent.click(screen.getByRole('button', { name: 'Restaurar padrão' }));
    fireEvent.click(within(screen.getByRole('alertdialog', { name: 'Restaurar a ordem padrão?' })).getByRole('button', { name: 'Restaurar' }));
    expect(list()).toEqual(before);
    expect(checked()).toEqual(shortcuts);
    expect((screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('[RF-APP-NAV-010] C07 restaurar desfaz também só os atalhos mudados, de quem nunca salvou (DIV-2672)', async () => {
    await renderShell('/settings/navigation');
    const restore = await screen.findByRole('button', { name: 'Restaurar padrão' });
    const recipes = () => screen.getByRole('checkbox', { name: /Receitas/ }) as HTMLInputElement;
    const before = recipes().checked;
    expect((restore as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(recipes());
    expect(recipes().checked).toBe(!before);
    fireEvent.click(restore);
    fireEvent.click(within(screen.getByRole('alertdialog', { name: 'Restaurar a ordem padrão?' })).getByRole('button', { name: 'Restaurar' }));
    expect(recipes().checked).toBe(before);
    expect((restore as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('RF-APP-DADOS-005 Preferências sem conexão', () => {
  afterEach(() => configureMemberPreferences(null));

  it('[RF-APP-DADOS-005] C01 Preferência sem conexão: salvar a ordem sem rede muda a barra na hora e envia quando a conexão volta', async () => {
    let online = false;
    const saved: PreferencesUpdate[] = [];
    configureMemberPreferences({
      load: async () => ({ dismissedNotices: [] }),
      save: async (update) => {
        if (!online) throw new TypeError('Failed to fetch');
        saved.push(update);
      },
    });
    store = createPreferencesNavigationOrderStore();
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    cleanup();
    await renderShell('/settings/navigation');
    fireEvent.click(await screen.findByRole('button', { name: 'Mover Assistente para cima' }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    cleanup();
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(labels()).toEqual(['Início', 'Alimentação', 'Assistente', 'Saúde', 'Família']);
    expect(saved).toEqual([]);
    online = true;
    await retryMemberPreferences();
    expect(saved.at(-1)?.navigationOrder?.value).toEqual(['home', 'nutrition', 'assistant', 'health', 'family']);
  });
});

describe('RF-APP-NAV-008 Mesma navegação para o dependente', () => {
  it('[RF-APP-NAV-008] C01 a dependente com conta vinculada vê os mesmos cinco destinos, na mesma ordem', async () => {
    await renderShell('/home', 390, { subject: 'dependent-lia', name: 'Lia', email: 'lia@example.test' });
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(labels()).toEqual(['Início', 'Alimentação', 'Saúde', 'Assistente', 'Família']);
  });
});

describe('Lacunas da navegação principal no web', () => {
  it('[RF-APP-NAV-001] C03 módulo que ainda não existe não aparece, nem desativado', async () => {
    const { assistant: _unreleased, ...released } = modules;
    await renderShell('/home', 390, undefined, released);
    await screen.findByRole('heading', { name: 'Hoje' });
    expect(labels()).toEqual(['Início', 'Alimentação', 'Saúde', 'Família']);
    expect(within(mainNav()).queryByText('Assistente')).toBeNull();
  });

  it('[RF-APP-NAV-001] C04 destino novo entra no fim da ordem salva pelo membro', () => {
    expect(normalizeOrder(['home', 'assistant', 'nutrition', 'health'])).toEqual(['home', 'assistant', 'nutrition', 'health', 'family', 'tasks', 'calendar']);
  });

  it('[RF-APP-NAV-002] C05 mudar a largura não perde o lugar', async () => {
    await renderShell('/family/members/m1', 390);
    await screen.findByRole('heading', { name: 'Perfil do membro' });
    expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).toBeNull();
    act(() => {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 900 });
      window.dispatchEvent(new Event('resize'));
    });
    expect(mainNav().className).toBe('mfp-nav-rail');
    expect(where()).toBe('/family/members/m1');
    expect(within(mainNav()).getByRole('link', { current: 'page' }).textContent).toBe('Família');
  });

  it('[RF-APP-NAV-004] C03 teclado no navegador: cada destino é um link focável que abre com Enter', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    for (const link of within(mainNav()).getAllByRole('link')) {
      expect(link.tagName).toBe('A');
      expect(link.getAttribute('href')).toBeTruthy();
      expect(link.getAttribute('tabindex')).not.toBe('-1');
      link.focus();
      expect(document.activeElement).toBe(link);
    }
  });

  it('[RF-APP-NAV-005] C02 telas raiz com navegação', async () => {
    for (const path of ['/home', '/menu', '/workouts', '/assistant', '/family']) {
      await renderShell(path);
      await screen.findByTestId('where');
      expect(await screen.findByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
      cleanup();
    }
  });

  it('[RF-APP-NAV-005] C05 teclado aberto esconde a barra', async () => {
    const vv = Object.assign(new EventTarget(), { height: 768 });
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: vv });
    try {
      await renderShell('/home');
      await screen.findByRole('heading', { name: 'Hoje' });
      expect(mainNav()).toBeTruthy();
      act(() => {
        screen.getByRole('textbox', { name: 'Busca' }).focus();
        vv.height = 400;
        vv.dispatchEvent(new Event('resize'));
      });
      expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).toBeNull();
    } finally {
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: undefined });
    }
  });

  it('[RF-APP-NAV-006] C02 novidade comum não leva selo', async () => {
    await renderShell('/home');
    await screen.findByRole('heading', { name: 'Hoje' });
    act(() => publishDestinationBadge('nutrition', { count: 0, label: 'cardápio atualizado' }));
    expect(within(mainNav()).getByRole('link', { name: 'Alimentação' }).textContent).toBe('Alimentação');
  });

  it('[RF-APP-NAV-007] C07 voltar do navegador leva à seção anterior', async () => {
    await renderShell('/workouts');
    const sections = await screen.findByRole('navigation', { name: 'Seções de saúde' });
    fireEvent.click(within(sections).getByRole('link', { name: 'Objetivos' }));
    expect(where()).toBe('/goals');
    fireEvent.click(screen.getByRole('button', { name: 'voltar do navegador' }));
    expect(where()).toBe('/workouts');
    expect(within(mainNav()).getByRole('link', { current: 'page' }).textContent).toBe('Saúde');
  });

  it('[RF-APP-NAV-009] C02 recarregar mantém o lugar', async () => {
    // Recarregar = abrir de novo o mesmo endereço.
    await renderShell('/goals');
    await screen.findByRole('heading', { name: 'Objetivos' });
    expect(within(mainNav()).getByRole('link', { current: 'page' }).textContent).toBe('Saúde');
    expect(within(screen.getByRole('navigation', { name: 'Seções de saúde' })).getByRole('link', { current: 'page' }).textContent).toBe('Objetivos');
  });

  it('[RF-APP-NAV-009] C03 voltar e avançar do navegador', async () => {
    await renderShell('/family');
    await screen.findByRole('link', { name: 'Membros' });
    fireEvent.click(within(mainNav()).getByRole('link', { name: 'Saúde' }));
    expect(where()).toBe('/workouts');
    fireEvent.click(screen.getByRole('button', { name: 'voltar do navegador' }));
    expect(where()).toBe('/family');
  });

  it('[RF-APP-NAV-010] C03 mais de cinco destinos na barra: quatro e Mais; C05 destino atual dentro de Mais; C06 gaveta mostra todos', () => {
    const seven = ['home', 'nutrition', 'health', 'assistant', 'family', 'calendar', 'shopping'];
    const { bar, more, drawer } = arrangeDestinations(seven);
    expect(bar).toEqual(['home', 'nutrition', 'health', 'assistant']);
    expect(more).toEqual(['family', 'calendar', 'shopping']);
    expect(drawer).toEqual(seven);
    expect(isCurrentInMore(seven, 'calendar')).toBe(true);
    expect(isCurrentInMore(seven, 'health')).toBe(false);
  });
});

describe('RF-INI-ATALHO-002 Escolher os atalhos do Início (Personalizar navegação)', () => {
  it('[RF-INI-ATALHO-002] C01 Escolher atalhos: Receitas e Medidas, na ordem marcada', async () => {
    await renderShell('/settings/navigation');
    await screen.findByRole('heading', { name: 'Atalhos no Início' });
    expect(screen.getByText('Até 4 atalhos')).toBeTruthy();
    fireEvent.click(screen.getByRole('checkbox', { name: /Receitas/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Medidas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(store.getShortcuts('dev-user')).toEqual(['nutrition/recipes', 'health/measurements']);
    expect(store.get('dev-user')).toBeNull();
  });

  it('[RF-INI-ATALHO-002] C02 Limite de atalhos: com quatro marcados, as outras opções ficam indisponíveis', async () => {
    store.setShortcuts('dev-user', ['nutrition/recipes', 'health/measurements', 'health/workouts', 'nutrition/diary']);
    await renderShell('/settings/navigation');
    await screen.findByRole('heading', { name: 'Atalhos no Início' });
    expect((screen.getByRole('checkbox', { name: /Assistente/ }) as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole('checkbox', { name: /Receitas/ }) as HTMLInputElement).disabled).toBe(false);
  });

  it('[RF-INI-ATALHO-003] C03 Restaurar padrão também devolve os atalhos ao padrão', async () => {
    store.setShortcuts('dev-user', ['nutrition/recipes']);
    await renderShell('/settings/navigation');
    fireEvent.click(await screen.findByRole('button', { name: 'Restaurar padrão' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Restaurar a ordem padrão?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Restaurar' }));
    expect(store.getShortcuts('dev-user')).toBeNull();
  });
});
