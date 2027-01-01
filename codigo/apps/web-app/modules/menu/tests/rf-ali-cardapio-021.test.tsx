// @vitest-environment jsdom
// The meal with several foods in the plan, in the week and in "Ajustar refeição". The search is tested in the foods module.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { itemsOfPlan, keepPlan } from './plan-steps.ts';
import { AmountBars } from '../src/adapters/inbound/ui/adjust-view.tsx';
import { createFakeMenuGateway, createFakeMenuState, FAKE_PLATE_FOODS } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { changesOf, changesOn, itemBar, NO_CHANGES, portionOf, rebased, reworks, withChanges, valuesOf, withAmount, withQuantity, withServings, type Portion } from '../src/domain/adjust.ts';
import { contentOf, withItems, type MealChoice, type MenuContext, type MenuItem, type MenuMeal, type PickedItem } from '../src/domain/menu.ts';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { choicesToSend, copySource, copyWholeDay, FIRST_MEALS, parsePlan, repeatConflicts, withCatalog, withoutLost, type PlanDraft } from '../src/domain/plan.ts';
import { amountField, dishName, ofEach, pickPerson, typeIn } from './adjust-steps.ts';
import { click, leaveSearch, NEXT_WEEK, pickInSearch, pickOf, renderMenu, searchedFor, WEEK, words } from './harness.tsx';

afterEach(cleanup);
beforeEach(() => localStorage.clear());

const [MON, TUE] = ['2026-12-14', '2026-12-15'] as const;
const SATURDAY = '2026-12-12';
const PLATE = ['Arroz integral cozido', 'Feijão preto cozido', 'Ovo cozido', 'Salada de folhas'];
const PLATE_IDS = FAKE_PLATE_FOODS.map((f) => f.recipeId);
const TITLE = 'Arroz integral cozido, feijão preto cozido e mais 2';
const CURRY = 'Frango ao curry com arroz';
const BREAD = 'receita-pao-com-ovos-mexidos';
const plate = (...names: ReadonlyArray<string>): PickedItem[] => names.map((n) => pickOf(n));
const at = (date: string) => `/menu/plan?week=${NEXT_WEEK}&step=${date}`;
const draft = (choices: ReadonlyArray<MealChoice>): PlanDraft => ({ weekStart: NEXT_WEEK, meals: FIRST_MEALS, choices, savedAt: '2026-12-12T19:10:00.000Z' });
const openPlan = (choices: ReadonlyArray<MealChoice>, date: string = MON) => {
  keepPlan(draft(choices));
  return renderMenu(at(date), { persona: 'planning' });
};
const breakfast = { date: MON, meal: 'breakfast' as const, recipeId: BREAD };
const lunch = (items: ReadonlyArray<PickedItem>, date: string = MON) => ({ date, meal: 'lunch' as const, items });
const panel = (name: string) => screen.findByRole('region', { name });
const button = (name: string) => screen.findByRole<HTMLButtonElement>('button', { name });

