// @vitest-environment jsdom
// Mocked cases of module 07 (07-inicio) in the web-app: the Home screen with a fake gateway (no network).
import { parseRuntimeConfig } from '@mfp/web-config';
import { configureMemberPreferences, DESTINATIONS, getMemberPreferences, resolveShortcuts, type PreferencesBackend } from '@mfp/web-navigation';
import { MainNavigationProvider, type MainNavigationValue } from '@mfp/web-navigation/react';
import { SnackbarProvider } from '@mfp/ui';
import { HttpError } from '@mfp/web-networking';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeHomeGateway } from '../src/adapters/outbound/fake-home-gateway.ts';
import { HomePage } from '../src/adapters/inbound/ui/HomePage.tsx';
import { HomeDependenciesProvider } from '../src/di/home-dependencies.tsx';
import type { HomeGateway } from '../src/domain/home-gateway.ts';

document.documentElement.lang = 'pt-BR';

function Where() {
  return <output data-testid="where">{useLocation().pathname + useLocation().search}</output>;
}

const saved: unknown[] = [];
const backend: PreferencesBackend = { load: async () => ({ dismissedNotices: [] }), save: async (u) => void saved.push(u) };

async function renderHome(options: { readonly gateway?: Partial<HomeGateway>; readonly navigation?: Partial<MainNavigationValue> } = {}) {
  const gateway = { ...createFakeHomeGateway(0), ...options.gateway };
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  // The defaults of the app stay (a read is fresh for 30 s, DIV-210); only the retries go.
  const defaults = runtime.queryClient.getDefaultOptions();
  runtime.queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retry: false } });
  const navigation: MainNavigationValue = { launched: DESTINATIONS.map((d) => d.id), shortcuts: [], ...options.navigation };
  render(
    <WebRuntimeProvider runtime={runtime}>
      <HomeDependenciesProvider gateway={gateway}>
        <MainNavigationProvider value={navigation}>
          <MemoryRouter initialEntries={['/home']}>
            <SnackbarProvider>
            <Routes>
              <Route path="/home" element={<HomePage />} />
              <Route path="*" element={<p>outra tela <Link to="/home">voltar ao Início</Link></p>} />
            </Routes>
            </SnackbarProvider>
            <Where />
          </MemoryRouter>
        </MainNavigationProvider>
      </HomeDependenciesProvider>
    </WebRuntimeProvider>,
  );
  await screen.findByRole('heading', { level: 1, name: /Guilherme/ });
}

const at = (hh: number, mm = 0) => vi.setSystemTime(new Date(2026, 11, 8, hh, mm));
const where = () => screen.getByTestId('where').textContent;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  at(19, 30);
  saved.length = 0;
  configureMemberPreferences(backend);
  await act(async () => {});
});
const setOnline = async (value: boolean) => {
  Object.defineProperty(navigator, 'onLine', { configurable: true, value });
  await act(async () => void window.dispatchEvent(new Event(value ? 'online' : 'offline')));
};

afterEach(async () => {
  await setOnline(true);
  cleanup();
  configureMemberPreferences(null);
  vi.useRealTimers();
});

describe('RF-INI-RESUMO-001 Saudação com o nome e a data', () => {
  it('[RF-INI-RESUMO-001] C03 Boa noite e C07 data por extenso no idioma do app', async () => {
    await renderHome();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Boa noite, Guilherme');
    expect(screen.getByText('Terça-feira, 8 de dezembro')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-001] C01 Bom dia às 9h', async () => {
    at(9);
    await renderHome();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bom dia, Guilherme');
  });
  it('[RF-INI-RESUMO-001] C08 Avatar leva ao próprio perfil', async () => {
    await renderHome();
    fireEvent.click(screen.getByRole('link', { name: 'Seu perfil' }));
    expect(where()).toBe('/account/profile');
  });
});

