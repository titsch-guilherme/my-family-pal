// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NEXT_WEEK, renderMenu } from './harness.tsx';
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
    expect(await screen.findByText('Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.')).toBeTruthy();
    const uses = h.state.menus[NEXT_WEEK]!.meals.filter((m) => m.recipeId === 'receita-salada-de-grao-de-bico').length;
    expect(uses).toBeGreaterThan(2);
  });
});
