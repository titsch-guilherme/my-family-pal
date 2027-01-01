// @vitest-environment jsdom
// Mocked cases of module 07 (07-inicio) in the web-app: the Home screen with a fake gateway (no network).
import { parseRuntimeConfig } from '@mfp/web-config';
import { DESTINATIONS, getMemberPreferences, resolveShortcuts, TO_ASSISTANT_FIELD } from '@mfp/web-navigation';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeHomeGateway } from '../src/adapters/outbound/fake-home-gateway.ts';
import type { HomeGateway } from '../src/domain/home-gateway.ts';
import { HomePage } from '../src/adapters/inbound/ui/HomePage.tsx';
import { HomeDependenciesProvider } from '../src/di/home-dependencies.tsx';
import { at, close, openTuesday, renderHome, setOnline, where } from './home-harness.tsx';

beforeEach(openTuesday);
afterEach(close);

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
  it.each([
    ['C02 Boa tarde', 12, 'Boa tarde, Guilherme'],
    ['C04 Madrugada ainda é noite', 3, 'Boa noite, Guilherme'],
  ] as const)('[RF-INI-RESUMO-001] %s', async (_case, hour, greeting) => {
    at(hour);
    await renderHome();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(greeting);
  });
  it('[RF-INI-RESUMO-001] C05 Vale o horário de onde o membro está', async () => {
    try {
      // The same instant on a device in Lisbon and on one in New York.
      for (const [tz, greeting] of [['Europe/Lisbon', 'Bom dia, Guilherme'], ['America/New_York', 'Boa noite, Guilherme']] as const) {
        vi.stubEnv('TZ', tz);
        vi.setSystemTime(new Date('2026-12-08T09:00:00Z'));
        await renderHome();
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(greeting);
        cleanup();
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it('[RF-INI-RESUMO-001] C06 A saudação muda com o Início aberto', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 8, 11, 59, 58));
    await renderHome();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bom dia, Guilherme');
    await act(async () => void (await vi.advanceTimersByTimeAsync(3_000)));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Boa tarde, Guilherme');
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
  it('[RF-INI-RESUMO-002] C01 Cardápio da semana em rascunho: "Revisar cardápio" abre a semana', async () => {
    await renderHome({ gateway: { failedInvites: async () => [] } });
    const card = (await screen.findByText('O rascunho do cardápio está pronto para você revisar')).closest('section')!;
    fireEvent.click(within(card).getByRole('link', { name: 'Revisar cardápio' }));
    expect(where()).toBe('/menu?week=2026-12-07');
  });
  it('[RF-INI-RESUMO-002] C04 Resolver mostra o próximo: o convite reenviado sai da pilha na volta ao Início', async () => {
    const real = createFakeHomeGateway(0);
    let resent = false;
    await renderHome({ gateway: { failedInvites: async (f) => (resent ? [] : real.failedInvites(f)) } });
    fireEvent.click(await screen.findByRole('link', { name: 'Ver convite' }));
    resent = true;
    fireEvent.click(screen.getByRole('link', { name: 'voltar ao Início' }));
    expect(await screen.findByText('O rascunho do cardápio está pronto para você revisar')).toBeTruthy();
    expect(screen.queryByText('1 de 2')).toBeNull();
  });
  it('[RF-INI-RESUMO-002] C05 Aviso dispensado não volta com o mesmo rascunho; um rascunho novo volta', async () => {
    const real = createFakeHomeGateway(0);
    let menuId = 'MENU-A';
    const gateway: Partial<HomeGateway> = { failedInvites: async () => [], weekMenu: async (f, w) => { const m = await real.weekMenu(f, w); return m && { ...m, menuId }; } };
    const draft = 'O rascunho do cardápio está pronto para você revisar';
    await renderHome({ gateway });
    fireEvent.click(within((await screen.findByText(draft)).closest('section')!).getByRole('button', { name: 'Dispensar' }));
    cleanup();
    vi.setSystemTime(new Date(2026, 11, 9, 9));
    await renderHome({ gateway });
    await screen.findByText('Cardápio de hoje');
    expect(screen.queryByText(draft)).toBeNull();
    cleanup();
    menuId = 'MENU-B';
    await renderHome({ gateway });
    expect(await screen.findByText(draft)).toBeTruthy();
  });
  const muse = { connectionId: 'c-muse', name: 'Muse' };
  it('[RF-IA-MCP-010] C02 Aviso no Início: o pedido do cliente de IA vem antes do convite que falhou, e "Ver pedido" abre a tela do MCP', async () => {
    const asked: string[] = [];
    await renderHome({ gateway: { mcpRequests: async (userId) => (asked.push(userId), [muse]) } });
    const card = (await screen.findByText('Muse está usando a sua conta')).closest('section')!;
    expect(within(card).getByText('1 de 3')).toBeTruthy();
    expect(asked).toEqual(['U-GUILHERME']);
    fireEvent.click(within(card).getByRole('link', { name: 'Ver pedido' }));
    expect(where()).toBe('/assistant/mcp');
  });
  it('[RF-IA-MCP-010] C02 Aviso no Início: dispensar mostra o próximo e vale só para aquele pedido', async () => {
    await renderHome({ gateway: { mcpRequests: async () => [muse] } });
    const card = (await screen.findByText('Muse está usando a sua conta')).closest('section')!;
    fireEvent.click(within(card).getByRole('button', { name: 'Dispensar' }));
    expect(await screen.findByText('O convite para Ana não foi entregue')).toBeTruthy();
    expect(getMemberPreferences().preferences.dismissedNotices.map((n) => n.key)).toEqual(['mcp-request:c-muse']);
  });
  it('[RF-IA-MCP-010] C02 Aviso no Início: a leitura que falha não esconde os outros avisos nem mostra erro', async () => {
    await renderHome({ gateway: { mcpRequests: () => Promise.reject(new Error('down')) } });
    expect(await screen.findByText('O convite para Ana não foi entregue')).toBeTruthy();
    expect(screen.queryByText('Não foi possível carregar os avisos')).toBeNull();
  });
  it('[RF-IA-MCP-010] C02 Aviso no Início: com o assistente escondido no ambiente, nem pergunta', async () => {
    const mcpRequests = vi.fn(async () => [muse]);
    await renderHome({ gateway: { mcpRequests }, navigation: { launched: ['home', 'family', 'nutrition', 'health'] as never } });
    await screen.findByText('O convite para Ana não foi entregue');
    expect(mcpRequests).not.toHaveBeenCalled();
  });
  it('[RF-INI-RESUMO-002] C06 Nada pendente: sem pilha', async () => {
    await renderHome({ gateway: { failedInvites: async () => [], weekMenu: async (_f, weekStart) => ({ menuId: 'M', weekStart, status: 'approved', meals: [] }) } });
    await screen.findByText('Treino de hoje');
    expect(screen.queryByText('Dispensar')).toBeNull();
  });
});

describe('RF-INI-RESUMO-005 e -006 Assistente', () => {
  it('[RF-INI-RESUMO-005] C01 Abrir o assistente pelo Início', async () => {
    await renderHome();
    fireEvent.click(screen.getByText('Peça algo ao assistente…'));
    expect(where()).toBe('/assistant');
    // What the assistant's screen reads to put the focus on the field.
    expect(screen.getByTestId('where').dataset['state']).toBe(TO_ASSISTANT_FIELD);
  });
  it('[RF-INI-RESUMO-006] C01 Módulos futuros não aparecem: sem Assistente, sem atalho nem passo', async () => {
    await renderHome({ navigation: { launched: ['home', 'nutrition', 'health', 'family'] } });
    await screen.findByText('Próxima · Jantar · Salada de grão-de-bico');
    expect(screen.queryByText('Peça algo ao assistente…')).toBeNull();
  });
});

describe('RF-INI-RESUMO-007 Carregamento, erro e sem conexão', () => {
  it('[RF-INI-RESUMO-007] C01 Um cartão falha, os outros continuam', async () => {
    let fail = true;
    const real = createFakeHomeGateway(0);
    await renderHome({
      gateway: {
        healthSummary: async (familyId, period) => {
          if (fail) throw new Error('health down');
          return real.healthSummary(familyId, period);
        },
      },
    });
    const card = (await screen.findByText('Não foi possível carregar os treinos')).closest('section')!;
    expect(screen.getByText('Próxima · Jantar · Salada de grão-de-bico')).toBeTruthy();
    fail = false;
    fireEvent.click(within(card).getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('1 de 2 feitos')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-007] C02 Sem conexão: o resumo carregado fica com o aviso e a hora', async () => {
    await renderHome();
    await screen.findByText('1 de 2 feitos');
    await setOnline(false);
    expect(screen.getByText(/^Sem conexão, mostrando dados de \d{2}:\d{2}$/)).toBeTruthy();
    expect(screen.getByText('Próxima · Jantar · Salada de grão-de-bico')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-007] C03 Abrir de novo já mostra o que estava guardado, enquanto lê outra vez', async () => {
    const real = createFakeHomeGateway(0);
    let slow = false;
    await renderHome({ gateway: { healthSummary: (f, period) => (slow ? new Promise(() => undefined) : real.healthSummary(f, period)) } });
    fireEvent.click((await screen.findByText('1 de 2 feitos')).closest('a')!);
    slow = true;
    fireEvent.click(screen.getByRole('link', { name: 'voltar ao Início' }));
    expect(screen.getByText('1 de 2 feitos')).toBeTruthy();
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
    await screen.findByText('1 de 2 feitos');
    fail = true;
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(await screen.findAllByText(/^Não foi possível atualizar, mostrando dados de \d{2}:\d{2}$/)).toBeTruthy();
    expect(screen.queryByText('Atualizado')).toBeNull();
    expect(screen.getByText('Próxima · Jantar · Salada de grão-de-bico')).toBeTruthy();
  });
  // cr01 CMP-004: on the phone the button stays for screen readers and the keyboard, hidden on screen.
  it('[RF-APP-DADOS-002] C03 no celular "Atualizar" fica para leitor de tela e teclado', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    await renderHome();
    expect(screen.getByRole('button', { name: 'Atualizar' }).classList.contains('mfp-assistive-only')).toBe(true);
  });
  it('[RF-INI-RESUMO-007] C04 Ação sem conexão: "Gerar cardápio" não abre e avisa', async () => {
    await renderHome({ gateway: { weekMenu: async () => null, failedInvites: async () => [] } });
    await screen.findByRole('link', { name: 'Gerar cardápio' });
    await setOnline(false);
    // The notice and the two empty widgets of the menu.
    const actions = screen.getAllByRole('link', { name: /Gerar cardápio$/ });
    expect(actions).toHaveLength(3);
    actions.forEach((action) => fireEvent.click(action));
    expect(where()).toBe('/home');
    expect(await screen.findByText('Sem conexão. Tente quando estiver online')).toBeTruthy();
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
  it('[RF-INI-ATALHO-001] C01 os destinos de tarefas e do calendário têm o nome deles', async () => {
    await renderHome({ navigation: { shortcuts: resolveShortcuts(['tasks', 'calendar'], DESTINATIONS) } });
    const area = screen.getByRole('region', { name: 'Atalhos' });
    expect(within(area).getAllByRole('link').map((a) => a.textContent)).toEqual(['Tarefas', 'Calendário']);
  });
  it('[RF-INI-ATALHO-001] C03 Sem atalhos: a área não aparece', async () => {
    await renderHome();
    expect(screen.queryByRole('region', { name: 'Atalhos' })).toBeNull();
  });
});

describe('RF-INI-RESUMO-006 Módulo escondido no ambiente (DEC-330)', () => {
  const withoutNutrition = { launched: ['home', 'health', 'assistant', 'family'] as const, sections: ['health/workouts', 'health/goals', 'health/measurements'] };

  it('[RF-INI-RESUMO-006] C01 Alimentação escondida: sem widget nem aviso de Alimentação e sem consultar o módulo', async () => {
    const weekMenu = vi.fn(async () => null);
    const nutritionSummary = vi.fn();
    await renderHome({ gateway: { weekMenu, nutritionSummary }, navigation: { ...withoutNutrition, launched: [...withoutNutrition.launched] } });
    await screen.findByText('1 de 2 feitos');
    expect(screen.getByText('O convite para Ana não foi entregue')).toBeTruthy();
    expect(screen.queryByText('Salada de grão-de-bico')).toBeNull();
    expect(screen.queryByText(/cardápio/i)).toBeNull();
    expect(screen.queryByText('1 de 2')).toBeNull();
    expect(screen.queryByText('Diário da família')).toBeNull();
    expect(weekMenu).not.toHaveBeenCalled();
    expect(nutritionSummary).not.toHaveBeenCalled();
  });
});