describe('RF-INI-RESUMO-002 Pilha de avisos que pedem ação', () => {
  it('[RF-INI-RESUMO-002] C02 Pilha com mais de um aviso: o do topo e "1 de 2"', async () => {
    await renderHome();
    expect(await screen.findByText('O convite para Ana não foi entregue')).toBeTruthy();
    expect(screen.getByText('1 de 2')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-002] C03 Dispensar mostra o próximo, e a dispensa vai para o serviço (RF-INI-RESUMO-007 C04)', async () => {
    await renderHome();
    const card = (await screen.findByText('O convite para Ana não foi entregue')).closest('section')!;
    fireEvent.click(within(card).getByRole('button', { name: 'Dispensar' }));
    expect(await screen.findByText('O rascunho do cardápio está pronto para você revisar')).toBeTruthy();
    expect(screen.getByText('Semana de 7 a 13 de dezembro')).toBeTruthy();
    expect(getMemberPreferences().preferences.dismissedNotices.map((n) => n.key)).toEqual(['failed-invite:I-ANA']);
  });
  it('[RF-INI-RESUMO-002] C06 Nada pendente: sem pilha', async () => {
    await renderHome({ gateway: { failedInvites: async () => [], weekMenu: async (_f, weekStart) => ({ menuId: 'M', weekStart, status: 'approved', meals: [] }) } });
    await screen.findByText(/Próximo treino/);
    expect(screen.queryByText('Dispensar')).toBeNull();
  });
});

describe('RF-INI-RESUMO-003 Próxima refeição da família', () => {
  it('[RF-INI-RESUMO-003] C03 Jantar e C07 selo Rascunho; tocar abre a refeição no cardápio', async () => {
    await renderHome();
    const card = (await screen.findByText('Salada de grão-de-bico')).closest('a')!;
    expect(within(card).getByText('Próxima refeição · Jantar')).toBeTruthy();
    expect(within(card).getByText('Rascunho')).toBeTruthy();
    fireEvent.click(card);
    expect(where()).toBe('/menu?week=2026-12-07&day=2026-12-08');
  });
  it('[RF-INI-RESUMO-003] C08 Semana sem cardápio: sem cartão e com o aviso "Gerar cardápio"', async () => {
    await renderHome({ gateway: { weekMenu: async () => null, failedInvites: async () => [] } });
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(screen.queryByText(/Próxima refeição/)).toBeNull();
  });
});

describe('RF-INI-RESUMO-004 Próximo treino de quem está usando', () => {
  it('[RF-INI-RESUMO-004] C01 Próximo treino · Amanhã 18:00; tocar abre o treino em Saúde', async () => {
    await renderHome();
    const card = (await screen.findByText('Treino A — Peito e tríceps')).closest('a')!;
    expect(within(card).getByText('Próximo treino · Amanhã 18:00')).toBeTruthy();
    fireEvent.click(card);
    expect(where()).toBe('/workouts/W-TREINO-A');
  });
  it('[RF-INI-RESUMO-004] C02 Sem plano: sem cartão; C03 só o próprio treino é pedido', async () => {
    const asked: string[] = [];
    await renderHome({ gateway: { workoutPlan: async (_f, memberId) => (asked.push(memberId), { active: null, next: null }) } });
    await screen.findByText('Salada de grão-de-bico');
    expect(screen.queryByText(/Próximo treino/)).toBeNull();
    expect(asked).toEqual(['M-GUILHERME']);
  });
});

describe('RF-INI-RESUMO-005 e -006 Assistente', () => {
  it('[RF-INI-RESUMO-005] C01 Abrir o assistente pelo Início', async () => {
    await renderHome();
    fireEvent.click(screen.getByText('Peça algo ao assistente…'));
    expect(where()).toBe('/assistant');
  });
  it('[RF-INI-RESUMO-006] C01 Módulos futuros não aparecem: sem Assistente, sem atalho nem passo', async () => {
    await renderHome({ navigation: { launched: ['home', 'nutrition', 'health', 'family'] } });
    await screen.findByText('Salada de grão-de-bico');
    expect(screen.queryByText('Peça algo ao assistente…')).toBeNull();
  });
});

