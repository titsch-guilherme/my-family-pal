// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { planStore } from '../src/adapters/outbound/browser-plan-store.ts';
import type { Meal, MealChoice } from '../src/domain/menu.ts';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { choiceAt, choicesToSend, choose, copySource, copyWholeDay, FIRST_MEALS, isPlanAlive, missingCount, nextDay, openMeals, parsePlan, planDays, repeatConflicts, withCatalog, type PlanDraft } from '../src/domain/plan.ts';
import { click, NEXT_WEEK, pickInSearch, renderMenu, searchedFor, WEEK } from './harness.tsx';

const TODAY = '2026-12-12';
const [MON, TUE, WED, THU] = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'] as const;
const OMELETTE = 'receita-omelete-de-legumes';
const BREAD = 'receita-pao-com-ovos-mexidos';
const PORRIDGE = 'receita-mingau-de-aveia';
const TOFU = 'receita-tofu-xadrez';
const FRUIT = 'receita-fruta-com-castanhas';
const plan = (choices: ReadonlyArray<MealChoice> = [], more: Partial<PlanDraft> = {}): PlanDraft => ({ weekStart: NEXT_WEEK, meals: FIRST_MEALS, choices, savedAt: '2026-12-12T19:10:00.000Z', ...more });
const day = (date: string, [breakfast, lunch, snack, dinner]: ReadonlyArray<string | null> = [BREAD, TOFU, FRUIT, OMELETTE]): MealChoice[] => [
  { date, meal: 'breakfast', recipeId: breakfast! },
  { date, meal: 'lunch', recipeId: lunch! },
  { date, meal: 'afternoon_snack', recipeId: snack! },
  { date, meal: 'dinner', recipeId: dinner! },
];
/** The dish of a meal; undefined while it is open. */
const choiceOf = (draft: PlanDraft, date: string, meal: Meal) => choiceAt(draft, date, meal)?.recipeId;
const keep = (draft: PlanDraft) => planStore.write('familia-exemplo', 'guilherme', draft);
const kept = (week = NEXT_WEEK) => planStore.read('familia-exemplo', 'guilherme', week);
const at = (date: string) => `/menu/plan?week=${NEXT_WEEK}&step=${date}`;
const open = (path: string) => renderMenu(path, { persona: 'planning' });
const lunchPanel = () => screen.findByRole('region', { name: 'Almoço' });

beforeEach(() => localStorage.clear());

