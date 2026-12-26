// @vitest-environment jsdom
// The address asks for a member (`?member=`). While the member list could not be read, the screen waits and reads it
// again: it never shows, or changes, the data of the person who is looking in its place (DIV-2123).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { createHttpFoodsGateway } from '../src/adapters/outbound/http-foods-gateway.ts';
import { renderFoods } from './harness.tsx';

/** The context read `failures` times without the member list, then with it. */
const late = (failures: number) => {
  const state = createFakeFoodsState();
  const { members: _, ...without } = state.context!;
  let reads = 0;
  return { state, gateway: { getContext: async () => (++reads <= failures ? without : state.context) } };
};
const LIA = 'Meta da Lia.';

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

  it('sem pessoa no endereço, a tela abre mesmo sem a lista', async () => {
    await renderFoods('/diary/targets', late(Infinity));
    expect(await screen.findByRole('region', { name: 'Meta diária' })).toBeTruthy();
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
    await gateway.getContext();
    list = failing;
    const context = await gateway.getContext();
    expect(context?.members?.map((m) => m.displayName)).toEqual(['Guilherme', 'Lia']);
    expect(context?.memberNames.m2).toBe('Lia');
  });
});