describe('RF-ALI-CARDAPIO-021 Montar uma refeição com vários alimentos: passo a passo', () => {
  it('[RF-ALI-CARDAPIO-021] C01 Compor o almoço com alimentos da busca: fica com os 4 itens e o lanche da tarde abre', async () => {
    const h = await openPlan([breakfast]);
    fireEvent.click(within(await panel('Almoço')).getByRole('button', { name: 'Buscar alimento ou receita' }));
    expect(await searchedFor()).toEqual({ date: MON, meal: 'lunch', room: '10', returnTo: at(MON) });
    await pickInSearch(...PLATE);
    expect(await panel('Lanche da tarde')).toBeTruthy();
    expect(h.location()).toBe(at(MON));
    expect(screen.getByText('4 itens')).toBeTruthy();
    for (const name of PLATE) expect(screen.getByText(name)).toBeTruthy();
    expect(itemsOfPlan(MON, 'lunch')!.map((i) => i.itemId)).toEqual(PLATE_IDS);
    // With several items, each one is taken out or added; the whole meal is not swapped.
    expect(screen.queryByRole('button', { name: 'Trocar almoço' })).toBeNull();
    await waitFor(() => expect(h.calls.previewDay.mock.calls.some(([, q]) => q.choices.some((c: MealChoice) => c.items?.length === 4 && c.items.every((i) => !('name' in i))))).toBe(true));
  });

  it('[RF-ALI-CARDAPIO-021] C07 "Copiar de" avisa da restrição de um alimento que ninguém marcou para refeição', async () => {
    keepPlan(draft([lunch(plate(...PLATE))]));
    const fake = createFakeMenuGateway(createFakeMenuState('planning'));
    let fail = true;
    const previewDay: typeof fake.previewDay = async (familyId, input) => {
      const answer = await fake.previewDay(familyId, input);
      if (input.date !== TUE || input.includeLateSnack !== undefined) return answer;
      if (fail) throw new Error('offline');
      return { ...answer, meals: answer.meals.map((m) => ({ ...m, warnings: ['allergen:milk'] })) };
    };
    await renderMenu(at(TUE), { persona: 'planning', gateway: { previewDay } });
    await click('Copiar de segunda');
    const sheet = within(await screen.findByRole('dialog', { name: 'Copiar de segunda' }));
    // Not read yet: nothing is copied as if there were no restriction.
    const retry = await sheet.findByRole('button', { name: 'Tentar de novo' });
    expect(sheet.getByRole<HTMLButtonElement>('button', { name: /^Arroz integral/ }).disabled).toBe(true);
    fail = false;
    fireEvent.click(retry);
    await waitFor(() => expect(sheet.getByRole('button', { name: /^Arroz integral/ }).textContent).toContain('Contém leite: Guilherme'));
    expect(sheet.getByRole<HTMLButtonElement>('button', { name: /^Arroz integral/ }).disabled).toBe(false);
  });

  it('[RF-ALI-CARDAPIO-021] C01 sair da busca sem escolher deixa a montagem como estava', async () => {
    const h = await openPlan([breakfast]);
    fireEvent.click(within(await panel('Almoço')).getByRole('button', { name: 'Buscar alimento ou receita' }));
    await leaveSearch();
    expect(await panel('Almoço')).toBeTruthy();
    expect(h.location()).toBe(at(MON));
    expect(itemsOfPlan(MON, 'lunch')).toBeUndefined();
  });

  it('[RF-ALI-CARDAPIO-021] C06 Adicionar e tirar um item: a receita ganha a salada, e volta a ficar só ela', async () => {
    await openPlan([breakfast, { date: MON, meal: 'lunch', recipeId: 'receita-arroz-feijao-e-ovo' }]);
    await waitFor(async () => expect((await button('Adicionar item ao almoço')).disabled).toBe(false));
    await click('Adicionar item ao almoço');
    expect(await searchedFor()).toMatchObject({ room: '9' });
    await pickInSearch('Salada de folhas');
    expect(await screen.findByText('2 itens')).toBeTruthy();
    expect(itemsOfPlan(MON, 'lunch')!.map((i) => [i.itemKind, i.itemId, i.quantity])).toEqual([['recipe', 'receita-arroz-feijao-e-ovo', 1], ['food', 'alimento-salada-de-folhas', 60]]);
    await click('Tirar salada de folhas');
    await waitFor(() => expect(screen.queryByText('2 itens')).toBeNull());
    expect(screen.queryByRole('button', { name: /^Tirar/ })).toBeNull();
    expect(await button('Trocar almoço')).toBeTruthy();
    expect(itemsOfPlan(MON, 'lunch')!.map((i) => i.itemId)).toEqual(['receita-arroz-feijao-e-ovo']);
  });

  it('[RF-ALI-CARDAPIO-021] C08 Cobertura do dia com vários itens: soma todos, e o almoço recebe a parte de um almoço', async () => {
    const gateway = createFakeMenuGateway(createFakeMenuState('planning'));
    const day = await gateway.previewDay('familia-exemplo', { date: MON, choices: [lunch(plate(...PLATE))] });
    const { items } = day.meals[0]!;
    const guilherme = items!.map((i) => i.members.find((m) => m.memberId === 'guilherme')!.quantity);
    const [servings] = day.meals[0]!.servings.filter((s) => s.memberId === 'guilherme').map((s) => s.servings);
    expect(servings).toBeGreaterThan(1);
    expect(guilherme[1]).toBe(servings);
    expect(day.coverage.find((c) => c.memberId === 'guilherme')!.percent.kcal).toBeLessThan(120);
    // Lia has no target: what was picked, as it was picked (C03).
    expect(items!.map((i) => i.members.find((m) => m.memberId === 'lia')!.quantity)).toEqual([150, 1, 1, 60]);
  });

  it('[RF-ALI-CARDAPIO-021] C11 Limite de itens: com 10, "Adicionar item" fica desativado e diz por quê', async () => {
    const many = Array.from({ length: 10 }, (_, i): PickedItem => ({ itemKind: 'food', itemId: `alimento-${i}`, quantity: 1, measureId: 'gram', name: `Alimento ${i}` }));
    await renderTen(many);
    expect((await button('Adicionar item ao almoço')).disabled).toBe(true);
    expect(screen.getByText('Uma refeição tem no máximo 10 itens.')).toBeTruthy();
  });
  // The example's service does not know these foods: the day stays as it was.
  const renderTen = async (items: ReadonlyArray<PickedItem>) => {
    const state = createFakeMenuState('planning');
    const fake = createFakeMenuGateway(state);
    keepPlan(draft([breakfast, lunch(items)]));
    return renderMenu(at(MON), { state, gateway: { previewDay: async (f, q) => ({ ...(await fake.previewDay(f, { ...q, choices: [] })), unavailable: [] }) } });
  };

  it('[RF-ALI-CARDAPIO-021] "Repetir em outros dias" leva todos os itens, e o resumo da semana junta os nomes', async () => {
    await openPlan([breakfast, lunch(plate(...PLATE))]);
    await click('Repetir almoço em outros dias');
    const sheet = within(await screen.findByRole('dialog', { name: 'Repetir almoço de segunda em' }));
    fireEvent.click(sheet.getByRole('checkbox', { name: 'Terça, 15' }));
    fireEvent.click(sheet.getByRole('button', { name: /^Repetir em 1 dia/ }));
    await waitFor(() => expect(itemsOfPlan(TUE, 'lunch')!.map((i) => i.itemId)).toEqual(PLATE_IDS));
    cleanup();
    await renderMenu(at('summary'), { persona: 'planning' });
    expect((await screen.findAllByText(TITLE))).toHaveLength(2);
  });

  it('[RF-ALI-CARDAPIO-021] criar o cardápio com os itens leva cada um deles para a semana', async () => {
    const h = await openPlan([breakfast, lunch(plate(...PLATE))], 'summary');
    await waitFor(async () => expect((await button('Criar cardápio')).disabled).toBe(false));
    await click('Criar cardápio');
    await waitFor(() => expect(h.state.menus[NEXT_WEEK]).toBeTruthy());
    expect(h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === MON && m.meal === 'lunch')!.items!.map((i) => i.name)).toEqual(PLATE);
  });

  it('[RN-ALI-CARDAPIO-026] regras do rascunho: somar, tirar o que sumiu, copiar e comparar', () => {
    const [rice, beans, egg] = plate(...PLATE) as [PickedItem, PickedItem, PickedItem];
    expect(withItems([rice, beans], [{ ...rice, quantity: 50 }, egg]).map((i) => i.quantity)).toEqual([200, 1, 1]);
    expect(withItems([rice], [{ ...rice, measureId: 'medida-colher', quantity: 2 }])).toHaveLength(2);
    const recipe: PickedItem = { itemKind: 'recipe', itemId: BREAD, quantity: 1, name: 'Pão' };
    expect(contentOf([recipe])).toEqual({ recipeId: BREAD });
    expect(contentOf([{ ...recipe, quantity: 2 }])).toHaveProperty('items');
    const plan = draft([lunch([rice, recipe]), lunch([recipe], TUE)]);
    // A recipe the family no longer has leaves; a food nobody marked for the menu stays.
    expect(withCatalog(plan, []).choices).toEqual([lunch([rice])]);
    expect(withCatalog(plan, [{ recipeId: BREAD, warnings: [] }])).toBe(plan);
    expect(withoutLost(plan, [{ date: MON, meal: 'lunch', itemIds: [rice.itemId] }]).choices).toEqual([lunch([recipe]), lunch([recipe], TUE)]);
    expect(withoutLost(plan, [{ date: TUE, meal: 'lunch', itemIds: [BREAD] }]).choices).toEqual([lunch([rice, recipe])]);
    expect(repeatConflicts(plan, lunch([rice, recipe]), [MON, TUE])).toEqual([TUE]);
    expect(choicesToSend(plan, [MON])[0]!.items![0]).not.toHaveProperty('name');
    const source = copySource(plan, TUE, [MON, TUE], [], () => true)!;
    expect(copyWholeDay(draft([]), TUE, source).choices).toEqual([lunch([rice, recipe], TUE)]);
    expect(parsePlan(JSON.stringify(plan))?.choices).toEqual(plan.choices);
    expect(parsePlan(JSON.stringify(draft([lunch([])])))).toBeNull();
  });
});