describe('RF-ALI-CARDAPIO-016 Montar o cardápio passo a passo', () => {
  it('[RF-ALI-CARDAPIO-016] C01 Começar pelo passo a passo: é a ação principal e abre com as quatro refeições marcadas', async () => {
    const h = await open(`/menu?week=${NEXT_WEEK}`);
    const start = await screen.findByRole('link', { name: 'Montar passo a passo' });
    expect(start.className).toContain('mfp-button--primary');
    expect(screen.getByRole('button', { name: 'Gerar cardápio' }).className).toContain('mfp-button--outline');
    fireEvent.click(start);
    expect(await screen.findByText(/^Metas de Guilherme e Marina\. Sem leite e amendoim para Guilherme/)).toBeTruthy();
    expect(screen.getAllByRole<HTMLInputElement>('checkbox').map((c) => c.checked)).toEqual([true, true, true, true, false]);
    await click('Começar');
    await waitFor(() => expect(h.location()).toBe(at(MON)));
    expect(await screen.findByText('Dia 1 de 7')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-016] C02 Gerar direto, sem o passo a passo: monta a semana inteira sem pedir nenhuma escolha', async () => {
    const h = await open(`/menu?week=${NEXT_WEEK}`);
    await click('Gerar cardápio');
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Gerar cardápio · 14 a 20 dez' })).getByRole('button', { name: 'Gerar' }));
    await click('Ver agora');
    expect(await screen.findByText('14 a 20 de dezembro · rascunho')).toBeTruthy();
    expect(h.calls.generateMenu).toHaveBeenCalledWith('familia-exemplo', NEXT_WEEK, { replaceExisting: false, includeLateSnack: false });
    expect(kept()).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-016] C03 Escolher as refeições de um dia: 3 sugestões, a próxima refeição abre e "Próximo dia" leva à terça', async () => {
    keep(plan());
    const h = await open(at(MON));
    const breakfast = within(await screen.findByRole('region', { name: 'Café da manhã' }));
    await waitFor(() => expect(breakfast.getAllByRole('listitem')).toHaveLength(3));
    fireEvent.click(breakfast.getByRole('button', { name: /Pão com ovos mexidos/ }));
    const lunch = within(await lunchPanel());
    expect(screen.getByRole('button', { name: 'Trocar café da manhã' })).toBeTruthy();
    await waitFor(() => expect(lunch.getAllByRole('listitem')).toHaveLength(3));
    expect(screen.getByText('As quantidades se ajustam conforme você escolhe o resto do dia.')).toBeTruthy();
    for (const meal of ['Almoço', 'Lanche da tarde', 'Jantar']) {
      const panel = within(await screen.findByRole('region', { name: meal }));
      fireEvent.click((await panel.findAllByRole('button', { name: /kcal/ }))[0]!);
    }
    await waitFor(() => expect(openMeals(kept()!, MON)).toEqual([]));
    expect(screen.queryByText('As quantidades se ajustam conforme você escolhe o resto do dia.')).toBeNull();
    await click('Próximo dia');
    await waitFor(() => expect(h.location()).toBe(at(TUE)));
  });

  it('[RF-ALI-CARDAPIO-016] C04 a cobertura e as quantidades de cada um vêm do serviço, com as escolhas da semana', async () => {
    keep(plan(day(MON)));
    const h = await open(at(MON));
    const coverage = await screen.findByRole('region', { name: 'Cobertura do dia' });
    expect(within(coverage).getAllByRole('progressbar').map((b) => b.getAttribute('aria-label'))).toEqual([expect.stringMatching(/^Você/), expect.stringMatching(/^Marina/)]);
    expect((await screen.findAllByText(/g de arroz$/)).length).toBe(3);
    expect(h.calls.previewDay).toHaveBeenCalledWith('familia-exemplo', { date: MON, choices: day(MON), includeLateSnack: false }, expect.anything());
  });

  it('[RF-ALI-CARDAPIO-016] C04 enquanto o serviço recalcula, a cobertura e as quantidades de antes continuam na tela', async () => {
    keep(plan(day(MON).slice(0, 1)));
    const state = createFakeMenuState('planning');
    const fake = createFakeMenuGateway(state);
    let held = false;
    const never = new Promise<never>(() => {});
    const h = await renderMenu(at(MON), { state, gateway: { previewDay: (familyId, input, call) => (held && !input.listDishes ? never : fake.previewDay(familyId, input, call)) } });
    await screen.findByRole('region', { name: 'Cobertura do dia' });
    const tofu = await within(await lunchPanel()).findByRole('button', { name: /Tofu xadrez/ });
    held = true;
    const asked = h.calls.previewDay.mock.calls.length;
    fireEvent.click(tofu);
    await waitFor(() => expect(h.calls.previewDay.mock.calls.length).toBeGreaterThan(asked));
    expect(screen.getByRole('button', { name: 'Trocar almoço' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Cobertura do dia' })).toBeTruthy();
    expect(screen.getAllByText(/g de pão/).length).toBeGreaterThan(0);
  });

  it('[RF-ALI-CARDAPIO-016] C05 "Buscar alimento ou receita" traz o que não combina, e o que foi confirmado na busca fica', async () => {
    keep(plan(day(MON).slice(0, 1)));
    await open(at(MON));
    const lunch = within(await lunchPanel());
    await waitFor(() => expect(lunch.getAllByRole('listitem')).toHaveLength(3));
    expect(lunch.queryByText('Frango ao curry com arroz')).toBeNull();
    expect(lunch.queryByRole('button', { name: 'Ver todas' })).toBeNull();
    fireEvent.click(lunch.getByRole('button', { name: 'Buscar alimento ou receita' }));
    expect(await searchedFor()).toMatchObject({ date: MON, meal: 'lunch', room: '10', returnTo: at(MON) });
    await pickInSearch('Frango ao curry com arroz');
    await screen.findByRole('button', { name: 'Trocar almoço' });
    expect(kept()!.accepted).toEqual(['receita-frango-ao-curry-com-arroz']);
    expect(choiceOf(kept()!, MON, 'lunch')).toBe('receita-frango-ao-curry-com-arroz');
  });

  it('[RF-ALI-CARDAPIO-016] C06 Repetir em outros dias: pergunta antes de trocar o que já foi escolhido', async () => {
    keep(plan([...day(MON), { date: WED, meal: 'breakfast', recipeId: PORRIDGE }]));
    await open(at(MON));
    const repeat = async () => {
      await click('Repetir café da manhã em outros dias');
      const sheet = within(await screen.findByRole('dialog', { name: 'Repetir café da manhã de segunda em' }));
      for (const name of ['Terça, 15', 'Quarta, 16', 'Quinta, 17']) fireEvent.click(sheet.getByRole('checkbox', { name }));
      fireEvent.click(sheet.getByRole('button', { name: 'Repetir em 3 dias' }));
      expect((await screen.findByRole('alertdialog', { name: 'Trocar o que já foi escolhido?' })).textContent).toContain('Já há outra escolha para café da manhã em quarta.');
    };
    const breakfasts = () => [TUE, WED, THU].map((d) => choiceOf(kept()!, d, 'breakfast'));
    await repeat();
    await click('Manter');
    await waitFor(() => expect(breakfasts()).toEqual([BREAD, PORRIDGE, BREAD]));
    await repeat();
    await click('Trocar');
    await waitFor(() => expect(breakfasts()).toEqual([BREAD, BREAD, BREAD]));
    expect(repeatConflicts(plan(day(MON)), day(MON)[0]!, [MON, TUE])).toEqual([]);
  });

  it('[RF-ALI-CARDAPIO-016] C07 Completar com o app: mantém o que foi escolhido e abre o resumo', async () => {
    keep(plan([...day(MON), { date: TUE, meal: 'dinner', recipeId: null }]));
    const h = await open(at(TUE));
    await click('Completar com o app');
    await click('Ver agora');
    await waitFor(() => expect(h.location()).toBe(at('summary')));
    const done = kept()!;
    expect(missingCount(done, planDays(NEXT_WEEK, TODAY))).toBe(0);
    expect(done.choices.filter((c) => c.date === MON)).toEqual(day(MON));
    expect(choiceOf(done, TUE, 'dinner')).toBeNull();
    expect(within(await screen.findByRole('link', { name: 'Mudar terça, 15' })).getByText('Sem planejar')).toBeTruthy();
    expect(screen.queryByText(/sem escolha\.$/)).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-016] C08 Criar o rascunho: envia as escolhas, guarda nada e abre a semana em Rascunho', async () => {
    keep(plan(day(MON)));
    const h = await open(at('summary'));
    expect(await screen.findByText('24 refeições sem escolha.')).toBeTruthy();
    await click('Criar cardápio');
    expect(await screen.findByText('Cardápio de 14 a 20 dez criado em rascunho.')).toBeTruthy();
    expect(h.calls.generateMenu).toHaveBeenCalledWith('familia-exemplo', NEXT_WEEK, { replaceExisting: false, includeLateSnack: false, choices: day(MON) });
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}`));
    expect(h.state.menus[NEXT_WEEK]!.status).toBe('draft');
    expect(kept()).toBeNull();
    expect(await screen.findByText('Refeições vazias')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-016] C09 Semana que já tem cardápio: confirma antes, e cancelar não muda nada', async () => {
    const state = createFakeMenuState('planning');
    await createFakeMenuGateway(state).generateMenu('familia-exemplo', NEXT_WEEK, { replaceExisting: false, includeLateSnack: false });
    const before = structuredClone(state.menus[NEXT_WEEK]);
    keep(plan(day(MON)));
    const h = await renderMenu(at('summary'), { state });
    await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Criar cardápio' }).disabled).toBe(false));
    await click('Criar cardápio');
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Substituir o cardápio desta semana?' }));
    expect(state.menus[NEXT_WEEK]).toEqual(before);
    fireEvent.click(dialog.getByRole('button', { name: 'Substituir' }));
    await waitFor(() => expect(h.calls.generateMenu).toHaveBeenCalledWith('familia-exemplo', NEXT_WEEK, expect.objectContaining({ replaceExisting: true })));
  });

  it('[RF-ALI-CARDAPIO-016] C10 Deixar uma refeição sem planejar: não conta como falta', async () => {
    keep(plan(day(MON).slice(0, 3)));
    await open(at(MON));
    await click('Não planejar');
    const row = await screen.findByRole('button', { name: /^Jantar/ });
    expect(row.textContent).toContain('Sem planejar');
    expect(openMeals(kept()!, MON)).toEqual([]);
    // Changing one's mind opens it again.
    fireEvent.click(row);
    expect(await screen.findByRole('region', { name: 'Jantar' })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-016] C11 Parar e continuar depois: "Continuar" abre a quarta; "Descartar" esquece', async () => {
    keep(plan([...day(MON), ...day(TUE)]));
    const h = await open(`/menu?week=${NEXT_WEEK}`);
    expect(await screen.findByText('Você começou a montar esta semana. 2 de 7 dias prontos.')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Continuar' }));
    await waitFor(() => expect(h.location()).toBe(at(WED)));
    expect(await screen.findByRole('button', { name: 'Segunda, 14, pronto' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await waitFor(() => expect(h.location()).toBe(at(TUE)));
  });

  it('[RF-ALI-CARDAPIO-016] C11 "Descartar" esquece a montagem', async () => {
    keep(plan(day(MON)));
    await open(`/menu?week=${NEXT_WEEK}`);
    await click('Descartar');
    await waitFor(() => expect(screen.queryByText(/^Você começou a montar/)).toBeNull());
    expect(kept()).toBeNull();
  });

  it('[RN-ALI-CARDAPIO-022] a montagem dura 7 dias ou até a semana passar', () => {
    expect(isPlanAlive(plan(), '2026-12-18')).toBe(true);
    expect(isPlanAlive(plan(), '2026-12-19')).toBe(false);
    expect(isPlanAlive(plan([], { weekStart: WEEK }), '2026-12-14')).toBe(false);
    keep(plan([], { savedAt: '2026-12-01T10:00:00.000Z' }));
    expect(planStore.readAlive('familia-exemplo', 'guilherme', NEXT_WEEK, TODAY)).toBeNull();
    expect(kept()).toBeNull();
    expect([parsePlan('{'), parsePlan('{"weekStart":1}'), parsePlan(null)]).toEqual([null, null, null]);
  });

  it('[RF-ALI-CARDAPIO-016] C12 Receita excluída enquanto a montagem estava parada: a refeição volta a ficar sem escolha', async () => {
    keep(plan([...day(MON), ...day(TUE, [BREAD, TOFU, FRUIT, 'receita-excluida'])]));
    await open(at(TUE));
    expect(await screen.findByRole('region', { name: 'Jantar' })).toBeTruthy();
    await waitFor(() => expect(openMeals(kept()!, TUE)).toEqual(['dinner']));
    expect(openMeals(kept()!, MON)).toEqual([]);
  });

  it('[RF-ALI-CARDAPIO-016] C12 Receita excluída com o resumo aberto: criar falha uma vez, e a refeição volta a ficar sem escolha', async () => {
    const state = createFakeMenuState('planning');
    const fake = createFakeMenuGateway(state);
    const dinner = day(MON).find((c) => c.meal === 'dinner')!.recipeId!;
    const has = () => state.recipes.some((r) => r.recipeId === dinner);
    keep(plan(day(MON)));
    const h = await renderMenu(at('summary'), {
      state,
      gateway: { generateMenu: (familyId, weekStart, options) => (options.choices?.some((c) => c.recipeId === dinner) && !has() ? Promise.reject(new MenuError('recipe-not-found')) : fake.generateMenu(familyId, weekStart, options)) },
    });
    expect(await screen.findByText('24 refeições sem escolha.')).toBeTruthy();
    state.recipes = state.recipes.filter((r) => r.recipeId !== dinner);
    await click('Criar cardápio');
    expect(await screen.findByText('25 refeições sem escolha.')).toBeTruthy();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(openMeals(kept()!, MON)).toEqual(['dinner']);
    await click('Criar cardápio');
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}`));
  });

  it('[RF-ALI-CARDAPIO-016] C12 o que a pessoa escolhe enquanto o app confere a receita excluída continua escolhido, e "Criar cardápio" espera a conferência', async () => {
    const state = createFakeMenuState('planning');
    const fake = createFakeMenuGateway(state);
    keep(plan(day(MON)));
    let failed = false;
    let checking = false;
    let arrive = () => {};
    const waiting = new Promise<void>((resolve) => (arrive = resolve));
    await renderMenu(at('summary'), {
      state,
      gateway: {
        generateMenu: () => {
          failed = true;
          return Promise.reject(new MenuError('recipe-not-found'));
        },
        previewDay: async (...args) => {
          if (failed && !checking) {
            checking = true;
            await waiting;
            return { ...(await fake.previewDay(...args)), unavailable: [{ date: MON, meal: 'lunch' as const }, { date: MON, meal: 'dinner' as const }] };
          }
          return fake.previewDay(...args);
        },
      },
    });
    expect(await screen.findByText('24 refeições sem escolha.')).toBeTruthy();
    await click('Criar cardápio');
    await waitFor(() => expect(checking).toBe(true));
    expect(screen.getByRole('button', { name: 'Criar cardápio' }).getAttribute('aria-busy')).toBe('true');
    // Meanwhile, Tuesday gets a breakfast and Monday another dinner.
    keep(choose(kept()!, [{ date: TUE, meal: 'breakfast', recipeId: BREAD }, { date: MON, meal: 'dinner', recipeId: PORRIDGE }]));
    arrive();
    await waitFor(() => expect(openMeals(kept()!, MON)).toEqual(['lunch']));
    expect(choiceOf(kept()!, MON, 'dinner')).toBe(PORRIDGE);
    expect(choiceOf(kept()!, TUE, 'breakfast')).toBe(BREAD);
  });

  it('[RN-ALI-CARDAPIO-022] ao continuar, o prato que passou a ter conflito volta a ficar sem escolha, menos o que foi escolhido com o aviso', () => {
    const dishes = [BREAD, FRUIT, OMELETTE].map((recipeId) => ({ recipeId, warnings: [] as string[] })).concat({ recipeId: TOFU, warnings: ['allergen:soy'] });
    const draft = plan(day(MON));
    expect(openMeals(withCatalog(draft, dishes), MON)).toEqual(['lunch']);
    expect(withCatalog({ ...draft, accepted: [TOFU] }, dishes).choices).toHaveLength(4);
  });

  it('[RF-ALI-CARDAPIO-016] C13 Sem permissão: o dependente não vê "Montar passo a passo" nem entra pelo endereço', async () => {
    const h = await renderMenu(at(MON), { persona: 'dependent' });
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}`));
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Montar passo a passo' })).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-016] C14 Copiar o jantar de ontem no almoço: o jantar vem primeiro e o de segunda não muda', async () => {
    keep(plan([...day(MON), { date: TUE, meal: 'breakfast', recipeId: PORRIDGE }]));
    await open(at(TUE));
    await click('Copiar de segunda');
    const sheet = within(await screen.findByRole('dialog', { name: 'Copiar de segunda' }));
    expect(sheet.queryByText('Do cardápio da semana anterior')).toBeNull();
    const rows = sheet.getAllByRole('listitem');
    expect(rows.map((r) => r.textContent)).toEqual(['Omelete de legumesJantar', 'Fruta com castanhasLanche da tarde', 'Tofu xadrez com arrozAlmoço', 'Pão com ovos mexidosCafé da manhã']);
    fireEvent.click(within(rows[0]!).getByRole('button'));
    await waitFor(() => expect(choiceOf(kept()!, TUE, 'lunch')).toBe(OMELETTE));
    expect(kept()!.choices.filter((c) => c.date === MON)).toEqual(day(MON));
  });

  it('[RF-ALI-CARDAPIO-016] C15 Copiar no primeiro dia: do domingo do cardápio da semana anterior', async () => {
    keep(plan(day(MON).slice(0, 1)));
    await open(at(MON));
    await click('Copiar de domingo, 13');
    const sheet = within(await screen.findByRole('dialog', { name: 'Copiar de domingo, 13' }));
    expect(sheet.getByText('Do cardápio da semana anterior')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: /^Sopa de lentilha/ }));
    await waitFor(() => expect(choiceOf(kept()!, MON, 'lunch')).toBe('receita-sopa-de-lentilha'));
  });

  it('[RF-ALI-CARDAPIO-016] C16 Copiar o dia inteiro: só preenche o que estava sem escolha', async () => {
    keep(plan([...day(MON), { date: TUE, meal: 'breakfast', recipeId: PORRIDGE }]));
    await open(at(TUE));
    await click('Copiar de segunda');
    await click('Copiar o dia inteiro');
    await waitFor(() => expect(openMeals(kept()!, TUE)).toEqual([]));
    expect(FIRST_MEALS.map((m) => choiceOf(kept()!, TUE, m))).toEqual([PORRIDGE, TOFU, FRUIT, OMELETTE]);
  });

  it('[RF-ALI-CARDAPIO-016] C17 Sem dia anterior: "Copiar de" só aparece a partir da terça', async () => {
    const state = createFakeMenuState('planning');
    state.menus = {};
    keep(plan(day(MON).slice(0, 1)));
    await renderMenu(at(MON), { state });
    await waitFor(async () => expect(within(await lunchPanel()).getAllByRole('listitem')).toHaveLength(3));
    expect(screen.queryByRole('button', { name: /^Copiar de/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Terça, 15' }));
    expect(await screen.findByRole('button', { name: 'Copiar de segunda' })).toBeTruthy();
  });

  it('[RN-ALI-CARDAPIO-021] sem conexão: as escolhas continuam na tela, e "Tentar de novo" calcula o dia', async () => {
    keep(plan(day(MON)));
    const fake = createFakeMenuGateway(createFakeMenuState('planning'));
    let offline = true;
    const previewDay = vi.fn(async (...args: Parameters<typeof fake.previewDay>) => {
      if (offline && !args[1].listDishes) throw new MenuError('network');
      return fake.previewDay(...args);
    });
    await renderMenu(at(MON), { persona: 'planning', gateway: { previewDay } });
    expect(await screen.findByText('Sem conexão para calcular o dia. Suas escolhas continuam guardadas neste aparelho.')).toBeTruthy();
    expect(await screen.findByText('Omelete de legumes')).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próximo dia' }).disabled).toBe(true);
    offline = false;
    await click('Tentar de novo');
    expect(await screen.findByRole('region', { name: 'Cobertura do dia' })).toBeTruthy();
  });

  it('[RN-ALI-CARDAPIO-021] na semana atual, os dias são de hoje em diante e o primeiro copia do dia anterior do cardápio', () => {
    expect(planDays(WEEK, TODAY)).toEqual([TODAY, '2026-12-13']);
    const menu = [{ date: '2026-12-11', meal: 'lunch' as const, recipeId: TOFU }, { date: '2026-12-11', meal: 'dinner' as const, recipeId: OMELETTE }, { date: TODAY, meal: 'lunch' as const, recipeId: BREAD }];
    const draft = plan([], { weekStart: WEEK });
    const source = copySource(draft, TODAY, planDays(WEEK, TODAY), menu, (id) => id !== TOFU)!;
    expect(source).toEqual({ date: '2026-12-11', fromMenu: true, meals: [{ meal: 'dinner', recipeId: OMELETTE }] });
    expect(copyWholeDay(draft, TODAY, source).choices).toEqual([{ date: TODAY, meal: 'dinner', recipeId: OMELETTE }]);
  });

  it('[RN-ALI-CARDAPIO-021] a refeição que ninguém quer planejar vai como "Não planejar"', () => {
    const draft = plan([], { meals: ['lunch', 'dinner'] });
    const sent = choicesToSend(choose(draft, [{ date: MON, meal: 'lunch', recipeId: TOFU }]), [MON]);
    expect(sent).toEqual([{ date: MON, meal: 'lunch', recipeId: TOFU }, { date: MON, meal: 'breakfast', recipeId: null }, { date: MON, meal: 'afternoon_snack', recipeId: null }]);
    expect(nextDay(plan(day(MON)), [MON, TUE])).toBe(TUE);
  });
});
