// @vitest-environment jsdom
// The address asks for a member (`?member=`). While the member list could not be read, the screen waits and reads it
// again: it never shows, or changes, the data of the person who is looking in its place (DIV-2123).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { onlineManager } from '@tanstack/react-query';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { createHttpFoodsGateway } from '../src/adapters/outbound/http-foods-gateway.ts';
import { meal, renderFoods } from './harness.tsx';

/** The context read `failures` times without the member list, then with it. */
const late = (failures: number) => {
  const state = createFakeFoodsState();
  const { members: _, ...without } = state.context!;
  let reads = 0;
  return { state, gateway: { getContext: async () => (++reads <= failures ? without : state.context) } };
};
const LIA = 'Meta da Lia.';

// A screen left open keeps reading the list every 3 seconds, even after the test environment is gone.
afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
});

describe('DIV-2123 Pessoa pedida no endereço sem a lista de membros', () => {
  it('a meta espera a lista e mostra a da pessoa pedida, nunca a de quem está usando', async () => {
    const h = await renderFoods('/diary/targets?member=lia', late(1));
    expect(await screen.findByText(LIA, { exact: false }, { timeout: 6000 })).toBeTruthy();
    expect(h.calls.getMemberMacroTargets.mock.calls.map((c) => c[1])).not.toContain('guilherme');
  }, 10_000);

  it('"Alterar a meta" não abre o formulário de quem está usando no lugar', async () => {
    const h = await renderFoods('/diary/targets/edit?member=lia', late(Infinity));
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull();
    expect(h.calls.getMemberMacroTargets).not.toHaveBeenCalled();
  });

  it('enquanto espera, mudar o dia e voltar mantêm a pessoa pedida', async () => {
    const diary = await renderFoods('/diary?member=lia', late(Infinity));
    fireEvent.click(await screen.findByRole('button', { name: 'Dia anterior' }));
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(diary.calls.getFoodDiary).not.toHaveBeenCalled();
    cleanup();
    await renderFoods('/diary/targets?member=lia', late(Infinity));
    expect((await screen.findByRole('link', { name: 'Voltar' })).getAttribute('href')).toBe('/diary?member=lia');
  });

  it('a pessoa que acabou de entrar na família não está na última lista: a tela espera a nova, sem mostrar quem está usando', async () => {
    const state = createFakeFoodsState();
    const all = state.context!;
    let reads = 0;
    const getContext = async () => (++reads <= 1 ? { ...all, members: all.members!.filter((m) => m.memberId !== 'lia'), membersStale: true as const } : all);
    const h = await renderFoods('/diary/targets?member=lia', { state, gateway: { getContext } });
    expect(await screen.findByText(LIA, { exact: false }, { timeout: 6000 })).toBeTruthy();
    expect(h.calls.getMemberMacroTargets.mock.calls.map((c) => c[1])).not.toContain('guilherme');
  }, 10_000);

  it.each([
    ['enquanto a nova leitura está em andamento', () => new Promise<never>(() => {})],
    ['quando a nova leitura falha por inteiro', async () => Promise.reject(new Error('429'))],
  ])('uma lista guardada sem a pessoa não vale %s', async (_, second) => {
    const state = createFakeFoodsState();
    const old = { ...state.context!, members: state.context!.members!.filter((m) => m.memberId !== 'lia') };
    let reads = 0;
    const getContext = async () => (++reads <= 1 ? old : reads === 2 ? second() : state.context);
    const h = await renderFoods('/diary/targets?member=lia', { state, gateway: { getContext } });
    expect(await screen.findByRole('region', { name: 'Meta diária' })).toBeTruthy();
    // As the family module does after a change in the family.
    await act(async () => {
      void h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true });
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    expect(screen.queryByRole('region', { name: 'Meta diária' })).toBeNull();
  });

  it('depois de uma nova leitura que falhou por inteiro, a tela abre a pessoa pedida assim que a lista chega', async () => {
    const state = createFakeFoodsState();
    const old = { ...state.context!, members: state.context!.members!.filter((m) => m.memberId !== 'lia') };
    let reads = 0;
    const h = await renderFoods('/diary/targets?member=lia', { state, gateway: { getContext: async () => (++reads === 1 ? old : reads === 2 ? Promise.reject(new Error('429')) : state.context) } });
    await screen.findByRole('region', { name: 'Meta diária' });
    void h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true });
    expect(await screen.findByText(LIA, { exact: false }, { timeout: 6000 })).toBeTruthy();
  }, 10_000);

  it('sem conexão, a nova leitura parada não faz valer a lista guardada sem a pessoa', async () => {
    const state = createFakeFoodsState();
    const old = { ...state.context!, members: state.context!.members!.filter((m) => m.memberId !== 'lia') };
    let reads = 0;
    const h = await renderFoods('/diary/targets?member=lia', { state, gateway: { getContext: async () => (++reads === 1 ? old : state.context) } });
    await screen.findByRole('region', { name: 'Meta diária' });
    await act(async () => {
      onlineManager.setOnline(false);
      void h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true });
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    expect(screen.queryByRole('region', { name: 'Meta diária' })).toBeNull();
    act(() => onlineManager.setOnline(true));
    expect(await screen.findByText(LIA, { exact: false }, { timeout: 3000 })).toBeTruthy();
  });

  it('quem não é da família, com a lista em dia, continua abrindo a própria tela', async () => {
    await renderFoods('/diary/targets?member=outra-pessoa', { state: createFakeFoodsState() });
    expect(await screen.findByRole('region', { name: 'Meta diária' })).toBeTruthy();
  });

  it('sem pessoa no endereço, a tela abre mesmo sem a lista', async () => {
    await renderFoods('/diary/targets', late(Infinity));
    expect(await screen.findByRole('region', { name: 'Meta diária' })).toBeTruthy();
  });
});

