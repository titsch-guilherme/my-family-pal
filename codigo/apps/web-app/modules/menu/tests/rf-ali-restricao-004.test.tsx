// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeMenuGateway } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { dishName } from './adjust-steps.ts';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';

describe('RF-ALI-RESTRICAO-004 Restrições no cardápio', () => {
  it('[RF-ALI-RESTRICAO-004] C02 Dieta de um membro: todas as refeições geradas são compatíveis com a dieta vegetariana', async () => {
    const state = await stateWithDraft();
    const recipes = new Map(state.recipes.map((r) => [r.recipeId, r]));
    expect(state.menus[NEXT_WEEK]!.meals.every((m) => !recipes.get(m.recipeId)!.notForDiets.includes('vegetarian'))).toBe(true);
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state });
    expect(await screen.findAllByText('Salada de grão-de-bico')).toBeTruthy();
    expect(screen.queryByText('Frango ao curry com arroz')).toBeNull();
  });

  it('[RF-ALI-RESTRICAO-004] C03 Poucas receitas compatíveis: avisa e lista as restrições que mais limitaram', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft() });
    await click('Mais 2 avisos');
    const banner = (await screen.findByText(/^Mais limitaram: /)).closest('section')!;
    expect(within(banner).getByText('Poucas receitas compatíveis com as restrições da família')).toBeTruthy();
    expect(banner.textContent).toMatch(/vegetariana/);
    expect(banner.textContent).toMatch(/leite/);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: avisa a restrição de quem come e pede confirmação antes de trocar', async () => {
    await renderMenu(`/menu/meal?week=${NEXT_WEEK}&date=2026-12-16&meal=dinner`, { state: await stateWithDraft() });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Frango ao curry com arroz/ }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Usar “Frango ao curry com arroz” no jantar?' });
    expect(confirm.textContent).toContain('Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme');
    expect(confirm.textContent).toContain('Não combina com a dieta vegetariana de Marina');
    expect(dishName()).toBe('Omelete de legumes');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Usar mesmo assim' }));
    await waitFor(() => expect(dishName()).toBe('Frango ao curry com arroz'));
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: sem os detalhes da receita, a restrição que a lista já conhece ainda pede confirmação', async () => {
    const h = await renderMenu(`/menu/meal?week=${NEXT_WEEK}&date=2026-12-16&meal=dinner`, { state: await stateWithDraft(), gateway: { getRecipe: () => Promise.reject(new Error('unavailable')) } });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Frango ao curry com arroz/ }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Usar “Frango ao curry com arroz” no jantar?' });
    expect(confirm.textContent).toContain('Não combina com a dieta de Marina');
    expect(h.calls.previewDay.mock.calls.some(([, input]) => input.adjust)).toBe(false);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: a restrição mudou depois da lista, e os detalhes da receita ainda pedem confirmação', async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    const h = await renderMenu(`/menu/meal?week=${NEXT_WEEK}&date=2026-12-16&meal=dinner`, {
      state,
      gateway: { previewDay: async (familyId, input, call) => {
        const preview = await fake.previewDay(familyId, input, call);
        return preview.dishes ? { ...preview, dishes: preview.dishes.map((d) => ({ ...d, warnings: [] })) } : preview;
      } },
    });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Frango ao curry com arroz/ }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Usar “Frango ao curry com arroz” no jantar?' });
    expect(confirm.textContent).toContain('Marina');
    expect(h.calls.previewDay.mock.calls.some(([, input]) => input.adjust)).toBe(false);
  });
});