describe('RF-ALI-CARDAPIO-021 Montar uma refeição com vários alimentos: na semana e em "Ajustar refeição"', () => {
  // The fake week uses the short names of the prototype.
  const SHORT = 'Arroz integral, feijão preto e mais 2';
  const MEAL = `/menu/meal?week=${WEEK}&date=${SATURDAY}&meal=lunch`;
  const rice = () => amountField(/^Arroz integral( cozido)?, em gramas/);
  const beans = () => amountField(/^Feijão preto( cozido)?, em concha/);
  const portion = () => amountField('Porção do prato, em porções');
  const saved = (h: Awaited<ReturnType<typeof renderMenu>>) => h.state.menus[WEEK]!.meals.find((m) => m.date === SATURDAY && m.meal === 'lunch')!;

  it('[RF-ALI-CARDAPIO-021] C05 Ver a refeição na semana: o nome junta os itens, com as calorias da porção do prato e "Para você"', async () => {
    await renderMenu(`/menu?week=${WEEK}&day=${SATURDAY}`, { persona: 'several' });
    const card = (await screen.findByText(SHORT)).closest('article')!;
    expect(words(card)).toContain('407 kcal por porção');
    expect(words(card)).toContain('Para você: 265 g de arroz integral, 1,75 concha de feijão preto, 1,75 ovo e 105 g de salada');
    expect(within(card).getByRole('link', { name: `Ajustar ${SHORT}` })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-021] C03 Quantidades de cada pessoa: a porção do prato, em medidas que dá para medir', async () => {
    await renderMenu(MEAL, { persona: 'several' });
    await waitFor(() => expect(dishName()).toBe(SHORT));
    const people = ['Você', 'Marina', 'Lia'];
    expect(await ofEach(people, rice)).toEqual(['265', '225', '150']);
    expect(await ofEach(people, beans)).toEqual(['1,75', '1,5', '1']);
    expect(await ofEach(people, portion)).toEqual(['1,75', '1,5', '1']);
    expect(screen.getByText('Muda todos os itens juntos. 1 porção é o que foi escolhido na busca.')).toBeTruthy();
    expect(screen.getByText('Preparar 640 g no total')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-021] C04 Mudar um item só para uma pessoa: os outros itens e as outras pessoas continuam iguais', async () => {
    const h = await renderMenu(MEAL, { persona: 'several' });
    typeIn(await rice(), '200');
    expect((await beans()).value).toBe('1,75');
    expect(screen.getByRole('button', { name: 'Voltar ao calculado' })).toBeTruthy();
    await waitFor(() => expect(document.querySelector('.mfp-menu-impact')!.textContent).toMatch(/\(−80\)/));
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledWith('familia-exemplo', expect.any(String), { date: SATURDAY, meal: 'lunch', itemAmounts: [{ memberId: 'guilherme', itemId: PLATE_IDS[0], quantity: 200 }] }));
    const [first] = saved(h).items!;
    expect(first!.members).toEqual([{ memberId: 'guilherme', quantity: 200, manual: true }, { memberId: 'marina', quantity: 225, manual: false }, { memberId: 'lia', quantity: 150, manual: false }]);
  });

  it('[RF-ALI-CARDAPIO-021] C04 a barra do prato muda os itens juntos, e "Voltar ao calculado" desfaz', async () => {
    const h = await renderMenu(MEAL, { persona: 'several' });
    typeIn(await portion(), '1');
    expect((await rice()).value).toBe('150');
    typeIn(await rice(), '0');
    expect(screen.getByText('Não entra')).toBeTruthy();
    await click('Voltar ao calculado');
    expect((await rice()).value).toBe('265');
    typeIn(await portion(), '1');
    typeIn(await rice(), '100');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledWith('familia-exemplo', expect.any(String), { date: SATURDAY, meal: 'lunch', servings: [{ memberId: 'guilherme', servings: 1 }], itemAmounts: [{ memberId: 'guilherme', itemId: PLATE_IDS[0], quantity: 100 }] }));
  });

  it('[RF-ALI-CARDAPIO-021] C06 Adicionar e tirar um item: com um só, "Tirar" deixa de aparecer', async () => {
    const h = await renderMenu(MEAL);
    await waitFor(() => expect(dishName()).toBe(CURRY));
    await click('Adicionar item');
    expect(await searchedFor()).toMatchObject({ date: SATURDAY, meal: 'lunch', room: '9' });
    await pickInSearch('Salada de folhas');
    await waitFor(() => expect(dishName()).toBe(`${CURRY} e salada de folhas`));
    expect(h.calls.previewDay).toHaveBeenLastCalledWith('familia-exemplo', expect.objectContaining({ adjust: { meal: 'lunch', items: [{ itemKind: 'recipe', itemId: 'receita-frango-ao-curry-com-arroz', quantity: 1 }, { itemKind: 'food', itemId: 'alimento-salada-de-folhas', measureId: 'gram', quantity: 60 }] } }));
    // Nothing is saved until "Salvar".
    expect(h.calls.updateMeal).not.toHaveBeenCalled();
    await click('Tirar salada de folhas');
    await waitFor(() => expect(dishName()).toBe(CURRY));
    expect(screen.queryByRole('button', { name: /^Tirar/ })).toBeNull();
    await click('Salvar');
    await waitFor(() => expect(saved(h).items!.map((i) => i.name)).toEqual([CURRY]));
  });

  it('[RF-ALI-CARDAPIO-021] C06 trocar um item: a busca escolhe um só, no lugar dele, e o que foi mudado nos outros fica', async () => {
    const h = await renderMenu(MEAL, { persona: 'several' });
    await pickPerson('Marina');
    typeIn(await beans(), '0,5');
    await click('Trocar arroz integral');
    expect(await searchedFor()).toMatchObject({ swap: '1' });
    await pickInSearch('Salada de grão-de-bico');
    await waitFor(() => expect(dishName()).toBe('Salada de grão-de-bico, feijão preto cozido e mais 2'));
    // The same person, with the change that was not saved yet.
    expect(screen.getByRole('button', { name: 'Marina' }).getAttribute('aria-pressed')).toBe('true');
    expect((await beans()).value).toBe('0,5');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    const [, , sent] = h.calls.updateMeal.mock.calls[0]!;
    expect(sent.items.map((i: PickedItem) => i.itemId)).toEqual(['receita-salada-de-grao-de-bico', ...PLATE_IDS.slice(1)]);
    expect(sent.itemAmounts).toEqual([{ memberId: 'marina', itemId: PLATE_IDS[1], quantity: 0.5 }]);
  });

  it('[RF-ALI-CARDAPIO-021] C04 mudar um item e depois adicionar outro: a tela já conta com a mudança, e é o que fica salvo', async () => {
    const h = await renderMenu(MEAL, { persona: 'several' });
    typeIn(await rice(), '50');
    await click('Tirar salada');
    await waitFor(() => expect(screen.queryByRole('button', { name: /^Tirar salada/ })).toBeNull());
    const byHand = [{ memberId: 'guilherme', itemId: PLATE_IDS[0], quantity: 50 }];
    expect(h.calls.previewDay).toHaveBeenLastCalledWith('familia-exemplo', expect.objectContaining({ adjust: { meal: 'lunch', items: expect.any(Array), itemAmounts: byHand } }));
    expect((await rice()).value).toBe('50');
    // The beans and the egg make up for the rice.
    const shown = (await beans()).value;
    expect(Number(shown.replace(',', '.'))).toBeGreaterThan(1.75);
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledWith('familia-exemplo', expect.any(String), { date: SATURDAY, meal: 'lunch', items: expect.any(Array), itemAmounts: byHand }));
    expect(saved(h).items![1]!.members[0]!.quantity).toBe(Number(shown.replace(',', '.')));
  });

  it('[RF-ALI-CARDAPIO-021] C04 mudar um item depois de tirar outro: os que ficaram são salvos como estão na tela', async () => {
    const h = await renderMenu(MEAL, { persona: 'several' });
    await rice();
    await click('Tirar salada');
    await waitFor(() => expect(screen.queryByRole('button', { name: /^Tirar salada/ })).toBeNull());
    const shown = (await beans()).value;
    typeIn(await rice(), '50');
    expect((await beans()).value).toBe(shown);
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    expect(h.calls.updateMeal.mock.calls[0]![2]).toMatchObject({ servings: [{ memberId: 'guilherme' }], itemAmounts: [{ memberId: 'guilherme', itemId: PLATE_IDS[0], quantity: 50 }] });
    expect(saved(h).items!.map((i) => i.members[0]!.quantity).slice(0, 2)).toEqual([50, Number(shown.replace(',', '.'))]);
  });

  /** The service answers only when the test says so. */
  const slowPreview = (persona: 'several' | 'adult') => {
    const state = createFakeMenuState(persona);
    const gateway = createFakeMenuGateway(state);
    let answer = () => {};
    const previewDay = async (...args: Parameters<typeof gateway.previewDay>) => {
      await new Promise<void>((done) => void (answer = done));
      return gateway.previewDay(...args);
    };
    return { options: { state, gateway: { previewDay } }, answer: () => act(async () => answer()) };
  };

  it('[RF-ALI-CARDAPIO-021] C04 o que se muda enquanto o serviço calcula fica na tela e é salvo (DIV-2677)', async () => {
    const { options, answer } = slowPreview('several');
    const h = await renderMenu(MEAL, options);
    typeIn(await beans(), '1');
    await click('Tirar salada');
    await waitFor(() => expect(h.calls.previewDay).toHaveBeenCalled());
    typeIn(await rice(), '50');
    await pickPerson('Marina');
    typeIn(await portion(), '2');
    typeIn(await rice(), '100');
    await answer();
    await waitFor(() => expect(screen.queryByRole('button', { name: /^Tirar salada/ })).toBeNull());
    expect((await portion()).value).toBe('2');
    expect((await rice()).value).toBe('100');
    await pickPerson('Você');
    expect((await rice()).value).toBe('50');
    expect((await beans()).value).toBe('1');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    const [rices, blackBeans] = saved(h).items!;
    expect(rices!.members.slice(0, 2).map((m) => m.quantity)).toEqual([50, 100]);
    expect(blackBeans!.members[0]!.quantity).toBe(1);
  });

  it('[RF-ALI-CARDAPIO-021] C04 a porção do prato mudada enquanto o serviço calcula leva os itens da resposta (DIV-2677)', async () => {
    const { options, answer } = slowPreview('several');
    await renderMenu(MEAL, options);
    await rice();
    await click('Tirar salada');
    await waitFor(() => expect(document.querySelector('.mfp-button[disabled]')).toBeTruthy());
    typeIn(await portion(), '1');
    await answer();
    await waitFor(() => expect(screen.queryByRole('button', { name: /^Tirar salada/ })).toBeNull());
    expect([(await portion()).value, (await rice()).value, (await beans()).value]).toEqual(['1', '150', '1']);
    await pickPerson('Lia');
    expect((await rice()).value).toBe('150');
    expect(screen.queryByRole('button', { name: 'Voltar ao calculado' })).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-015] C06 mexer na barra depois de "Voltar ao calculado", antes da resposta, vale (DIV-2677)', async () => {
    const { options, answer } = slowPreview('several');
    const first = await renderMenu(MEAL, options);
    typeIn(await rice(), '200');
    await click('Salvar');
    await waitFor(() => expect(first.calls.updateMeal).toHaveBeenCalled());
    cleanup();
    const h = await renderMenu(MEAL, options);
    expect((await rice()).value).toBe('200');
    await click('Voltar ao calculado');
    await waitFor(() => expect(h.calls.previewDay).toHaveBeenCalled());
    typeIn(await beans(), '0,5');
    await answer();
    await waitFor(async () => expect((await rice()).value).toBe('150'));
    expect((await beans()).value).toBe('0,5');
  });

  it.each(['digitar', 'arrastar'])('[RF-ALI-CARDAPIO-015] C06 %s a porção do prato depois de "Voltar ao calculado", antes da resposta, leva o que foi calculado (DIV-2677)', async (how) => {
    const { options, answer } = slowPreview('several');
    const first = await renderMenu(MEAL, options);
    typeIn(await rice(), '50');
    await click('Salvar');
    await waitFor(() => expect(first.calls.updateMeal).toHaveBeenCalled());
    cleanup();
    const h = await renderMenu(MEAL, options);
    expect((await rice()).value).toBe('50');
    await click('Voltar ao calculado');
    await waitFor(() => expect(h.calls.previewDay).toHaveBeenCalled());
    const bar = screen.getByRole('slider', { name: 'Porção do prato' });
    if (how === 'digitar') typeIn(await portion(), '3');
    else for (const v of ['2', '2.25', '2.5', '2.75', '3']) fireEvent.change(bar, { target: { value: v } });
    await answer();
    await waitFor(async () => expect((await rice()).value).toBe('450'));
    expect((await portion()).value).toBe('3');
  });

  it('[RF-ALI-CARDAPIO-021] C06 a porção mudada enquanto a receita ganha outro item segue como quantidade dela (DIV-2677)', async () => {
    const { options, answer } = slowPreview('adult');
    await renderMenu(MEAL, options);
    await waitFor(() => expect(dishName()).toBe(CURRY));
    await click('Adicionar item');
    await pickInSearch('Salada de folhas');
    typeIn(await amountField('Porção, em porções'), '2,5');
    await answer();
    await waitFor(() => expect(dishName()).toBe(`${CURRY} e salada de folhas`));
    expect((await amountField(new RegExp(`^${CURRY}, em`))).value).toBe('2,5');
  });

  it('[RF-ALI-CARDAPIO-021] C04 o campo do item aceita até 9.999, o limite do serviço (DIV-2678)', async () => {
    await renderMenu(MEAL, { persona: 'several' });
    typeIn(await rice(), '9999');
    expect((await rice()).value).toBe('9999');
    typeIn(await rice(), '10000');
    expect((await rice()).value).toBe('9999');
    // Nor does the bar of the whole plate take an item past it.
    const [item] = createFakeMenuState('several').menus[WEEK]!.meals.find((m) => m.date === SATURDAY && m.meal === 'lunch')!.items!;
    const sack = { ...item!, quantity: 5000 };
    expect(itemBar(sack)).toMatchObject({ max: 9995, mark: 5000 });
    expect(withServings({ servings: 1, amounts: { [sack.itemId]: 5000 } }, 3, [sack]).amounts[sack.itemId]).toBe(9999);
  });

  it('[RF-ALI-CARDAPIO-021] sair da busca sem escolher volta com o que não foi salvo; abrir de novo pela semana, não', async () => {
    await renderMenu(MEAL, { persona: 'several' });
    typeIn(await rice(), '200');
    await click('Adicionar item');
    await leaveSearch();
    expect((await rice()).value).toBe('200');
    cleanup();
    await renderMenu(MEAL, { persona: 'several' });
    expect((await rice()).value).toBe('265');
  });

  it('[RF-ALI-CARDAPIO-021] C11 Limite de itens: o que o serviço recusa é dito', async () => {
    const h = await renderMenu(MEAL, { persona: 'several' });
    await rice();
    await click('Adicionar item');
    await pickInSearch(...Array.from({ length: 7 }, (_, i) => ({ ...pickOf('Ovo cozido'), itemId: `alimento-${i}` })));
    expect(await screen.findByText('Uma refeição tem no máximo 10 itens.')).toBeTruthy();
    expect(h.calls.updateMeal).not.toHaveBeenCalled();
    expect(dishName()).toBe(SHORT);
  });

  it.each([
    ['C14 Semana com 150 itens', 'week-full', 'A semana tem no máximo 150 itens.'],
    ['C15 Cardápio grande demais', 'menu-too-large', 'O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo.'],
  ] as const)('[RF-ALI-CARDAPIO-021] %s: nada é salvo, o app diz o que fazer e a escolha continua na tela', async (_name, code, text) => {
    const h = await renderMenu(MEAL, { persona: 'several', gateway: { updateMeal: async () => Promise.reject(new MenuError(code)) } });
    await rice();
    fireEvent.change(await rice(), { target: { value: '300' } });
    await click('Salvar');
    expect(await screen.findByText(text)).toBeTruthy();
    expect(h.calls.updateMeal).toHaveBeenCalledTimes(1);
    expect((await rice()).value).toBe('300');
  });

  it('[RF-ALI-CARDAPIO-021] C07 Aviso de restrição: a página da refeição diz o que cada item tem', async () => {
    const state = createFakeMenuState('several');
    const fake = createFakeMenuGateway(state);
    await renderMenu(MEAL, { state, gateway: { getFood: async (f, id) => ({ ...(await fake.getFood(f, id)), allergens: id === 'alimento-ovo-cozido' ? ['milk'] : [] }) } });
    expect(await screen.findAllByText('Contém leite: atenção à intolerância à lactose de Guilherme.')).toHaveLength(1);
  });

  it('[RF-ALI-CARDAPIO-021] C13 Cardápio criado antes: a refeição de uma receita só continua igual, com uma barra', async () => {
    await renderMenu(MEAL);
    await waitFor(() => expect(dishName()).toBe(CURRY));
    expect(screen.getAllByRole('slider')).toHaveLength(1);
    expect(await amountField('Porção, em porções')).toBeTruthy();
    expect(await button('Trocar')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-021] C03 refeição vazia: "Escolher" abre a busca e salva os itens', async () => {
    const state = createFakeMenuState();
    state.menus[WEEK] = { ...state.menus[WEEK]!, meals: state.menus[WEEK]!.meals.filter((m) => !(m.date === SATURDAY && m.meal === 'lunch')) };
    const h = await renderMenu(MEAL, { state });
    await click('Escolher');
    await pickInSearch(...PLATE);
    await waitFor(() => expect(h.location()).toBe('/menu'));
    expect(saved(h).items!.map((i) => i.name)).toEqual(PLATE);
    expect(h.calls.updateMeal).toHaveBeenCalledTimes(1);
  });

  // The rice of the recipe is flexible, and the recipe is one of the items.
  const curry: MenuItem = {
    itemKind: 'recipe', itemId: 'curry', name: 'Curry', quantity: 1, perServing: { kcal: 600, proteinG: 40, carbsG: 60, fatG: 20 },
    members: [{ memberId: 'a', quantity: 1 }],
    flexibleIngredients: [{ foodId: 'rice', name: 'Arroz', unit: 'g', amountPerServing: 50, members: [{ memberId: 'a', amount: 80, adjusted: true, manual: false }], totalAmount: 80 }],
    ingredients: [{ foodId: 'rice', name: 'Arroz', unit: 'g', flexible: true, amountPerServing: 50, values: { kcal: 180, proteinG: 4, carbsG: 40, fatG: 0 } }],
  };
  const salad: MenuItem = { itemKind: 'food', itemId: 'salad', name: 'Salada', quantity: 60, serving: { quantity: 60, measureId: 'gram', measureName: 'gram', baseAmount: 1, baseUnit: 'g' }, perServing: { kcal: 12, proteinG: 1, carbsG: 2, fatG: 0 }, members: [{ memberId: 'a', quantity: 105 }] };
  const meal: MenuMeal = { date: SATURDAY, meal: 'lunch', itemKind: 'recipe', recipeId: 'curry', recipeName: 'Curry', servings: [{ memberId: 'a', servings: 1.75 }], perServing: { kcal: 612, proteinG: 41, carbsG: 62, fatG: 20 }, items: [curry, salad] };

  it('[RN-ALI-CARDAPIO-026] ingrediente flexível dentro de um item: tem quantidade e valor próprios', () => {
    const start = portionOf(meal, 'a');
    expect(start.amounts).toEqual({ curry: 1, 'curry|rice': 80, salad: 105 });
    expect(Math.round(valuesOf(meal, start).kcal)).toBe(600 + 30 * 3.6 + 21);
    const twice = withQuantity(start, curry, 2);
    expect(twice.amounts['curry|rice']).toBe(160);
    expect(changesOf(meal, 'a', start, { ...start, amounts: { ...start.amounts, 'curry|rice': 100 } })).toEqual({ servings: [], itemAmounts: [], ingredientAmounts: [{ memberId: 'a', itemId: 'curry', foodId: 'rice', amount: 100 }] });
    // An item taken out by hand stays out when the plate grows.
    expect(withServings(withQuantity(start, salad, 0), 2, meal.items).amounts['salad']).toBe(0);
  });

  it('[RF-ALI-CARDAPIO-021] C04 quem fica com 0 da receita não tem a barra do ingrediente dela, e só o item é salvo', () => {
    const start = portionOf(meal, 'a');
    const none = withQuantity(start, curry, 0);
    expect(changesOf(meal, 'a', start, none)).toEqual({ servings: [], itemAmounts: [{ memberId: 'a', itemId: 'curry', quantity: 0 }], ingredientAmounts: [] });
    const context = { members: [{ memberId: 'a', displayName: 'Ana' }], memberId: 'a' } as unknown as MenuContext;
    const bars = (portion: Portion) => <AmountBars context={context} meal={meal} portion={portion} portionFor={() => portion} busy={false} onChange={() => {}} onSwap={() => {}} onRemove={() => {}} />;
    const { rerender } = render(bars(start));
    expect(screen.getByRole('slider', { name: 'Arroz' })).toBeTruthy();
    rerender(bars(none));
    expect(screen.queryByRole('slider', { name: 'Arroz' })).toBeNull();
    expect(screen.getByRole('slider', { name: 'Curry' })).toBeTruthy();
    // Back in the plate, the ingredient is what the recipe gives.
    expect(withQuantity(none, curry, 1).amounts['curry|rice']).toBe(curry.flexibleIngredients![0]!.amountPerServing);
  });

  it('[RN-ALI-CARDAPIO-020] só o que mudou durante o cálculo fica por cima da resposta (DIV-2677)', () => {
    const start = portionOf(meal, 'a');
    const without: MenuMeal = { ...meal, items: [curry] };
    const given = portionOf(without, 'a');
    const by = (...keys: string[]) => new Set(keys);
    expect(rebased(meal, without, start, start, given, by())).toEqual(given);
    expect(rebased(meal, without, start, withQuantity(start, salad, 30), given, by('salad'))).toEqual(given);
    expect(rebased(meal, without, start, withAmount(start, 'curry|rice', 60), given, by('curry|rice'))).toEqual({ ...given, amounts: { curry: 1, 'curry|rice': 60 } });
    // A dish alone that becomes a plate, and a plate that is a dish alone again.
    const { items: _items, ...rest } = meal;
    const single: MenuMeal = { ...rest, servings: [{ memberId: 'a', servings: 1 }], perServing: curry.perServing, flexibleIngredients: curry.flexibleIngredients, ingredients: curry.ingredients };
    const alone = portionOf(single, 'a');
    expect(rebased(single, meal, alone, withAmount(alone, 'rice', 60), start, by('rice')).amounts).toEqual({ curry: 1, 'curry|rice': 60, salad: 105 });
    expect(rebased(single, meal, alone, withServings(alone, 2), start, by()).amounts).toEqual({ curry: 2, 'curry|rice': 160, salad: 105 });
    expect(rebased(meal, single, start, withQuantity(start, curry, 2), alone, by('curry'))).toEqual({ servings: 2, amounts: { rice: 160 } });
    expect(rebased(meal, single, start, withQuantity(start, curry, 0), alone, by('curry'))).toEqual(alone);
  });

  it('[RN-ALI-CARDAPIO-020] arrastar a barra durante o cálculo dá o mesmo que digitar, com item e com ingrediente flexível (DIV-2677)', () => {
    const steps = [1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3];
    const saved = withAmount(withQuantity(portionOf(meal, 'a'), salad, 35), 'curry|rice', 33.33);
    const given: Portion = { servings: 1, amounts: { curry: 1, 'curry|rice': 45, salad: 60 } };
    const from: Portion = { ...saved, servings: 1 };
    const dragged = steps.reduce((p, v) => withServings(p, v, meal.items), from);
    // Each step rounds: the two do not end in the same amounts on screen.
    expect(dragged).not.toEqual(withServings(from, 3, meal.items));
    expect(rebased(meal, meal, from, dragged, given, new Set()).amounts).toEqual({ curry: 3, 'curry|rice': 135, salad: 180 });
    // What was changed by hand on the way stays as it is on screen.
    const byHand = withQuantity(dragged, salad, 20);
    expect(rebased(meal, meal, from, byHand, given, new Set(['salad'])).amounts).toEqual({ curry: 3, 'curry|rice': 135, salad: 20 });
    // The ingredient follows its item from the answer, too.
    const item = [1.25, 1.5, 1.75, 2].reduce((p, v) => withQuantity(p, curry, v), from);
    expect(rebased(meal, meal, from, item, given, new Set(['curry'])).amounts).toEqual({ curry: 2, 'curry|rice': 90, salad: 60 });
  });

  it('[RN-ALI-CARDAPIO-026] quem entrou na família depois do cardápio só conta no total quando a quantidade dele é escolhida (DIV-2679)', () => {
    const double: MenuItem = { ...curry, quantity: 2, members: [{ memberId: 'a', quantity: 2 }], flexibleIngredients: [{ ...curry.flexibleIngredients![0]!, members: [{ memberId: 'a', amount: 100, adjusted: false, manual: false }], totalAmount: 100 }] };
    const plateOfTwo: MenuMeal = { ...meal, items: [double, salad] };
    const context = { members: [{ memberId: 'a', displayName: 'Ana' }, { memberId: 'b', displayName: 'Bia' }], memberId: 'a' } as unknown as MenuContext;
    const bars = (bia: Portion) => <AmountBars context={context} meal={plateOfTwo} portion={portionOf(plateOfTwo, 'a')} portionFor={(id) => (id === 'b' ? bia : portionOf(plateOfTwo, id))} busy={false} onChange={() => {}} onSwap={() => {}} onRemove={() => {}} />;
    const { rerender } = render(bars(portionOf(plateOfTwo, 'b')));
    expect(screen.getByText('Preparar 100 g no total: Você 100')).toBeTruthy();
    rerender(bars(withQuantity(portionOf(plateOfTwo, 'b'), double, 1)));
    expect(screen.getByText('Preparar 150 g no total: Você 100 · Bia 50')).toBeTruthy();
  });

  it('[RN-ALI-CARDAPIO-020] o que não foi salvo de uma refeição de uma receita só segue com ela quando ganha outro item', () => {
    const { items: _items, ...single } = { ...meal, servings: [{ memberId: 'a', servings: 1 }], perServing: curry.perServing, flexibleIngredients: curry.flexibleIngredients, ingredients: curry.ingredients };
    const changes = changesOf(single, 'a', portionOf(single, 'a'), { servings: 1.5, amounts: { rice: 120 } });
    const [dish, other] = [{ itemKind: 'recipe', itemId: 'curry', quantity: 1 }, { itemKind: 'food', itemId: 'salad', quantity: 60 }] as const;
    expect(changesOn(changes, single, [dish, other])).toEqual({ servings: [], itemAmounts: [{ memberId: 'a', itemId: 'curry', quantity: 1.5 }], ingredientAmounts: [{ memberId: 'a', itemId: 'curry', foodId: 'rice', amount: 120 }] });
    // What was of a dish that left goes with it.
    expect(changesOn(changes, single, [other])).toEqual(NO_CHANGES);
  });

  it('[RN-ALI-CARDAPIO-026] mudar a porção do prato depois de um item vale no lugar do que já foi dito dele', () => {
    const sent = { ...NO_CHANGES, itemAmounts: [{ memberId: 'a', itemId: 'salad', quantity: 30 }, { memberId: 'b', itemId: 'salad', quantity: 20 }] };
    expect(withChanges(sent, 'a', { ...NO_CHANGES, servings: [{ memberId: 'a', servings: 2 }] })).toEqual({ servings: [{ memberId: 'a', servings: 2 }], itemAmounts: [{ memberId: 'b', itemId: 'salad', quantity: 20 }], ingredientAmounts: [] });
    expect(withChanges(sent, 'a', { ...NO_CHANGES, itemAmounts: [{ memberId: 'a', itemId: 'salad', quantity: 45 }] }).itemAmounts).toEqual([{ memberId: 'b', itemId: 'salad', quantity: 20 }, { memberId: 'a', itemId: 'salad', quantity: 45 }]);
  });

  it('[RN-ALI-CARDAPIO-009] só trocar um item por outro deixa o resto do prato como está', () => {
    const [dish, other] = [{ itemKind: 'recipe', itemId: 'curry', quantity: 1 }, { itemKind: 'food', itemId: 'salad', measureId: 'gram', quantity: 60 }] as const;
    expect(reworks(meal, [dish, other])).toBe(false);
    expect(reworks(meal, [dish, { ...other, itemId: 'egg' }])).toBe(false);
    expect(reworks(meal, [dish])).toBe(true);
    expect(reworks(meal, [dish, { ...other, quantity: 80 }])).toBe(true);
    expect(reworks(meal, [dish, other, { ...other, itemId: 'egg' }])).toBe(true);
  });
});