describe('RF-INI-RESUMO-007 Carregamento, erro e sem conexão', () => {
  it('[RF-INI-RESUMO-007] C01 Um cartão falha, os outros continuam', async () => {
    let fail = true;
    await renderHome({
      gateway: {
        workoutPlan: async () => {
          if (fail) throw new Error('health down');
          return createFakeHomeGateway(0).workoutPlan('F', 'M');
        },
      },
    });
    expect(await screen.findByText('Não foi possível carregar o treino')).toBeTruthy();
    expect(screen.getByText('Salada de grão-de-bico')).toBeTruthy();
    fail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Treino A — Peito e tríceps')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-007] C01 Um cartão recusado por excesso de pedidos (429) tenta de novo sozinho', async () => {
    let refused = 1;
    await renderHome({
      gateway: {
        workoutPlan: async () => {
          if (refused-- > 0) throw new HttpError({ kind: 'http', status: 429, correlationId: 'test' });
          return createFakeHomeGateway(0).workoutPlan('F', 'M');
        },
      },
    });
    expect(await screen.findByText('Treino A — Peito e tríceps', undefined, { timeout: 3000 })).toBeTruthy();
    expect(screen.queryByText('Não foi possível carregar o treino')).toBeNull();
  });
  it('[RF-INI-RESUMO-007] C02 Sem conexão: o resumo carregado fica com o aviso e a hora', async () => {
    await renderHome();
    await screen.findByText('Treino A — Peito e tríceps');
    await setOnline(false);
    expect(screen.getByText(/^Sem conexão, mostrando dados de \d{2}:\d{2}$/)).toBeTruthy();
    expect(screen.getByText('Salada de grão-de-bico')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-007] C05 Carregando pela primeira vez: espaço reservado', async () => {
    const gateway = createFakeHomeGateway(0);
    const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
    const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
    render(
      <WebRuntimeProvider runtime={runtime}>
        <HomeDependenciesProvider gateway={{ ...gateway, myContext: () => new Promise(() => undefined) }}>
          <MemoryRouter initialEntries={['/home']}>
            <HomePage />
          </MemoryRouter>
        </HomeDependenciesProvider>
      </WebRuntimeProvider>,
    );
    expect(screen.getByLabelText('Carregando o Início').getAttribute('aria-busy')).toBe('true');
  });
  // cr01 CMP-003: a refresh that fails is not "Atualizado"; the summary stays with the banner and the time.
  it('[RF-APP-DADOS-002] C03 Atualizar que falha mantém o resumo, avisa e não anuncia "Atualizado"', async () => {
    let fail = false;
    const real = createFakeHomeGateway(0);
    await renderHome({ gateway: { myContext: async (...args: Parameters<typeof real.myContext>) => {
      if (fail) throw new Error('503');
      return real.myContext(...args);
    } } });
    await screen.findByText('Treino A — Peito e tríceps');
    fail = true;
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(await screen.findAllByText(/^Não foi possível atualizar, mostrando dados de \d{2}:\d{2}$/)).toBeTruthy();
    expect(screen.queryByText('Atualizado')).toBeNull();
    expect(screen.getByText('Salada de grão-de-bico')).toBeTruthy();
  });
  // cr01 CMP-004: on the phone the button stays for screen readers and the keyboard, hidden on screen.
  it('[RF-APP-DADOS-002] C03 no celular "Atualizar" fica para leitor de tela e teclado', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    await renderHome();
    expect(screen.getByRole('button', { name: 'Atualizar' }).classList.contains('mfp-assistive-only')).toBe(true);
  });
  it('[RF-INI-RESUMO-007] C04 Ação sem conexão: "Gerar cardápio" não abre e avisa', async () => {
    await renderHome({ gateway: { weekMenu: async () => null, failedInvites: async () => [] } });
    const action = await screen.findByRole('link', { name: 'Gerar cardápio' });
    await setOnline(false);
    fireEvent.click(action);
    expect(where()).toBe('/home');
    expect(await screen.findByText('Sem conexão. Tente quando estiver online')).toBeTruthy();
  });
});

