// @vitest-environment jsdom
// The dependent's own Home (RF-IDF-MEMBRO-005, prototype identidade-e-familia/InicioDependente), with a fake gateway.
import { readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpHomeGateway } from '../src/adapters/outbound/http-home-gateway.ts';
import { FAKE_OWN_GOALS, FAKE_OWN_MENU, FAKE_OWN_PLAN, FAKE_OWN_TARGETS } from '../src/adapters/outbound/fake-own-home.ts';
import { nextOwnWorkout, type OwnPlan } from '../src/domain/own-home.ts';
import { at, close, openTuesday, renderHome, where } from './home-harness.tsx';

const TITLE = /^Início$/;
const open = (state = 'dependente', options: Omit<Parameters<typeof renderHome>[0] & object, 'state' | 'title'> = {}) => renderHome({ ...options, state, title: TITLE });
const card = (name: string) => screen.findByRole('region', { name });
const TARGETS = 'Minhas metas de hoje';
const MENU = 'Cardápio de hoje';
const OWN = 'Meus objetivos e treinos';

beforeEach(openTuesday);
afterEach(close);

describe('RF-IDF-MEMBRO-005 Uso do app pelo dependente com conta vinculada', () => {
  it('[RF-IDF-MEMBRO-005] C01 O que o dependente vê: metas, cardápio de hoje, objetivos e treinos', async () => {
    await open();
    expect(await screen.findByText('Olá, Lia')).toBeTruthy();
    const targets = await card(TARGETS);
    await within(targets).findByText('1.900');
    for (const text of ['240 g', '95 g', '62 g', 'Última alteração: 5 de dezembro · Guilherme']) expect(within(targets).getByText(text)).toBeTruthy();
    const menu = await card(MENU);
    expect(within(menu).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['AlmoçoArroz, feijão, frango grelhado e salada', 'JantarOmelete de legumes']);
    const own = await card(OWN);
    expect(within(own).getAllByRole('link').map((a) => a.textContent)).toEqual(['Objetivo: ganhar resistênciaVocê pode ajustar', 'Treinos: NataçãoPróximo treino · Amanhã']);
  });

  it.each([
    ['Ajustar metas', '/diary/targets'],
    [/^Objetivo:/, '/goals'],
    [/^Treinos:/, '/workouts'],
  ])('[RF-IDF-MEMBRO-005] C02 O que o dependente faz: %s abre a tela do módulo dono', async (name, path) => {
    await open();
    fireEvent.click(await screen.findByRole('link', { name }));
    expect(where()).toBe(path);
  });

  it('[RF-IDF-MEMBRO-005] C02 a alteração mostra a própria dependente como autora', async () => {
    await open('dependente', { gateway: { ownTargets: async () => ({ ...FAKE_OWN_TARGETS, history: [{ changedBy: 'M-LIA', changedAt: '2026-12-08T15:00:00Z' }, ...FAKE_OWN_TARGETS.history!] }) } });
    expect(await screen.findByText('Última alteração: 8 de dezembro · Lia')).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-005] C04 Dependente não altera dados de outros membros: só os próprios dados são pedidos', async () => {
    const ownTargets = vi.fn(async () => FAKE_OWN_TARGETS);
    const ownGoals = vi.fn(async () => FAKE_OWN_GOALS);
    const ownPlan = vi.fn(async () => FAKE_OWN_PLAN);
    const others = vi.fn(async () => Promise.reject(new Error('not asked')));
    await open('dependente', { gateway: { ownTargets, ownGoals, ownPlan, nutritionSummary: others, healthSummary: others, failedInvites: others, ownConversations: others } });
    await screen.findByText('Treinos: Natação');
    for (const read of [ownTargets, ownGoals, ownPlan]) for (const call of read.mock.calls as unknown[][]) expect(call.slice(0, 2)).toEqual(['F-SILVA', 'M-LIA']);
    expect(others).not.toHaveBeenCalled();
    expect(within(screen.getByRole('region', { name: OWN })).queryByText(/Marina|Guilherme/)).toBeNull();
  });

  it('[RF-IDF-MEMBRO-005] sem dados, cada cartão diz o que falta; o cardápio não tem ação (IDF-P-36)', async () => {
    await open('dependenteVazio');
    expect(await screen.findByText('Você ainda não tem meta')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Definir metas' }).getAttribute('href')).toBe('/diary/targets');
    const menu = await card(MENU);
    expect(await within(menu).findByText('Sem cardápio esta semana')).toBeTruthy();
    expect(within(menu).queryByRole('link')).toBeNull();
    expect((await screen.findByRole('link', { name: 'Criar objetivo' })).getAttribute('href')).toBe('/goals/new');
    expect(screen.getByRole('link', { name: 'Criar plano' }).getAttribute('href')).toBe('/workouts');
  });

  it('[RF-IDF-MEMBRO-005] um cartão que falha não derruba os outros, e "Tentar de novo" pede só o que falhou', async () => {
    let fail = true;
    const ownGoals = vi.fn(async () => (fail ? Promise.reject(new Error('down')) : FAKE_OWN_GOALS));
    const ownTargets = vi.fn(async () => FAKE_OWN_TARGETS);
    await open('dependente', { gateway: { ownGoals, ownTargets } });
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Não foi possível carregar os objetivos');
    expect(screen.getByText('1.900')).toBeTruthy();
    expect(screen.getByText('Treinos: Natação')).toBeTruthy();
    fail = false;
    fireEvent.click(within(alert).getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Objetivo: ganhar resistência')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(ownTargets).toHaveBeenCalledTimes(1);
  });

  it.each([
    [2, '2026-12-07', 'late_snack', 'Próxima · Lanche da noite · Iogurte'],
    [19, '2026-12-09', 'breakfast', 'Próxima · Café da manhã · Amanhã · Iogurte'],
  ] as const)('[RF-IDF-MEMBRO-005] sem refeição hoje, às %i h o cartão só diz "Amanhã" da refeição de amanhã', async (hour, date, meal, text) => {
    at(hour);
    const weekMenu = async (_familyId: string, weekStart: string) => (weekStart === FAKE_OWN_MENU.weekStart ? { ...FAKE_OWN_MENU, meals: [{ date, meal, recipeId: 'R-IOGURTE', recipeName: 'Iogurte' }] } : null);
    await open('dependente', { gateway: { weekMenu } });
    expect(await within(await card(MENU)).findByText(text)).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-005] carregando: os três cartões guardam o lugar', async () => {
    await open('dependenteCarregando');
    await waitFor(() => expect(screen.getAllByRole('status', { name: 'Carregando o Início' })).toHaveLength(3));
    expect(screen.queryByText('Nenhum objetivo')).toBeNull();
  });

  it('[RF-IDF-MEMBRO-005] um módulo fora do ar neste ambiente não é lido nem mostrado', async () => {
    const ownGoals = vi.fn(async () => FAKE_OWN_GOALS);
    await open('dependente', { gateway: { ownGoals }, navigation: { launched: ['home', 'nutrition', 'family'] } });
    await screen.findByText('1.900');
    expect(screen.queryByRole('region', { name: OWN })).toBeNull();
    expect(ownGoals).not.toHaveBeenCalled();
  });
});

