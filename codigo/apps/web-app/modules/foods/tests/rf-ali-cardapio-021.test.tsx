// @vitest-environment jsdom
// The search of the diary opened for a meal of the menu (RN-ALI-CARDAPIO-027). The planning itself is tested in the menu module.
import { pickedFoods, routes } from '@mfp/web-navigation';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PLANNED_LUNCH, PLANNED_PLATE } from '../src/adapters/outbound/fake-diary-data.ts';
import { plannedLines } from '../src/domain/diary.ts';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const RETURN = '/menu/plan?week=2026-12-14';
const address = (more: { readonly meal?: string; readonly room?: number; readonly swap?: boolean } = {}) => routes.foods.forMenu({ date: '2026-12-14', meal: 'lunch', returnTo: RETURN, room: 10, ...more });
const choose = async (name: string) => fireEvent.click(await screen.findByRole('button', { name: `Escolher ${name}` }));
const picked = async () => {
  const menu = await screen.findByTestId('menu');
  const back = pickedFoods(JSON.parse(menu.dataset['state']!));
  return { to: menu.dataset['address'], foods: back && back.foods, ...(back ? { for: `${back.date} ${back.meal}` } : {}) };
};

describe('RF-ALI-CARDAPIO-021 Montar uma refeição com vários alimentos: a busca', () => {
  it('[RF-ALI-CARDAPIO-021] C01 Compor o almoço com alimentos da busca: a busca do Diário, com o dia e a refeição do cardápio', async () => {
    const h = await renderFoods(address());
    expect(await screen.findByRole('heading', { name: 'Adicionar ao almoço', level: 1 })).toBeTruthy();
    expect(await screen.findByText('Cardápio · Segunda, 14')).toBeTruthy();
    // What belongs to the diary only is not here.
    expect(screen.queryByLabelText('Refeição')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Calorias rápidas' })).toBeNull();
    expect(h.calls.getFoodDiary).not.toHaveBeenCalled();
    await choose('Pão italiano');
    await choose('Banana');
    fireEvent.click(screen.getByRole('tab', { name: 'Escolhidos (2)' }));
    expect(await screen.findByText(/^Escolhidos: 2 itens · \d+ kcal\. O app calcula a quantidade de cada pessoa a partir destas\.$/)).toBeTruthy();
    await click('Adicionar 2 itens');
    const back = await picked();
    const { foods } = back;
    expect(back).toMatchObject({ to: RETURN, for: '2026-12-14 lunch' });
    expect(foods!.map((f) => [f.itemKind, f.itemId])).toEqual([['food', 'alimento-pao-italiano'], ['food', 'alimento-banana']]);
    expect(foods!.every((f) => f.quantity > 0)).toBe(true);
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-CARDAPIO-021] C02 Porção de partida: a quantidade de "Quanto?" vai com os que já foram escolhidos', async () => {
    await renderFoods(address());
    await choose('Pão italiano');
    fireEvent.click(await screen.findByText('Banana'));
    expect(await screen.findByText('Almoço · Segunda, 14')).toBeTruthy();
    expect(screen.getByText('Esta é a porção de partida. O app calcula quanto cabe na meta de cada pessoa.')).toBeTruthy();
    type('Quanto?', '2');
    await click('Adicionar ao almoço');
    const { foods } = await picked();
    expect(foods!.map((f) => f.itemId)).toEqual(['alimento-pao-italiano', 'alimento-banana']);
    expect(foods![1]!.quantity).toBe(2);
  });

  it('[RF-ALI-CARDAPIO-021] C07 Aviso de restrição para quem come: um aviso só, com o motivo e de quem é; "Usar mesmo assim" adiciona todos', async () => {
    await renderFoods(address({ meal: 'afternoon_snack' }));
    fireEvent.click(await screen.findByRole('tab', { name: 'Favoritos' }));
    await choose('Iogurte natural integral');
    await choose('Granola');
    type('Buscar alimento ou receita', 'curry');
    await choose('Frango ao curry com arroz');
    await click('Adicionar 3 itens');
    const warning = await screen.findByRole('alertdialog', { name: 'Atenção a 2 itens' });
    expect(within(warning).getAllByRole('listitem').map((i) => i.textContent)).toEqual([
      'Iogurte natural integralContém leite: atenção à intolerância à lactose de Guilherme',
      'Frango ao curry com arrozContém leite: atenção à intolerância à lactose de Guilherme',
    ]);
    expect(warning.textContent).toContain('O aviso não impede: usar os 3 itens no lanche da tarde mesmo assim?');
    fireEvent.click(within(warning).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByTestId('menu')).toBeNull();
    await click('Adicionar 3 itens');
    fireEvent.click(await screen.findByRole('button', { name: 'Usar mesmo assim' }));
    expect((await picked()).foods).toHaveLength(3);
  });

  it('[RF-ALI-CARDAPIO-021] C07 a restrição de outra pessoa da família também avisa, em "Quanto?" e ao adicionar', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    await renderFoods(address(), { gateway: { getFood: async (...a) => ({ ...(await fake.getFood(...a)), notForDiets: ['vegetarian'] }) } });
    fireEvent.click(await screen.findByText('Banana'));
    expect(await screen.findByText('Não combina com a dieta vegetariana de Marina')).toBeTruthy();
    await click('Adicionar ao almoço');
    const warning = await screen.findByRole('alertdialog');
    expect(warning.textContent).toContain('de Marina');
    expect(warning.textContent).toContain('O aviso não impede: usar no almoço mesmo assim?');
  });

  it('[RF-ALI-CARDAPIO-021] C07 restrição que não foi lida não é "sem restrição": pergunta e diz de quem', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    await renderFoods(address(), {
      gateway: {
        getDietaryRestrictions: async (familyId, memberId) => {
          if (memberId === 'marina') throw new Error('offline');
          return fake.getDietaryRestrictions(familyId, memberId);
        },
      },
    });
    await choose('Banana');
    await click('Adicionar 1 item');
    const warning = await screen.findByRole('alertdialog');
    expect(warning.textContent).toContain('Marina');
    fireEvent.click(within(warning).getByRole('button', { name: 'Usar mesmo assim' }));
    expect((await picked()).foods).toHaveLength(1);
  });

  it('[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível: avisa e pede confirmação (permitido)', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    await renderFoods(address({ meal: 'dinner', swap: true }), { gateway: { getRecipe: async (...a) => ({ ...(await fake.getRecipe(...a)), meals: ['breakfast', 'afternoon_snack'] }) } });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'omelete');
    await choose('Omelete de legumes');
    await click('Adicionar 1 item');
    const warning = await screen.findByRole('alertdialog');
    expect(warning.textContent).toMatch(/a categoria não combina com o jantar/);
    fireEvent.click(within(warning).getByRole('button', { name: 'Usar mesmo assim' }));
    expect((await picked()).foods).toMatchObject([{ itemKind: 'recipe', name: 'Omelete de legumes', quantity: 1 }]);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: avisa a restrição de quem come, em uma frase para cada, e pede confirmação antes de trocar', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    await renderFoods(address({ meal: 'dinner', swap: true }), { gateway: { getRecipe: async (...a) => ({ ...(await fake.getRecipe(...a)), notForDiets: ['vegetarian'] }) } });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'curry');
    await choose('Frango ao curry com arroz');
    await click('Adicionar 1 item');
    const warning = await screen.findByRole('alertdialog');
    expect(warning.textContent).toContain('atenção à intolerância à lactose de Guilherme');
    expect(warning.textContent).toContain('dieta vegetariana de Marina');
    expect(screen.queryByTestId('menu')).toBeNull();
    fireEvent.click(within(warning).getByRole('button', { name: 'Usar mesmo assim' }));
    expect((await picked()).foods).toHaveLength(1);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: a escolha espera as restrições, e sem os detalhes da receita nada é trocado', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    let release = () => {};
    const loaded = new Promise<void>((resolve) => (release = resolve));
    let down = true;
    await renderFoods(address({ meal: 'dinner', swap: true }), {
      gateway: {
        getDietaryRestrictions: (familyId, memberId) => loaded.then(() => fake.getDietaryRestrictions(familyId, memberId)),
        getRecipe: (...a) => (down ? Promise.reject(new Error('unavailable')) : fake.getRecipe(...a)),
      },
    });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'curry');
    await choose('Frango ao curry com arroz');
    await click('Adicionar 1 item');
    release();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByTestId('menu')).toBeNull();
    down = false;
    await click('Adicionar 1 item');
    expect((await screen.findByRole('alertdialog')).textContent).toContain('intolerância à lactose de Guilherme');
  });

  it('[RF-ALI-RESTRICAO-004] C06 Trocar a receita sem ler as restrições de alguém: pergunta também sem conflito com quem foi lido', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    await renderFoods(address({ meal: 'dinner', swap: true }), { gateway: { getDietaryRestrictions: async (familyId, memberId) => (memberId === 'lia' ? Promise.reject(new Error('unavailable')) : { ...(await fake.getDietaryRestrictions(familyId, memberId)), diet: null, restrictions: [], excludedAllergens: [] }) } });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'curry');
    await choose('Frango ao curry com arroz');
    await click('Adicionar 1 item');
    expect(await screen.findByRole('alertdialog', { name: 'Não foi possível ler as restrições de Lia.' })).toBeTruthy();
    expect(screen.queryByTestId('menu')).toBeNull();
  });

  it('[RF-ALI-RESTRICAO-004] C07 Trocar sem ler a lista de membros: pede confirmação, e "Usar mesmo assim" faz a troca', async () => {
    await renderFoods(address({ swap: true }), { state: createFakeFoodsState('unreadMembers') });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'grão');
    await choose('Salada de grão-de-bico');
    await click('Adicionar 1 item');
    expect(await screen.findByRole('alertdialog', { name: 'Não foi possível ler as restrições de todos.' })).toBeTruthy();
    expect(screen.queryByTestId('menu')).toBeNull();
    await click('Usar mesmo assim');
    expect((await picked()).foods!.map((f) => f.itemId)).toEqual(['receita-salada-de-grao-de-bico']);
  });

  it('[RF-ALI-CARDAPIO-021] C11 Limite de itens: não dá para escolher mais do que cabe na refeição', async () => {
    await renderFoods(address({ room: 1 }));
    await choose('Banana');
    expect(await screen.findByText('Uma refeição tem no máximo 10 itens.')).toBeTruthy();
    expect(((await screen.findByRole('button', { name: 'Escolher Pão italiano' })) as HTMLButtonElement).disabled).toBe(true);
    // Taking one out makes room again.
    await click('Tirar Banana dos escolhidos');
    await waitFor(() => expect((screen.getByRole('button', { name: 'Escolher Pão italiano' }) as HTMLButtonElement).disabled).toBe(false));
  });

  it('[RF-ALI-CARDAPIO-021] C06 Trocar escolhe um só: o segundo toma o lugar do primeiro', async () => {
    await renderFoods(address({ swap: true }));
    await choose('Banana');
    await choose('Pão italiano');
    await click('Adicionar 1 item');
    expect((await picked()).foods!.map((f) => f.itemId)).toEqual(['alimento-pao-italiano']);
  });

  it('[RF-ALI-CARDAPIO-021] C12 Alimento sem refeição marcada: aparece na busca e pode ser escolhido', async () => {
    const h = await renderFoods(address());
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'ovo');
    await choose('Ovo cozido');
    expect(h.calls.searchFoods.mock.calls.every((c) => !JSON.stringify(c).includes('meal'))).toBe(true);
    await click('Adicionar 1 item');
    expect((await picked()).foods).toHaveLength(1);
  });

  it('[RF-ALI-CARDAPIO-021] C01 "Código de barras" volta à mesma refeição, com os já escolhidos', async () => {
    await renderFoods(address());
    await choose('Banana');
    await click('Código de barras');
    fireEvent.click(await screen.findByRole('link', { name: 'Voltar' }));
    expect(await screen.findByRole('heading', { name: 'Adicionar ao almoço', level: 1 })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Escolhidos (1)' })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-021] C01 sair sem adicionar pergunta e volta ao cardápio sem nada', async () => {
    await renderFoods(address());
    await choose('Banana');
    await click('Voltar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Descartar 1 item escolhido?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }));
    expect(await picked()).toEqual({ to: RETURN, foods: null });
  });

  it('[RF-ALI-CARDAPIO-021] quem não edita o cardápio não abre a busca, e um endereço de fora do cardápio não serve de volta', async () => {
    await renderFoods(address(), { persona: 'dependent' });
    expect((await picked()).to).toBe(RETURN);
    cleanup();
    await renderFoods(routes.foods.forMenu({ date: '2026-12-14', meal: 'lunch', returnTo: 'https://example.com', room: 10 }));
    expect((await picked()).to).toBe('/menu');
  });

  const PLATE = ['Arroz integral cozido', 'Feijão preto cozido', 'Ovo cozido', 'Salada de folhas'];
  const openPlanned = async (options: Parameters<typeof renderFoods>[1] = {}) => {
    const h = await renderFoods('/diary?date=2026-12-12', { persona: 'plannedPlate', ...options });
    expect((await screen.findByText('Arroz integral cozido, feijão preto cozido e mais 2')).parentElement!.textContent).toContain('1,75 porção · 715 kcal');
    fireEvent.click((await screen.findAllByRole('button', { name: 'Comi o planejado' }))[0]!);
    return { h, sheet: within(await screen.findByRole('dialog', { name: 'Registrar almoço' })) };
  };
  const logged = (h: Awaited<ReturnType<typeof renderFoods>>) => h.state.diary.entries.filter((e) => e.memberId === 'guilherme' && e.date === '2026-12-12' && e.meal === 'lunch');

  it('[RF-ALI-CARDAPIO-021] C09 Registrar o planejado com vários itens: desmarca a salada e registra os outros, cada um com a quantidade dele', async () => {
    const { h, sheet } = await openPlanned();
    expect(sheet.getAllByRole('checkbox').map((c) => c.closest('label')!.textContent)).toEqual(PLATE.map((name) => expect.stringContaining(name)));
    expect(sheet.getAllByLabelText<HTMLInputElement>('Quantidade').map((f) => f.value)).toEqual(['265', '1,75', '1,75', '105']);
    fireEvent.click(sheet.getByRole('checkbox', { name: /^Salada de folhas/ }));
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar tudo' }));
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.logPlannedMeal.mock.calls[0]![1]).toEqual({ memberId: 'guilherme', date: '2026-12-12', meal: 'lunch', items: ['alimento-arroz-integral-cozido', 'alimento-feijao-preto-cozido', 'alimento-ovo-cozido'].map((itemId) => ({ itemId })) });
    await waitFor(() => expect(logged(h).map((e) => [e.name, e.quantity, e.fromMenu])).toEqual([['Arroz integral cozido', 265, true], ['Feijão preto cozido', 1.75, true], ['Ovo cozido', 1.75, true]]));
  });

  it('[RF-ALI-DIARIO-019] C06 ao alterar um item do cardápio com ingredientes, a barra ainda diz a quantidade planejada', async () => {
    const state = createFakeFoodsState();
    const entry = state.diary.entries.find((e) => e.entryId === 'registro-005')!;
    const { portion, ingredients, recipeId, recipeName, kcal } = structuredClone(PLANNED_LUNCH);
    const curry = { itemId: recipeId, name: recipeName, itemKind: 'recipe' as const, quantity: portion, kcal, ingredients: ingredients! };
    state.diary.planned['guilherme']!['2026-12-12'] = [{ ...structuredClone(PLANNED_PLATE), items: [...PLANNED_PLATE.items!, curry] }];
    Object.assign(entry, { fromMenu: true });
    await renderFoods('/diary/entry/registro-005', { state });
    await screen.findByRole('heading', { name: 'Ingredientes flexíveis' });
    expect((await screen.findAllByText(/^No cardápio para você/)).map((e) => e.textContent)).toEqual(['No cardápio para você: 80 g']);
  });

  it('[RF-ALI-CARDAPIO-021] uma linha do plano tem a medida de uma só, para quem conta os ingredientes dela', () => {
    expect(plannedLines(PLANNED_PLATE).map((l) => [l.portion, l.serving!.quantity, l.serving!.baseAmount])).toEqual([[265, 1, 1], [1.75, 1, 100], [1.75, 1, 50], [105, 1, 1]]);
  });

  it('[RF-ALI-CARDAPIO-021] C09 a quantidade mudada e o item trocado vão no mesmo registro', async () => {
    const { h, sheet } = await openPlanned();
    fireEvent.change(sheet.getAllByLabelText('Quantidade')[0]!, { target: { value: '200' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Trocar Ovo cozido' }));
    const search = within(await screen.findByRole('dialog', { name: 'Trocar Ovo cozido' }));
    fireEvent.change(search.getByLabelText('Buscar alimento ou receita'), { target: { value: 'banana' } });
    fireEvent.click(await search.findByRole('button', { name: /^Banana/ }));
    await click('Registrar tudo');
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.logPlannedMeal.mock.calls[0]![1].items).toEqual([
      { itemId: 'alimento-arroz-integral-cozido', quantity: 200 },
      { itemId: 'alimento-feijao-preto-cozido' },
      { itemId: 'alimento-ovo-cozido', replacement: { kind: 'food', foodId: 'alimento-banana', measureId: 'medida-media', quantity: expect.any(Number) } },
      { itemId: 'alimento-salada-de-folhas' },
    ]);
  });

  it('[RF-ALI-CARDAPIO-021] C09 quantidade que não dá para ler não registra nada', async () => {
    const { h, sheet } = await openPlanned();
    fireEvent.change(sheet.getAllByLabelText('Quantidade')[1]!, { target: { value: '0' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Registrar tudo' }));
    await waitFor(() => expect(sheet.getAllByLabelText('Quantidade')[1]!.getAttribute('aria-invalid')).toBe('true'));
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
  });
});