describe('RF-INI-PASSOS Primeiros passos', () => {
  const freshFamily: Partial<HomeGateway> = { otherMembers: async () => 0, recipes: async () => 0, ownWorkouts: async () => 0, ownConversations: async () => 0 };
  it('[RF-INI-PASSOS-001] C01 Família recém-criada e C02 cada passo leva à tela certa', async () => {
    await renderHome({ gateway: freshFamily });
    const card = (await screen.findByRole('heading', { name: 'Primeiros passos' })).closest('section')!;
    expect(within(card).getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Adicionar membros',
      'Cadastrar a primeira receita',
      'Cadastrar o primeiro treino',
      'Falar com o assistente',
    ]);
    fireEvent.click(within(card).getByRole('link', { name: 'Cadastrar a primeira receita' }));
    expect(where()).toBe('/recipes/new');
  });
  it('[RF-INI-PASSOS-002] C01 Passo concluído sai da lista', async () => {
    await renderHome({ gateway: { ...freshFamily, recipes: async () => 1 } });
    const card = (await screen.findByRole('heading', { name: 'Primeiros passos' })).closest('section')!;
    expect(within(card).queryByText('Cadastrar a primeira receita')).toBeNull();
  });
  it.each([
    ['C01 Passo concluído', 'Cadastrar a primeira receita', 'recipes'],
    ['C02 Treino cadastrado', 'Cadastrar o primeiro treino', 'ownWorkouts'],
  ] as const)('[RF-INI-PASSOS-002] %s: ao voltar ao Início na mesma visita o passo sai da lista (DIV-210)', async (_case, label, read) => {
    let created = 0;
    await renderHome({ gateway: { ...freshFamily, [read]: async () => created } });
    const card = (await screen.findByRole('heading', { name: 'Primeiros passos' })).closest('section')!;
    fireEvent.click(within(card).getByText(label));
    created = 1;
    fireEvent.click(screen.getByRole('link', { name: 'voltar ao Início' }));
    await screen.findByRole('heading', { name: 'Primeiros passos' });
    await waitFor(() => expect(screen.queryByText(label)).toBeNull());
  });
  it('[RF-INI-PASSOS-002] C03 Todos os passos concluídos: a área não aparece', async () => {
    await renderHome({ gateway: { otherMembers: async () => 1, recipes: async () => 1, ownWorkouts: async () => 1, ownConversations: async () => 1 } });
    await screen.findByText(/Próximo treino/);
    expect(screen.queryByRole('heading', { name: 'Primeiros passos' })).toBeNull();
  });
  it('[RF-INI-PASSOS-003] C01 Dispensar esconde a área e vale para o membro (preferência enviada)', async () => {
    await renderHome({ gateway: freshFamily });
    const card = (await screen.findByRole('heading', { name: 'Primeiros passos' })).closest('section')!;
    fireEvent.click(within(card).getByRole('button', { name: 'Dispensar' }));
    expect(screen.queryByRole('heading', { name: 'Primeiros passos' })).toBeNull();
    expect(getMemberPreferences().preferences.firstStepsDismissed?.value).toBe(true);
  });
});