describe('RF-IDF-MEMBRO-005 next workout (IDF-P-35)', () => {
  const now = new Date(2026, 11, 8, 19, 30); // Tuesday
  const weekly = (...days: ReadonlyArray<readonly ['tue' | 'thu', string | null]>): OwnPlan => ({
    active: { planId: 'P', name: 'P', model: 'weekly', days: days.map(([weekday, time]) => ({ weekday, workoutId: 'W', time })) },
    next: { workoutId: 'W', workoutName: 'Puxar' },
  });
  it('[RF-IDF-MEMBRO-005] o de hoje sai depois do horário; o plano por estrutura diz o nome', () => {
    expect(nextOwnWorkout(weekly(['tue', '20:00']), now)).toEqual({ inDays: 0 });
    expect(nextOwnWorkout(weekly(['tue', '18:00'], ['thu', null]), now)).toEqual({ inDays: 2 });
    expect(nextOwnWorkout(weekly(['tue', '18:00']), now)).toEqual({ inDays: 7 });
    expect(nextOwnWorkout({ active: { planId: 'P', name: 'P', model: 'cycle' }, next: { workoutId: 'W', workoutName: 'Puxar' } }, now)).toEqual({ name: 'Puxar' });
    expect(nextOwnWorkout({ active: null, next: null }, now)).toBeNull();
  });
});

describe('RF-IDF-MEMBRO-005 HTTP reads', () => {
  it('[RF-IDF-MEMBRO-005] cada leitura é da própria pessoa, com o histórico da meta e só objetivos ativos', async () => {
    const calls: HttpRequest[] = [];
    const http: HttpClient = {
      async request<T>(request: HttpRequest) {
        calls.push(request);
        return { status: 200, headers: new Headers(), data: { items: FAKE_OWN_GOALS } as T, correlationId: 'c' };
      },
    };
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'targets/M', version: 3 }]);
    readYourWritesOf(http).record([{ aggregateId: 'goal/G', version: 2 }]);
    const gateway = createHttpHomeGateway(http);
    await gateway.ownTargets('F', 'M');
    expect(await gateway.ownGoals('F', 'M')).toEqual(FAKE_OWN_GOALS);
    await gateway.ownPlan('F', 'M');
    const own = { familyId: 'F', memberId: 'M' };
    expect(calls.map((c) => [c.path, c.query])).toEqual([
      ['/api/nutrition/v1/queries/GetMemberMacroTargets', { ...own, includeHistory: true, versions: 'targets/M:3' }],
      ['/api/health/v1/queries/ListGoals', { ...own, status: 'active', versions: 'goal/G:2' }],
      ['/api/health/v1/queries/GetWorkoutPlan', own],
    ]);
  });
});
