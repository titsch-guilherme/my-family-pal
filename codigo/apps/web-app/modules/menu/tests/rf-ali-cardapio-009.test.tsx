// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NEXT_WEEK, renderMenu } from './harness.tsx';
import { warningViews } from '../src/adapters/inbound/ui/format.ts';
import { createFakeMenuGateway } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { stateWithDraft } from './menu-steps.ts';

describe('RF-ALI-CARDAPIO-009 Avisos quando não é possível atender as metas', () => {
  it('[RF-ALI-CARDAPIO-009] C01 Cobertura baixa: "Meta de proteína de Marina não atendida" e sugere receitas ou a meta', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft() });
    expect(await screen.findByText('Meta de proteína de Marina não atendida')).toBeTruthy();
    expect(screen.getByText(/A meta de proteína de Marina ficou em 82% em Terça, 15\. Mais 2 dias com meta fora da faixa\. Cadastre mais receitas ou ajuste a meta\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Ver meta da Marina' }));
    await waitFor(() => expect(h.location()).toBe('/diary/targets?member=marina'));
  });

  it('[RF-ALI-CARDAPIO-009] C02 Ninguém tem meta: avisa que não há cobertura e leva a "Metas diárias de macros"', async () => {
    const state = await stateWithDraft();
    state.menus = { ...state.menus, [NEXT_WEEK]: { ...state.menus[NEXT_WEEK]!, coverage: [], warnings: ['no-targets'] } };
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    expect(await screen.findByText('Ninguém da família tem meta')).toBeTruthy();
    expect(screen.getByText('O cardápio usa 1 porção para cada um e não há cobertura a calcular.')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Metas diárias de macros' }));
    await waitFor(() => expect(h.location()).toBe('/diary/targets'));
  });

  it('[RF-ALI-CARDAPIO-009] C03 Poucas receitas: repete receitas acima do limite de variedade e avisa', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft() });
    fireEvent.click(await screen.findByRole('button', { name: 'Mais 2 avisos' }));
    expect(await screen.findByText('Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.')).toBeTruthy();
    const uses = h.state.menus[NEXT_WEEK]!.meals.filter((m) => m.recipeId === 'receita-salada-de-grao-de-bico').length;
    expect(uses).toBeGreaterThan(2);
  });

  const closes = () => screen.queryAllByRole('button', { name: 'Fechar aviso' });
  const PROTEIN = 'Meta de proteína de Marina não atendida';

  it('[RF-ALI-CARDAPIO-009] C04 Vários avisos viram um', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft() });
    expect(await screen.findByText(PROTEIN)).toBeTruthy();
    expect(closes()).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Mais 2 avisos' }));
    expect(closes()).toHaveLength(3);
    const less = screen.getByRole('button', { name: 'Mostrar menos' });
    expect(less.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(less);
    expect(closes()).toHaveLength(1);
    // The draft notice stays out of the stack and cannot be closed.
    expect(screen.getByText(/^Rascunho\. Ajuste/).closest('.mfp-banner-stack')).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-009] C04 a ordem é a da RN-ALI-CARDAPIO-015', () => {
    const members = [{ memberId: 'g', displayName: 'Guilherme', kind: 'adult' as const }, { memberId: 'm', displayName: 'Marina', kind: 'adult' as const }];
    const codes = ['repeated-recipes', 'restrictions:diet:vegetarian', 'coverage:m:2026-12-15:protein:80', 'coverage:m:2026-12-14:fat:70', 'coverage:g:2026-12-14:kcal:80', 'coverage:m:2026-12-16:fat:75', 'no-recipes:dinner', 'no-targets', 'unknown'];
    const views = warningViews(codes, members, 'g');
    expect(views.map((v) => v.key)).toEqual(['no-targets', 'no-recipes:dinner', 'coverage:g:kcal', 'coverage:m:fat', 'coverage:m:protein', 'restrictions', 'repeated']);
    expect(views.find((v) => v.key === 'coverage:m:fat')!.codes).toEqual(['coverage:m:2026-12-14:fat:70', 'coverage:m:2026-12-16:fat:75']);
  });

  it('[RF-ALI-CARDAPIO-009] C05 Dispensar um aviso', async () => {
    const state = await stateWithDraft();
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    await screen.findByText(PROTEIN);
    fireEvent.click(closes()[0]!);
    await waitFor(() => expect(screen.queryByText(PROTEIN)).toBeNull());
    const codes = state.menus[NEXT_WEEK]!.warnings!.filter((w) => w.startsWith('coverage:marina:'));
    expect(codes).toHaveLength(3);
    expect(h.calls.dismissWarnings).toHaveBeenCalledWith('familia-exemplo', state.menus[NEXT_WEEK]!.menuId, codes);
    // The next one takes its place, with the focus on its close button; opened again, the closed one is still gone.
    await waitFor(() => expect(document.activeElement).toBe(closes()[0]));
    expect(screen.getByRole('button', { name: 'Mais 1 aviso' })).toBeTruthy();
    cleanup();
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    await screen.findByRole('button', { name: 'Mais 1 aviso' });
    expect(screen.queryByText(PROTEIN)).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-009] C05 se o serviço recusa, o aviso volta com o erro', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft(), gateway: { dismissWarnings: () => Promise.reject(new MenuError('menu-not-found')) } });
    await screen.findByText(PROTEIN);
    fireEvent.click(closes()[0]!);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(await screen.findByText(PROTEIN)).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-009] C06 O aviso dispensado volta quando o cardápio muda', async () => {
    const state = await stateWithDraft();
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    await screen.findByText(PROTEIN);
    fireEvent.click(closes()[0]!);
    await waitFor(() => expect(screen.queryByText(PROTEIN)).toBeNull());
    cleanup();
    await createFakeMenuGateway(state).updateMeal('familia-exemplo', state.menus[NEXT_WEEK]!.menuId, { date: '2026-12-16', meal: 'dinner', servings: [{ memberId: 'marina', servings: 1.5 }] });
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    expect(await screen.findByText(PROTEIN)).toBeTruthy();
  });
});