describe('DIV-2148 Quem sai da família com a tela aberta', () => {
  /** Opens `path` for `who`, lets `prepare` touch the screen, then takes them out of the family and reads it again. */
  const leaves = async (path: string, prepare: () => Promise<void>, state = createFakeFoodsState(), who = 'lia') => {
    state.diary.targets['lia'] = state.diary.targets['guilherme']!;
    let gone = false;
    const h = await renderFoods(path, { state, gateway: { getContext: async () => (gone ? { ...state.context!, members: state.context!.members!.filter((m) => m.memberId !== who) } : state.context) } });
    await prepare();
    gone = true;
    await act(() => h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true }));
    return h;
  };
  const ownChosen = async () => expect(await screen.findByRole('radio', { name: /Você/, checked: true })).toBeTruthy();

  it('o formulário da meta fecha: os valores digitados não viram a meta de quem está usando', async () => {
    const h = await leaves('/diary/targets/edit?member=lia', async () => {
      fireEvent.click(await screen.findByRole('radio', { name: 'Gramas' }));
      fireEvent.change(screen.getByLabelText('Proteína'), { target: { value: '33' } });
    });
    await ownChosen();
    expect(await screen.findByRole('region', { name: 'Meta diária' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull();
    expect(h.calls.setMemberMacroTargets).not.toHaveBeenCalled();
  });

  it('a meta sugerida fecha: a calculada para outro adulto não vira a de quem está usando', async () => {
    const state = createFakeFoodsState();
    state.diary.health['marina'] = {
      profile: { sex: 'female', birthDate: '1991-03-20', heightCm: 165, activityLevel: 'moderate', restingKcal: null },
      weights: [{ date: '2026-12-05', createdAt: '2026-12-05T08:00:00-03:00', kg: 72 }],
      goalTargetKg: null,
    };
    const h = await leaves('/diary/targets/suggest?member=marina', async () => {
      fireEvent.change(await screen.findByLabelText(/^Peso alvo/), { target: { value: '68' } });
      expect(await screen.findByRole('button', { name: 'Usar esta meta' })).toBeTruthy();
    }, state, 'marina');
    await ownChosen();
    await screen.findByRole('region', { name: 'Meta diária' });
    expect(screen.queryByRole('button', { name: 'Usar esta meta' })).toBeNull();
    expect(h.calls.setMemberMacroTargets).not.toHaveBeenCalled();
    expect(h.calls.writeSuggestionHealth).not.toHaveBeenCalled();
  });

  it('editar um registro fecha e volta para o Diário', async () => {
    const state = createFakeFoodsState();
    const entry = state.diary.entries.find((e) => e.memberId === 'lia')!;
    const h = await leaves(`/diary/entry/${entry.entryId}?member=lia`, async () => {
      expect(await screen.findByRole('button', { name: 'Salvar' })).toBeTruthy();
    }, state);
    await ownChosen();
    await meal('Lanche da tarde');
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull();
    expect(h.calls.updateDiaryEntry).not.toHaveBeenCalled();
  });

  it('o diálogo de remover a meta fecha', async () => {
    const h = await leaves('/diary/targets?member=lia', async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'Remover a meta' }));
      expect(await screen.findByRole('alertdialog')).toBeTruthy();
    });
    await ownChosen();
    await screen.findByRole('region', { name: 'Meta diária' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(h.calls.deleteMemberMacroTargets).not.toHaveBeenCalled();
  });

  it('a folha de copiar uma refeição fecha', async () => {
    const h = await leaves('/diary?member=lia', async () => {
      fireEvent.click((await screen.findAllByRole('button', { name: 'Copiar de outro dia' }))[0]!);
      expect(await screen.findByRole('dialog')).toBeTruthy();
    });
    await ownChosen();
    await meal('Lanche da tarde');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(h.calls.copyDiaryMeal).not.toHaveBeenCalled();
  });

  it.each([
    '/diary/add',
    '/diary/quick',
    '/diary/nutrients',
    '/diary/meal/breakfast',
    '/diary/targets/daily',
    '/diary/targets/history',
    '/diary/restrictions/diet',
    '/diary/restrictions/allergies',
  ])('%s volta para a tela que diz de quem são os dados', async (path) => {
    let title = '';
    await leaves(`${path}?member=lia`, async () => {
      title = (await screen.findByRole('heading', { level: 1 })).textContent!;
    });
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).not.toBe(title));
    await waitFor(() => expect(screen.getAllByText('Você').length).toBeGreaterThan(0));
  });
});

