// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import type { FoodsGateway } from '../src/domain/foods-gateway.ts';
import { click, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

type Read = 'getFood' | 'getRecipe' | 'getDietaryRestrictions';
const FREE = { diet: null, restrictions: [], excludedAllergens: [] };

/** A gateway whose reads wait for `arrive`, or fail when it says so. */
function slow(reads: readonly Read[], extra: Partial<FoodsGateway> = {}) {
  let settle: { arrive: () => void; fail: () => void } = { arrive: () => undefined, fail: () => undefined };
  const waiting = new Promise<void>((resolve, reject) => (settle = { arrive: resolve, fail: () => reject(new Error('unavailable')) }));
  waiting.catch(() => undefined);
  const fake = { ...createFakeFoodsGateway(createFakeFoodsState()), ...extra };
  const gateway = { ...extra, ...Object.fromEntries(reads.map((read) => [read, async (...args: never[]) => waiting.then(() => (fake[read] as (...a: never[]) => unknown)(...args))])) } as Partial<FoodsGateway>;
  return { gateway, arrive: () => settle.arrive(), fail: () => settle.fail() };
}

/** "Quanto?" of a food found in the search, with "Registrar" tapped. */
async function askToLog(name: string, gateway: Partial<FoodsGateway>, now?: () => Date) {
  const h = await renderFoods('/diary/add?meal=breakfast', { gateway, ...(now ? { now } : {}) });
  fireEvent.change(await screen.findByLabelText('Buscar alimento ou receita'), { target: { value: name } });
  await click(new RegExp(`^${name} `));
  await screen.findByRole('heading', { name, level: 1 });
  type('Quanto?', '2');
  await click('Registrar');
  return h;
}
const toSearch = async () => {
  await click('Voltar');
  await screen.findByRole('heading', { name: 'Adicionar alimento', level: 1 });
};
/** Another page: "Adicionar alimento" closes too. */
const toQuick = async () => {
  await click('Calorias rápidas');
  await screen.findByRole('heading', { name: 'Calorias rápidas', level: 1 });
};
const settled = (h: Awaited<ReturnType<typeof renderFoods>>) => waitFor(() => expect(h.client.isFetching()).toBe(0));

describe('RF-ALI-DIARIO-021 Registrar mesmo saindo da tela', () => {
  it.each([['antes de sair', true], ['depois de sair', false]] as const)('[RF-ALI-DIARIO-021] C01 o dia vira %s: registra no dia em que a pessoa tocou em "Registrar" (RN-ALI-CARDAPIO-028)', async (_when, before) => {
    let now = new Date(2026, 11, 12, 23, 50);
    const turn = () => {
      now = new Date(2026, 11, 13, 0, 1);
      fireEvent.focus(window);
    };
    const reads = slow(['getFood', 'getDietaryRestrictions'], { getDietaryRestrictions: async () => FREE });
    const h = await askToLog('Banana', reads.gateway, () => now);
    if (before) turn();
    await toSearch();
    await toQuick();
    if (!before) turn();
    reads.arrive();
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    expect(h.calls.logFood.mock.calls[0]![1].date).toBe('2026-12-12');
  });

  it.each([['de volta à busca', toSearch], ['em outra página', async () => { await toSearch(); await toQuick(); }]] as const)(
    '[RF-ALI-DIARIO-021] C01 Sair enquanto o app ainda lê: %s, registra uma vez, com a quantidade informada',
    async (_where, go) => {
      const reads = slow(['getFood', 'getDietaryRestrictions'], { getDietaryRestrictions: async () => FREE });
      const h = await askToLog('Banana', reads.gateway);
      await go();
      expect(h.calls.logFood).not.toHaveBeenCalled();
      reads.arrive();
      expect(await screen.findByText('Banana registrado no café da manhã.')).toBeTruthy();
      await settled(h);
      expect(h.calls.logFood).toHaveBeenCalledTimes(1);
      const input = h.calls.logFood.mock.calls[0]![1];
      expect(input.meal).toBe('breakfast');
      expect(input.items).toEqual([expect.objectContaining({ foodId: 'alimento-banana', quantity: 2 })]);
    },
  );

  it('[RF-ALI-DIARIO-021] C02 Sair, e o item tem restrição: não registra, não pergunta e avisa', async () => {
    const reads = slow(['getFood']);
    const h = await askToLog('Iogurte natural integral', reads.gateway);
    await toSearch();
    reads.arrive();
    expect(await screen.findByText('Iogurte natural integral não foi registrado: confira a restrição antes.')).toBeTruthy();
    await settled(h);
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-021] C03 Sair, e não dá para gravar: a leitura falha', async () => {
    const reads = slow(['getFood', 'getDietaryRestrictions']);
    const h = await askToLog('Banana', reads.gateway);
    await toSearch();
    reads.fail();
    expect(await screen.findByText('Não foi possível registrar Banana. Tente de novo.')).toBeTruthy();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-021] C03 Sair, e não dá para gravar: a gravação falha', async () => {
    let refuse = () => undefined as void;
    const sending = new Promise<never>((_resolve, reject) => (refuse = () => reject(new Error('unavailable'))));
    const h = await askToLog('Banana', { getDietaryRestrictions: async () => FREE, logFood: () => sending });
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    await toSearch();
    await toQuick();
    refuse();
    expect(await screen.findByText('Não foi possível registrar Banana. Tente de novo.')).toBeTruthy();
  });

  const chooseThree = async (gateway: Partial<FoodsGateway>) => {
    const h = await renderFoods('/diary/add?meal=breakfast', { gateway });
    for (const name of ['Pão italiano', 'Banana', 'Iogurte natural integral']) await click(`Escolher ${name}`);
    await click('Registrar 3 itens');
    return h;
  };

  it('[RF-ALI-DIARIO-021] C04 Sair com vários itens escolhidos: registra todos, uma vez', async () => {
    const reads = slow(['getDietaryRestrictions'], { getDietaryRestrictions: async () => FREE });
    const h = await chooseThree(reads.gateway);
    await toQuick();
    reads.arrive();
    expect(await screen.findByText('3 itens registrados no café da manhã.')).toBeTruthy();
    await settled(h);
    expect(h.calls.logFood).toHaveBeenCalledTimes(1);
    expect(h.calls.logFood.mock.calls[0]![1].items).toHaveLength(3);
  });

  it('[RF-ALI-DIARIO-021] C02 Sair com vários itens, um com restrição: não registra nenhum e avisa', async () => {
    const reads = slow(['getFood']);
    const h = await chooseThree(reads.gateway);
    await toQuick();
    reads.arrive();
    expect(await screen.findByText('Os 3 itens não foram registrados: confira as restrições antes.')).toBeTruthy();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-021] C04 "Descartar" e "Escolher" voltam atrás: nada é registrado', async () => {
    const all = slow(['getDietaryRestrictions'], { getDietaryRestrictions: async () => FREE });
    const h = await chooseThree(all.gateway);
    await click('Voltar');
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Descartar' }));
    await screen.findByRole('heading', { name: 'Diário', level: 1 });
    all.arrive();
    await settled(h);
    expect(h.calls.logFood).not.toHaveBeenCalled();
    cleanup();
    const one = slow(['getFood'], { getDietaryRestrictions: async () => FREE });
    const again = await askToLog('Banana', one.gateway);
    await click('Escolher');
    await screen.findByRole('tab', { name: 'Escolhidos (1)' });
    one.arrive();
    await settled(again);
    expect(again.calls.logFood).not.toHaveBeenCalled();
  });

  // "Adicionar alimento" stays open behind "Quanto?", with what was chosen.
  const loggedIds = (h: Awaited<ReturnType<typeof renderFoods>>) => h.calls.logFood.mock.calls.map((c) => (c[1].items as readonly { foodId?: string }[]).map((i) => i.foodId));
  const noReads = () => slow(['getDietaryRestrictions'], { getDietaryRestrictions: async () => FREE });
  /** Items chosen, and "Registrar" tapped in "Quanto?" of Banana. */
  const chooseAndLogBanana = async (gateway: Partial<FoodsGateway>, chosen: readonly string[]) => {
    const h = await renderFoods('/diary/add?meal=breakfast', { gateway });
    for (const name of chosen) await click(`Escolher ${name}`);
    await openBanana();
    await click('Registrar');
    return h;
  };
  const openBanana = async () => {
    await click(/^Banana /);
    await screen.findByRole('heading', { name: 'Banana', level: 1 });
  };

  it('[RF-ALI-DIARIO-021] C04 de volta à busca, o item a caminho sai do lote: cada um entra uma vez', async () => {
    const reads = noReads();
    const h = await chooseAndLogBanana(reads.gateway, ['Banana', 'Iogurte natural integral']);
    await toSearch();
    await click('Registrar 1 item');
    reads.arrive();
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(2));
    await settled(h);
    expect(loggedIds(h).flat().filter((id) => id === 'alimento-banana')).toHaveLength(1);
    expect(loggedIds(h).every((ids) => ids.length === 1)).toBe(true);
  });

  it('[RF-ALI-DIARIO-021] C04 o item que termina sozinho não derruba o lote que ainda lê', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    const arrive: Record<string, () => void> = {};
    const gates = Object.fromEntries(['banana', 'other'].map((k) => [k, new Promise<void>((resolve) => (arrive[k] = resolve))]));
    const getFood: FoodsGateway['getFood'] = async (...args) => {
      await gates[args[1] === 'alimento-banana' ? 'banana' : 'other'];
      return fake.getFood(...args);
    };
    const h = await chooseAndLogBanana({ getFood }, ['Banana', 'Pão italiano']);
    await toSearch();
    await click('Registrar 1 item');
    arrive['banana']!();
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    await screen.findByText('Banana registrado no café da manhã.');
    arrive['other']!();
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(2));
    expect(loggedIds(h)[0]).toEqual(['alimento-banana']);
    expect(loggedIds(h)[1]).toHaveLength(1);
  });

  it('[RF-ALI-DIARIO-021] C04 Abrir um item enquanto "Registrar 2 itens" lê: os dois entram, uma vez só', async () => {
    const reads = noReads();
    const h = await renderFoods('/diary/add?meal=breakfast', { gateway: reads.gateway });
    for (const name of ['Banana', 'Iogurte natural integral']) await click(`Escolher ${name}`);
    await click('Registrar 2 itens');
    await openBanana();
    reads.arrive();
    expect(await screen.findByText('2 itens registrados no café da manhã.')).toBeTruthy();
    await settled(h);
    expect(h.calls.logFood).toHaveBeenCalledTimes(1);
    expect(loggedIds(h)[0]).toHaveLength(2);
    // The item opened stays open.
    expect(screen.getByRole('heading', { name: 'Banana', level: 1 })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-021] C01 "Descartar" fala só do que não está a caminho', async () => {
    const reads = noReads();
    const h = await chooseAndLogBanana(reads.gateway, ['Banana', 'Iogurte natural integral']);
    await toSearch();
    await click('Voltar');
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.textContent).toContain('Iogurte natural integral');
    expect(dialog.textContent).not.toContain('Banana');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }));
    await screen.findByRole('heading', { name: 'Diário', level: 1 });
    reads.arrive();
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    await settled(h);
    expect(loggedIds(h)).toEqual([['alimento-banana']]);
  });

  it('[RF-ALI-DIARIO-021] C02 O item escolhido que não entrou volta aos escolhidos', async () => {
    const reads = slow(['getFood']);
    const h = await renderFoods('/diary/add?meal=breakfast', { gateway: reads.gateway });
    await click('Escolher Iogurte natural integral');
    await click(/^Iogurte natural integral /);
    await screen.findByRole('heading', { name: 'Iogurte natural integral', level: 1 });
    await click('Registrar');
    await toSearch();
    expect(screen.queryByRole('button', { name: 'Registrar 1 item' })).toBeNull();
    reads.arrive();
    await screen.findByText('Iogurte natural integral não foi registrado: confira a restrição antes.');
    expect(await screen.findByRole('button', { name: 'Registrar 1 item' })).toBeTruthy();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-021] C03 De volta à busca, e a gravação falha: o aviso diz o alimento, sem o erro geral', async () => {
    let refuse = () => undefined as void;
    const sending = new Promise<never>((_resolve, reject) => (refuse = () => reject(new Error('unavailable'))));
    const h = await askToLog('Banana', { getDietaryRestrictions: async () => FREE, logFood: () => sending });
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    await toSearch();
    refuse();
    expect(await screen.findByText('Não foi possível registrar Banana. Tente de novo.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  /** The first answer stays on its way while Banana is chosen and logged again; each of the two is settled by the test. */
  const logTwice = async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    const answers: { accept: () => void; refuse: () => void }[] = [];
    const logFood: FoodsGateway['logFood'] = (...args) =>
      new Promise((resolve, reject) => answers.push({ accept: () => void fake.logFood(...args).then(resolve, reject), refuse: () => reject(new Error('unavailable')) }));
    const h = await renderFoods('/diary/add?meal=breakfast', { gateway: { getDietaryRestrictions: async () => FREE, logFood } });
    for (const n of [1, 2]) {
      await openBanana();
      await click('Escolher');
      await openBanana();
      await click('Registrar');
      await waitFor(() => expect(answers).toHaveLength(n));
      await toSearch();
      expect(screen.queryByRole('button', { name: 'Registrar 1 item' })).toBeNull();
    }
    return { h, first: answers[0]!, second: answers[1]! };
  };
  const notLoggedBanana = () => screen.findByText('Não foi possível registrar Banana. Tente de novo.');

  it('[RF-ALI-DIARIO-021] C03 O item registrado de novo enquanto o primeiro registro não respondia não volta aos escolhidos quando este falha', async () => {
    const { h, first, second } = await logTwice();
    second.accept();
    await screen.findByText('Banana registrado no café da manhã.');
    first.refuse();
    await notLoggedBanana();
    await settled(h);
    expect(screen.queryByRole('button', { name: 'Registrar 1 item' })).toBeNull();
  });

  it.each([['o segundo entra', true], ['o segundo também falha', false]] as const)('[RF-ALI-DIARIO-021] C03 O primeiro registro falha com o segundo a caminho, e %s: o item só volta se nenhum entrou', async (_name, enters) => {
    const { h, first, second } = await logTwice();
    first.refuse();
    await notLoggedBanana();
    expect(screen.queryByRole('button', { name: 'Registrar 1 item' })).toBeNull();
    if (enters) {
      second.accept();
      await screen.findByText('Banana registrado no café da manhã.');
      await settled(h);
      expect(screen.queryByRole('button', { name: 'Registrar 1 item' })).toBeNull();
    } else {
      second.refuse();
      expect(await screen.findByRole('button', { name: 'Registrar 1 item' })).toBeTruthy();
    }
  });

  /** "Registrar tudo" of the planned dinner tapped, and the sheet closed. */
  const logPlanned = async (gateway: Partial<FoodsGateway>, close = true) => {
    const h = await renderFoods('/diary', { gateway });
    fireEvent.click(await screen.findByRole('button', { name: 'Comi o planejado' }));
    const sheet = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    if (close) {
      fireEvent.click(within(sheet).getByRole('button', { name: 'Fechar' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    }
    return h;
  };
  const atePlanned = () => screen.queryByRole<HTMLButtonElement>('button', { name: 'Comi o planejado' });

  it('[RF-ALI-DIARIO-021] C05 Sair de "Comi o planejado": registra uma vez, e a refeição não é oferecida de novo enquanto isso', async () => {
    const reads = slow(['getDietaryRestrictions'], { getDietaryRestrictions: async () => FREE });
    const h = await logPlanned(reads.gateway);
    expect(atePlanned()!.disabled).toBe(true);
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    reads.arrive();
    expect(await screen.findByText('Jantar registrado: Omelete de legumes, 1,25 porção.')).toBeTruthy();
    await settled(h);
    expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1);
    expect(atePlanned()).toBeNull();
  });

  it('[RF-ALI-DIARIO-021] C05 Sair de "Comi o planejado", com restrição: não registra, não pergunta e avisa', async () => {
    const fake = createFakeFoodsGateway(createFakeFoodsState());
    const reads = slow(['getDietaryRestrictions'], {
      getDietaryRestrictions: async () => ({ ...FREE, excludedAllergens: ['milk'] }) as never,
      getRecipe: async (...args) => ({ ...(await fake.getRecipe(...args)), allergens: ['milk'] }) as never,
    });
    const h = await logPlanned(reads.gateway);
    reads.arrive();
    expect(await screen.findByText('Omelete de legumes não foi registrado: confira a restrição antes.')).toBeTruthy();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    await waitFor(() => expect(atePlanned()!.disabled).toBe(false));
  });

  it('[RF-ALI-DIARIO-021] C05 Sair de "Comi o planejado", e não dá para gravar: a leitura falha', async () => {
    const reads = slow(['getDietaryRestrictions']);
    const h = await logPlanned(reads.gateway);
    reads.fail();
    expect(await screen.findByText('Não foi possível registrar Omelete de legumes. Tente de novo.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-021] C05 Sair de "Comi o planejado", e não dá para gravar: a gravação falha', async () => {
    const h = await logPlanned({ getDietaryRestrictions: async () => FREE, logPlannedMeal: async () => Promise.reject(new Error('unavailable')) });
    expect(await screen.findByText('Não foi possível registrar Omelete de legumes. Tente de novo.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-DIARIO-021] C05 Mudar de tela com a gravação a caminho, e ela falha: avisa na outra tela', async () => {
    let refuse = () => undefined as void;
    const sending = new Promise<never>((_resolve, reject) => (refuse = () => reject(new Error('unavailable'))));
    const h = await logPlanned({ getDietaryRestrictions: async () => FREE, logPlannedMeal: () => sending }, false);
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1));
    fireEvent.click(document.querySelector('a[href*="/diary/meal/"]')!);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    refuse();
    expect(await screen.findByText('Não foi possível registrar Omelete de legumes. Tente de novo.')).toBeTruthy();
  });
});