describe('RF-INI-ATALHO-001 Atalhos no Início', () => {
  it('[RF-INI-ATALHO-001] C01 Atalho abre o destino e C02 atalho para uma seção', async () => {
    const shortcuts = resolveShortcuts(['nutrition/recipes', 'health/measurements', 'assistant'], DESTINATIONS);
    await renderHome({ navigation: { shortcuts } });
    const area = screen.getByRole('region', { name: 'Atalhos' });
    expect(within(area).getAllByRole('link').map((a) => a.textContent)).toEqual(['Receitas', 'Medidas', 'Assistente']);
    fireEvent.click(within(area).getByRole('link', { name: 'Medidas' }));
    expect(where()).toBe('/measurements');
  });
  it('[RF-INI-ATALHO-001] C03 Sem atalhos: a área não aparece', async () => {
    await renderHome();
    expect(screen.queryByRole('region', { name: 'Atalhos' })).toBeNull();
  });
});

describe('RF-INI-RESUMO-008 Layout por tamanho de tela', () => {
  const cardOrder = async () => {
    const shortcuts = resolveShortcuts(['nutrition/recipes', 'health/measurements'], DESTINATIONS);
    await renderHome({ navigation: { shortcuts } });
    const meal = await screen.findByText('Salada de grão-de-bico');
    const grid = meal.closest('.ini-grid')!;
    const cards = [
      screen.getByText('O convite para Ana não foi entregue'),
      meal,
      await screen.findByText('Treino A — Peito e tríceps'),
      screen.getByRole('region', { name: 'Atalhos' }),
      screen.getByText('Peça algo ao assistente…'),
    ];
    return { grid, cards };
  };

  it('[RF-INI-RESUMO-008] C01 Celular: uma coluna, na ordem avisos, refeição, treino, atalhos e assistente', async () => {
    const { grid, cards } = await cardOrder();
    for (const card of cards) expect(grid.contains(card)).toBe(true);
    for (let i = 1; i < cards.length; i++) {
      expect(cards[i - 1]!.compareDocumentPosition(cards[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('[RF-INI-RESUMO-008] C02 Tablet e computador: a mesma grade e a mesma ordem de leitura nas duas colunas', async () => {
    const { grid, cards } = await cardOrder();
    expect(cards.every((card) => grid.contains(card))).toBe(true);
    // The two columns come from home.css (840 px and up); the screenshot cases prove them at each size.
    expect(grid.className).toBe('ini-grid');
  });
});

describe('RF-INI-RESUMO-006 Módulo escondido no ambiente (DEC-330)', () => {
  const withoutNutrition = { launched: ['home', 'health', 'assistant', 'family'] as const, sections: ['health/workouts', 'health/goals', 'health/measurements'] };

  it('[RF-INI-RESUMO-006] C01 Alimentação escondida: sem cartão de refeição, sem aviso de cardápio e sem consultar o cardápio', async () => {
    const weekMenu = vi.fn(async () => null);
    await renderHome({ gateway: { weekMenu }, navigation: { ...withoutNutrition, launched: [...withoutNutrition.launched] } });
    await screen.findByText('Treino A — Peito e tríceps');
    expect(screen.getByText('O convite para Ana não foi entregue')).toBeTruthy();
    expect(screen.queryByText('Salada de grão-de-bico')).toBeNull();
    expect(screen.queryByText(/cardápio/i)).toBeNull();
    expect(screen.queryByText('1 de 2')).toBeNull();
    expect(weekMenu).not.toHaveBeenCalled();
  });

  it('[RF-INI-RESUMO-006] C01 Alimentação escondida: o passo da receita não aparece', async () => {
    const recipes = vi.fn(async () => 0);
    await renderHome({
      gateway: { otherMembers: async () => 0, recipes, ownWorkouts: async () => 0, ownConversations: async () => 0 },
      navigation: { ...withoutNutrition, launched: [...withoutNutrition.launched] },
    });
    const card = (await screen.findByRole('heading', { name: 'Primeiros passos' })).closest('section')!;
    expect(within(card).getAllByRole('link').map((a) => a.textContent)).toEqual(['Adicionar membros', 'Cadastrar o primeiro treino', 'Falar com o assistente']);
    expect(recipes).not.toHaveBeenCalled();
  });
});