describe('DIV-2123 Leitura do contexto da família', () => {
  const http = (list: () => object): HttpClient => ({
    request: async <T,>({ path }: HttpRequest) => {
      const data = path.endsWith('GetMyContext') ? { family: { familyId: 'f1', memberId: 'm1', kind: 'adult', role: 'admin' } } : list();
      return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
    },
  });
  const page = { items: [{ memberId: 'm1', displayName: 'Guilherme', kind: 'adult', status: 'active' }, { memberId: 'm2', displayName: 'Lia', kind: 'dependent', status: 'active' }] };
  const failing = () => {
    throw new Error('429');
  };

  it('a lista que falhou não vira lista vazia', async () => {
    const context = await createHttpFoodsGateway(http(failing)).getContext();
    expect(context?.familyId).toBe('f1');
    expect(context?.members).toBeUndefined();
  });

  it('depois de lida uma vez, a última lista vale enquanto a leitura falha', async () => {
    let list: () => object = () => page;
    const gateway = createHttpFoodsGateway(http(() => list()));
    expect((await gateway.getContext())?.membersStale).toBeUndefined();
    list = failing;
    const context = await gateway.getContext();
    expect(context?.membersStale).toBe(true);
    expect(context?.members?.map((m) => m.displayName)).toEqual(['Guilherme', 'Lia']);
    expect(context?.memberNames.m2).toBe('Lia');
  });
});
