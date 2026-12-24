// @vitest-environment jsdom
// Mocked cases of the Home panel and of the guide per module (07-inicio, painel-da-familia and primeiros-passos): the
// screen over the states of the approved prototype.
import { DESTINATIONS, getMemberPreferences, resolveShortcuts, routes, updateMemberPreferences } from '@mfp/web-navigation';
import { HttpError } from '@mfp/web-networking';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeHomeGateway } from '../src/adapters/outbound/fake-home-gateway.ts';
import { fakeHealthSummary, fakeNutritionSummary } from '../src/adapters/outbound/fake-panel.ts';
import type { HomeNutritionSummary } from '../src/domain/summaries.ts';
import { at, close, openTuesday, renderHome, where } from './home-harness.tsx';

beforeEach(openTuesday);
afterEach(close);

const link = (name: string | RegExp) => screen.findByRole('link', { name });
const guideCard = async () => (await screen.findByText('Primeiros passos', { selector: '.mfp-card__overline' })).closest('section')!;

describe('RF-INI-PAINEL-001 Painel de widgets', () => {
  it('[RF-INI-PAINEL-001] C01 Ordem do painel, C02 três formatos e C03 a mesma ordem de leitura na mesma grade em telas maiores', async () => {
    const shortcuts = resolveShortcuts(['nutrition/recipes'], DESTINATIONS);
    await renderHome({ navigation: { shortcuts } });
    const inOrder = [
      await link(/^Seu resumo do dia: restam 860 kcal/),
      screen.getByText('O convite para Ana não foi entregue').closest('section')!,
      screen.getByRole('region', { name: 'Diário da família' }),
      await link(/^Cardápio de hoje/),
      await link(/^Treino de hoje/),
      await link(/^Dia completo/),
      await link(/^Sequência/),
      await link(/^Cardápio da semana/),
      await link(/^Semana de treinos/),
      await link(/^Objetivos/),
      screen.getByRole('region', { name: 'Atalhos' }),
      screen.getByText('Peça algo ao assistente…').closest('div')!,
    ];
    const grid = inOrder[0]!.closest('.mfp-widget-grid')!;
    inOrder.forEach((el, i) => {
      expect(grid.contains(el)).toBe(true);
      if (i) expect(inOrder[i - 1]!.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    // The columns come from the design system's container queries; the screenshot cases prove them at each size.
    const formats = inOrder.slice(2, 10).map((el) => /mfp-widget--(rect|square|circle)/.exec(el.className)?.[1]);
    expect(formats).toEqual(['rect', 'rect', 'rect', 'circle', 'circle', 'rect', 'square', 'circle']);
  });
  it('[RF-INI-PAINEL-001] C04 Widget leva ao módulo dono: Treino de hoje abre um endereço de Saúde', async () => {
    await renderHome();
    fireEvent.click(await link(/^Treino de hoje/));
    expect(where()).toMatch(/^\/workouts(\/|\?|$)/);
  });
});

describe('What the panel replaced on the web (INI-P-25, DEC-319)', () => {
  it.each(['vazio', 'andamento'])('[RF-INI-PASSOS-001] [RF-INI-PASSOS-002] [RF-INI-RESUMO-004] [RF-INI-RESUMO-008] os cartões do Início antigo não aparecem no estado %s, e a ordem de leitura é a do painel', async (state) => {
    await renderHome({ state });
    const diary = await screen.findByText('Diário da família');
    const workout = await screen.findByText('Treino de hoje');
    // The old cards: one list of steps for the whole app, and the next meal and next workout side by side.
    for (const old of [/^Próxima refeição/, /^Próximo treino/, 'Cadastrar a primeira receita']) expect(screen.queryByText(old)).toBeNull();
    expect(screen.queryAllByText('Primeiros passos')).toHaveLength(state === 'vazio' ? 1 : 0);
    expect(diary.compareDocumentPosition(workout) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelectorAll('.mfp-widget-grid')).toHaveLength(1);
  });
});

describe('RF-INI-PAINEL-002 Diário da família', () => {
  it('[RF-INI-PAINEL-002] C01 Um anel por membro, C03 tocar abre o diário dele e C04 o leitor de tela lê o estado', async () => {
    await renderHome();
    const diary = await screen.findByRole('region', { name: 'Diário da família' });
    expect(within(diary).getAllByRole('link').map((a) => a.getAttribute('aria-label'))).toEqual([
      'Guilherme, 1.240 de 2.100 calorias',
      'Marina, 1.800 de 1.800 calorias, dia completo',
      'Lia, 2 de 4 refeições',
    ]);
    expect(within(diary).getByText('59%')).toBeTruthy();
    expect(within(diary).getByText('meta atingida')).toBeTruthy();
    expect(within(diary).getByText('2 refeições')).toBeTruthy();
    fireEvent.click(within(diary).getByRole('link', { name: /^Lia/ }));
    expect(where()).toBe('/diary?member=M-LIA');
  });
});

describe('RF-INI-PAINEL-003 Cardápio de hoje', () => {
  it('[RF-INI-PAINEL-003] C01 Próxima refeição em destaque e C02 cardápio em rascunho; tocar abre o dia no cardápio', async () => {
    await renderHome();
    const widget = await link('Cardápio de hoje, Rascunho, Próxima · Jantar · Salada de grão-de-bico');
    expect(within(widget).getAllByRole('listitem').map((li) => [li.textContent, /--(past|next)/.exec(li.className)?.[1]])).toEqual([
      ['CaféIogurte com granola', 'past'],
      ['AlmoçoFrango ao curry com arroz', 'past'],
      ['LancheBanana com aveia', 'past'],
      ['JantarSalada de grão-de-bico', 'next'],
    ]);
    expect(within(widget).getByText('Rascunho')).toBeTruthy();
    fireEvent.click(widget);
    expect(where()).toBe('/menu?week=2026-12-07&day=2026-12-08');
  });
  it('[RF-INI-PAINEL-003] C03 Semana sem cardápio: "Gerar cardápio" abre o cardápio', async () => {
    await renderHome({ state: 'vazio' });
    fireEvent.click(await link('Cardápio de hoje, Sem cardápio esta semana, Gerar cardápio'));
    expect(where()).toBe('/menu');
  });
});

describe('RF-INI-PAINEL-004 Treino de hoje', () => {
  it('[RF-INI-PAINEL-004] C01 Treino do dia por membro', async () => {
    await renderHome();
    const widget = await link('Treino de hoje, 1 de 2 feitos, Guilherme 18:00, Marina feito, Lia folga');
    fireEvent.click(widget);
    expect(where()).toBe('/workouts');
  });
  it('[RF-INI-PAINEL-004] C02 Treino em andamento: "Voltar ao treino" leva à sessão', async () => {
    await renderHome({ state: 'treinoEmAndamento' });
    const widget = await link(/^Treino de hoje, Em andamento/);
    expect(within(widget).getByText('Voltar ao treino')).toBeTruthy();
    fireEvent.click(widget);
    expect(where()).toBe('/workouts/session?workout=W-TREINO-A');
  });
  it('[RF-INI-PAINEL-004] C03 Ninguém tem plano: "Criar plano"', async () => {
    await renderHome({ state: 'vazio' });
    expect(await link('Treino de hoje, Nenhum plano de treino, Criar plano')).toBeTruthy();
  });
});

describe('RF-INI-PAINEL-005 e -006 Semana de treinos e Objetivos', () => {
  it('[RF-INI-PAINEL-005] C01 Pontos da semana e C02 tocar abre os treinos', async () => {
    await renderHome();
    const widget = await link('Semana de treinos, 3 treinos nesta semana');
    const days = [...widget.querySelectorAll('.mfp-widget-week__day')];
    expect(days.map((d) => d.querySelectorAll('.mfp-widget-week__dot').length)).toEqual([2, 1, 0, 0, 0, 0, 0]);
    expect(days[1]!.className).toContain('--today');
    fireEvent.click(widget);
    expect(where()).toBe('/workouts');
  });
  it('[RF-INI-PAINEL-005] C03 Semana sem treinos', async () => {
    await renderHome({ state: 'vazio' });
    expect(await link('Semana de treinos, Nenhum treino nesta semana')).toBeTruthy();
  });
  it('[RF-INI-PAINEL-006] C01 Andamento do objetivo em anel e C02 vários objetivos na família', async () => {
    await renderHome();
    const widget = await link('Objetivos, Chegar a 80 kg, 60%, +1 da família');
    expect(widget.style.getPropertyValue('--mfp-widget-value')).toBe('60%');
    fireEvent.click(widget);
    expect(where()).toBe('/goals');
  });
  it('[RF-INI-PAINEL-006] C02 sem objetivo próprio, o de outro membro aparece com o nome dele', async () => {
    const real = createFakeHomeGateway(0);
    await renderHome({
      gateway: {
        healthSummary: async (f, period) => {
          const all = await real.healthSummary(f, period);
          return { ...all, members: all.members.map((m) => (m.memberId === 'M-GUILHERME' ? { ...m, topGoal: null, activeGoals: 0 } : m)) };
        },
      },
    });
    expect(await link('Objetivos, Marina, Correr 5 km, 35%')).toBeTruthy();
  });
  it('[RF-INI-PAINEL-006] C03 Sem objetivo: "Criar objetivo" abre o formulário', async () => {
    await renderHome({ state: 'vazio' });
    fireEvent.click(await link('Objetivos, Nenhum objetivo, Criar objetivo'));
    expect(where()).toBe('/goals/new');
  });
});

describe('RF-INI-PAINEL-007 Dia completo', () => {
  it('[RF-INI-PAINEL-007] C03 Widget Dia completo mostra o que falta', async () => {
    await renderHome();
    expect(await link('Dia completo, 3 de 5, Falta o jantar e o treino')).toBeTruthy();
    expect(screen.queryByRole('status', { name: /Dia completo/ })).toBeNull();
  });
  it('[RF-INI-PAINEL-007] C01 Dia completo e C04 comemoração uma vez por dia', async () => {
    at(21, 30);
    await renderHome({ state: 'feito' });
    expect(await link('Dia completo, 5 de 5, Completo')).toBeTruthy();
    const celebration = await screen.findByText('Dia completo!');
    expect(celebration.closest('[role="status"]')?.textContent).toContain('Refeições registradas e treino feito. Sua sequência chegou a 7 dias.');
    // Opened again on the same day: the widget says it, without the celebration.
    cleanup();
    await renderHome({ state: 'feito' });
    await link('Dia completo, 5 de 5, Completo');
    expect(screen.queryByText('Dia completo!')).toBeNull();
    // Another day, celebrated again.
    cleanup();
    vi.setSystemTime(new Date(2026, 11, 9, 21, 30));
    await renderHome({ state: 'feito' });
    expect(await screen.findByText('Dia completo!')).toBeTruthy();
  });
  it('[RF-INI-PAINEL-007] C05 Um dos módulos não responde: erro próprio, nunca um número pela metade', async () => {
    await renderHome({ state: 'erroSaude' });
    expect(await screen.findByText('Não foi possível carregar o dia completo')).toBeTruthy();
    expect(screen.queryByText(/^\d de \d$/)).toBeNull();
    expect(screen.queryByText('Dia completo!')).toBeNull();
    // The diary keeps its rings, without the ticks that need Health.
    expect(await link('Marina, 1.800 de 1.800 calorias')).toBeTruthy();
  });
});

describe('RF-INI-PAINEL-008 Sequência', () => {
  it('[RF-INI-PAINEL-008] C01 Sequência em andamento, C04 a semana da família; o recorde novo vai para as preferências', async () => {
    await renderHome();
    expect(await link('Sequência, 6 dias, Complete hoje para chegar a 7, Família: 1 de 7 dias')).toBeTruthy();
    await waitFor(() => expect(getMemberPreferences().preferences.homeBestStreak?.value).toBe(6));
  });
  it('[RF-INI-PAINEL-008] C02 Sequência cresce no dia feito', async () => {
    await renderHome({ state: 'feito' });
    expect(await link('Sequência, 7 dias, Hoje completo, Família: 2 de 7 dias')).toBeTruthy();
  });
  it('[RF-INI-PAINEL-008] C03 Dia perdido zera a sequência e C07 o recorde guardado aparece', async () => {
    updateMemberPreferences({ homeBestStreak: 12 });
    await renderHome({ state: 'sequenciaZerada' });
    expect(await link('Sequência, 0 dias, Recorde: 12 dias, Família: 0 de 7 dias')).toBeTruthy();
    expect(getMemberPreferences().preferences.homeBestStreak?.value).toBe(12);
  });
  it('[RF-INI-PAINEL-008] C08 Falha não quebra a sequência: erro, e o recorde fica', async () => {
    updateMemberPreferences({ homeBestStreak: 12 });
    await renderHome({ state: 'erroSaude' });
    expect(await screen.findByText('Não foi possível carregar a sequência')).toBeTruthy();
    expect(screen.queryByText('0 dias')).toBeNull();
    expect(getMemberPreferences().preferences.homeBestStreak?.value).toBe(12);
  });
  it('[RF-INI-PAINEL-008] C02 uma sequência maior que o período lido continua nos períodos anteriores', async () => {
    const asked: string[] = [];
    // Every day complete since 1 August.
    const since = '2026-08-01';
    const complete = (s: HomeNutritionSummary): HomeNutritionSummary => ({
      ...s,
      members: s.members.map((m) => ({ ...m, days: m.days.map((d) => ({ ...d, mealsComplete: d.date >= since, loggedMeals: d.date >= since ? d.plannedMeals : [] })) })),
    });
    await renderHome({
      gateway: {
        nutritionSummary: async (_f, period) => (asked.push(period.date), complete(fakeNutritionSummary(period, 'feito'))),
        healthSummary: async (_f, period) => {
          const all = fakeHealthSummary(period, 'feito');
          return { ...all, members: all.members.map((m) => ({ ...m, days: m.days.map((d) => ({ ...d, workoutComplete: true })) })) };
        },
      },
    });
    // 1 August to 8 December: 130 days, in two periods.
    expect(await link(/^Sequência, 130 dias, Hoje completo/)).toBeTruthy();
    expect(new Set(asked).size).toBe(2);
  });
});

describe('RF-INI-PAINEL-009 Estados dos widgets', () => {
  it('[RF-INI-PAINEL-009] C01 Tudo vazio na família nova: cada widget convida, sem erro', async () => {
    await renderHome({ state: 'vazio' });
    expect(await screen.findByText('Registre a primeira refeição')).toBeTruthy();
    expect(await link('Dia completo, 0 de 3, Registre 3 refeições')).toBeTruthy();
    expect(await link('Sequência, 0 dias, Complete o primeiro dia')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.querySelectorAll('.mfp-widget--empty')).toHaveLength(6);
    // Nothing completed yet: no record to keep.
    expect(getMemberPreferences().preferences.homeBestStreak).toBeUndefined();
  });
  it('[RF-INI-PAINEL-009] C02 Em andamento e C03 feito no dia: o visto sai do estado, com o texto', async () => {
    await renderHome();
    await link(/^Treino de hoje, 1 de 2 feitos/);
    expect(document.querySelectorAll('.mfp-widget--done')).toHaveLength(0);
    cleanup();
    await renderHome({ state: 'feito' });
    const workout = await link(/^Treino de hoje, 2 de 2 feitos/);
    expect(workout.className).toContain('mfp-widget--done');
    expect(screen.getByRole('region', { name: 'Diário da família' }).className).toContain('mfp-widget--done');
  });
});

describe('RF-INI-PAINEL-010 Quem aparece', () => {
  it('[RF-INI-PAINEL-010] C01 Adultos e dependentes; C02 quem ainda não entrou não aparece', async () => {
    await renderHome();
    const diary = await screen.findByRole('region', { name: 'Diário da família' });
    expect(within(diary).getAllByRole('link')).toHaveLength(3);
    expect(within(diary).queryByText('Ana')).toBeNull();
  });
});

describe('RF-INI-PAINEL-010 A dependent with an account', () => {
  it('[RF-INI-PAINEL-010] the panel is for adults: a dependent sees no widget of the summaries, no error, and they are not asked', async () => {
    const adult = createFakeHomeGateway(0);
    const refused = vi.fn(async () => Promise.reject(new Error('403 adult-required')));
    await renderHome({
      gateway: {
        myContext: async () => ({ userId: 'U-LIA', displayName: 'Guilherme', family: { ...(await adult.myContext()).family!, kind: 'dependent' as const, role: null } }),
        nutritionSummary: refused,
        healthSummary: refused,
      },
    });
    expect(await screen.findByRole('link', { name: /^Cardápio de hoje/ })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('Diário da família')).toBeNull();
    expect(screen.queryByText('Treino de hoje')).toBeNull();
    expect(refused).not.toHaveBeenCalled();
  });
});

describe('RF-INI-PAINEL-011 Resumo do dia de quem está usando', () => {
  it('[RF-INI-PAINEL-011] C01 Resumo do dia no topo, C03 só os dados de quem está usando e C05 tocar abre o diário', async () => {
    await renderHome();
    const summary = await link(/^Seu resumo do dia: restam 860 kcal/);
    expect(summary.textContent).toContain('Restam 860 kcal');
    expect(summary.textContent).toContain('1.240 de 2.100 kcal');
    expect(summary.textContent).not.toContain('Marina');
    fireEvent.click(summary);
    expect(where()).toBe('/diary');
  });
  it('[RF-INI-PAINEL-011] C02 Acima da meta: diz quanto, sem a cor de excesso', async () => {
    await renderHome({ state: 'acimaDaMeta' });
    const summary = await link(/^Seu resumo do dia: 150 kcal acima da meta/);
    expect(summary.textContent).toContain('Acima +150 kcal');
    expect(summary.innerHTML).not.toContain('--over');
  });
  it('[RF-INI-PAINEL-011] C04 Sem meta: o resumo não aparece', async () => {
    await renderHome({ state: 'vazio' });
    await screen.findByText('Registre a primeira refeição');
    expect(screen.queryByText(/kcal/)).toBeNull();
  });
});

describe('RF-INI-PAINEL-012 Cardápio da semana', () => {
  it('[RF-INI-PAINEL-012] C01 Semana do cardápio, C02 próximo dia, C03 rascunho e C05 tocar abre a semana', async () => {
    await renderHome();
    const widget = await link('Cardápio da semana, Rascunho, 7 a 13 de dezembro, 7 de 28 refeições registradas, Amanhã · Almoço Escondidinho de abóbora · Jantar Sopa de lentilha');
    expect(widget.querySelectorAll('.mfp-widget-plan__meal--logged')).toHaveLength(7);
    expect(widget.querySelectorAll('.mfp-widget-plan__day--today')).toHaveLength(1);
    fireEvent.click(widget);
    expect(where()).toBe('/menu?week=2026-12-07');
  });
  it('[RF-INI-PAINEL-012] C04 Semana sem cardápio', async () => {
    await renderHome({ state: 'vazio' });
    expect(await link('Cardápio da semana, Sem cardápio esta semana, Gerar cardápio')).toBeTruthy();
  });
});

describe('RF-INI-PASSOS-004 Guia por módulo', () => {
  it('[RF-INI-RESUMO-002] C06 com o guia pedindo o primeiro cardápio, o aviso "Gerar cardápio" espera; sem o guia, ele aparece', async () => {
    await renderHome({ state: 'vazio' });
    const card = await guideCard();
    await screen.findByText('Registre a primeira refeição');
    expect(screen.queryByText('Ainda não há cardápio para esta semana')).toBeNull();
    fireEvent.click(within(card).getByRole('button', { name: 'Dispensar' }));
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
  });
  it('[RF-INI-PASSOS-004] C01 Um guia por módulo na família nova: três abas, a primeira aberta', async () => {
    await renderHome({ state: 'vazio' });
    const card = await guideCard();
    expect(within(card).getByRole('heading', { name: 'Prepare a sua família' })).toBeTruthy();
    expect(within(card).getAllByRole('tab', { selected: true }).map((b) => b.textContent)).toEqual(['Família']);
    expect(within(card).getByText('0 de 2 passos feitos')).toBeTruthy();
    expect(within(card).getByText('0 de 1 membro')).toBeTruthy();
  });
  it('[RF-INI-PASSOS-004] C02 Guia de Alimentação e C04 cada passo leva à tela certa', async () => {
    await renderHome({ state: 'guiaAlimentacao' });
    const card = await guideCard();
    fireEvent.click(within(card).getByRole('tab', { name: 'Alimentação' }));
    expect(within(card).getByText('1 de 4 passos feitos')).toBeTruthy();
    expect(within(card).getByText('4 de 7 receitas')).toBeTruthy();
    expect(within(card).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/diary/targets', '/recipes', '/menu']);
  });
  it('[RF-INI-PASSOS-004] C03 Guia de Saúde: treino e plano feitos, no fim da lista', async () => {
    await renderHome({ state: 'guiaSaude' });
    const card = await guideCard();
    fireEvent.click(within(card).getByRole('tab', { name: 'Saúde' }));
    expect(within(card).getByText('2 de 4 passos feitos')).toBeTruthy();
    expect(within(card).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/goals/new', '/measurements']);
  });
  it('[RF-INI-PASSOS-004] C05 Módulo pronto sai do guia, e o guia inteiro some com tudo feito', async () => {
    await renderHome({ state: 'vazio', gateway: { ownConversations: async () => 1, members: async () => createFakeHomeGateway(0).members('F') } });
    const card = await guideCard();
    expect(within(card).queryByRole('tab', { name: 'Família' })).toBeNull();
    expect(within(card).getByRole('tab', { name: 'Alimentação', selected: true })).toBeTruthy();
    cleanup();
    await renderHome();
    await link(/^Treino de hoje/);
    expect(screen.queryByText('Primeiros passos')).toBeNull();
  });
  it('[RF-INI-PASSOS-004] um passo feito em outra tela aparece feito na volta ao Início (DIV-210)', async () => {
    let conversations = 0;
    await renderHome({ state: 'vazio', gateway: { ownConversations: async () => conversations } });
    fireEvent.click(within(await guideCard()).getByRole('link', { name: 'Conversar: Falar com o assistente' }));
    expect(where()).toBe('/assistant');
    conversations = 1;
    fireEvent.click(screen.getByRole('link', { name: 'voltar ao Início' }));
    expect(await screen.findByText('1 de 2 passos feitos')).toBeTruthy();
  });
  it('[RF-INI-RESUMO-006] C01 módulo escondido no ambiente não tem aba nem passo', async () => {
    await renderHome({ state: 'vazio', navigation: { launched: ['home', 'health', 'family'], sections: ['health/workouts', 'health/goals', 'health/measurements'] } });
    const card = await guideCard();
    expect(within(card).queryByRole('tab', { name: 'Alimentação' })).toBeNull();
    expect(within(card).queryByText('Falar com o assistente')).toBeNull();
  });
  it('[RF-INI-PASSOS-003] C01 Dispensar esconde o guia e C02 vale só para o membro (a preferência dele)', async () => {
    await renderHome({ state: 'vazio' });
    fireEvent.click(within(await guideCard()).getByRole('button', { name: 'Dispensar' }));
    expect(screen.queryByText('Primeiros passos')).toBeNull();
    expect(getMemberPreferences().preferences.firstStepsDismissed?.value).toBe(true);
    await act(async () => {});
  });
});

describe('The Home while the context has no family (DIV-377)', () => {
  const real = createFakeHomeGateway(0);
  const without = async () => ({ ...(await real.myContext()), family: null });
  const skeleton = () => screen.queryByLabelText('Carregando o Início');

  it('[RF-INI-RESUMO-007] C05 família recém-criada que o serviço ainda não mostra: o espaço dos widgets fica na tela até a leitura trazer a família', async () => {
    const reads = vi.fn(async () => (reads.mock.calls.length < 2 ? without() : real.myContext()));
    await renderHome({ gateway: { myContext: reads }, settled: false });
    await waitFor(() => expect(reads).toHaveBeenCalledTimes(1));
    await act(async () => {});
    expect(skeleton()).not.toBeNull();
    expect(await screen.findByRole('region', { name: 'Diário da família' }, { timeout: 4_000 })).toBeTruthy();
    expect(skeleton()).toBeNull();
    expect(reads).toHaveBeenCalledTimes(2);
  });

  it('Saúde que ainda não conhece o membro (403 not-a-family-member) é lida de novo, sem mostrar erro; outra recusa mostra o erro na hora', async () => {
    const refused = (code: string) => new HttpError({ kind: 'http', status: 403, correlationId: 'test', problem: { type: 'about:blank', title: code, status: 403, code } as never });
    const late = vi.fn(async (...args: Parameters<typeof real.healthSummary>) => {
      if (late.mock.calls.length < 2) throw refused('not-a-family-member');
      return real.healthSummary(...args);
    });
    await renderHome({ gateway: { healthSummary: late } });
    await screen.findByRole('region', { name: 'Diário da família' });
    expect(screen.queryByText('Não foi possível carregar os treinos')).toBeNull();
    expect(await screen.findByText('1 de 2 feitos', {}, { timeout: 4_000 })).toBeTruthy();
    expect(late).toHaveBeenCalledTimes(2);
    cleanup();

    const denied = vi.fn(async () => { throw refused('adult-required'); });
    await renderHome({ gateway: { healthSummary: denied } });
    expect(await screen.findByText('Não foi possível carregar os treinos')).toBeTruthy();
    expect(denied).toHaveBeenCalledTimes(1);
  });

  it('leitura recusada por excesso de pedidos (429) é repetida, sem mostrar erro (DIV-1182)', async () => {
    const throttled = vi.fn(async (...args: Parameters<typeof real.healthSummary>) => {
      if (throttled.mock.calls.length < 2) throw new HttpError({ kind: 'http', status: 429, correlationId: 'test' });
      return real.healthSummary(...args);
    });
    await renderHome({ gateway: { healthSummary: throttled } });
    await screen.findByRole('region', { name: 'Diário da família' });
    expect(screen.queryByText('Não foi possível carregar os treinos')).toBeNull();
    expect(await screen.findByText('1 de 2 feitos', {}, { timeout: 4_000 })).toBeTruthy();
    expect(throttled).toHaveBeenCalledTimes(2);
  });

  it('quem não tem família vai para "Criar sua família", como na tela Família, em vez de ficar com o Início em branco', async () => {
    const reads = vi.fn(without);
    await renderHome({ gateway: { myContext: reads }, settled: false });
    await waitFor(() => expect(where()).toBe(routes.family.create()), { timeout: 9_000 });
    // The first read and one after each wait (400, 800, 1,600 and 3,200 ms).
    expect(reads).toHaveBeenCalledTimes(5);
  }, 12_000);
});
