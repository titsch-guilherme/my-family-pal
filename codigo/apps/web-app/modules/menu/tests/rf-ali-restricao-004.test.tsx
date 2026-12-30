// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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

  const members = async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    const context = (await fake.getContext())!;
    return { state, fake, idOf: (name: string) => context.members.find((m) => m.displayName.startsWith(name))!.memberId };
  };
  const pickCurry = async (trigger = 'Trocar a receita') => {
    await click(trigger);
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Frango ao curry com arroz/ }));
  };
  const question = () => screen.findByRole('alertdialog', { name: 'Usar “Frango ao curry com arroz” no jantar?' });
  const DINNER = `/menu/meal?week=${NEXT_WEEK}&date=2026-12-16&meal=dinner`;

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: sem as restrições de ninguém, o que a lista sabe do prato ainda pede confirmação', async () => {
    const { state } = await members();
    const h = await renderMenu(DINNER, { state, gateway: { getRestrictions: () => Promise.reject(new Error('unavailable')) } });
    await pickCurry();
    const confirm = await question();
    expect(confirm.textContent).toMatch(/leite/i);
    expect(confirm.textContent).toMatch(/vegetariana/i);
    expect(h.calls.previewDay.mock.calls.some(([, input]) => input.adjust)).toBe(false);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: sem as restrições de uma pessoa só, o conflito dela continua na pergunta', async () => {
    const { state, fake, idOf } = await members();
    const marina = idOf('Marina');
    await renderMenu(DINNER, { state, gateway: { getRestrictions: (familyId, memberId, call) => (memberId === marina ? Promise.reject(new Error('unavailable')) : fake.getRestrictions(familyId, memberId, call)) } });
    await pickCurry();
    const confirm = await question();
    expect(confirm.textContent).toContain('atenção à intolerância à lactose de Guilherme');
    expect(confirm.textContent).toMatch(/vegetariana/i);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: a escolha feita antes de as restrições carregarem espera por elas', async () => {
    const { state, fake } = await members();
    let release = () => {};
    const loaded = new Promise<void>((resolve) => (release = resolve));
    const h = await renderMenu(DINNER, { state, gateway: { getRestrictions: (familyId, memberId, call) => loaded.then(() => fake.getRestrictions(familyId, memberId, call)) } });
    await pickCurry();
    expect(h.calls.previewDay.mock.calls.some(([, input]) => input.adjust)).toBe(false);
    release();
    expect((await question()).textContent).toContain('Não combina com a dieta vegetariana de Marina');
    expect(h.calls.previewDay.mock.calls.some(([, input]) => input.adjust)).toBe(false);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: "Escolher" na refeição vazia também pergunta sem as restrições', async () => {
    const { state } = await members();
    const menu = state.menus[NEXT_WEEK]!;
    state.menus[NEXT_WEEK] = { ...menu, meals: menu.meals.filter((m) => !(m.date === '2026-12-16' && m.meal === 'dinner')) };
    const h = await renderMenu(DINNER, { state, gateway: { getRestrictions: () => Promise.reject(new Error('unavailable')) } });
    await pickCurry('Escolher a receita');
    expect((await question()).textContent).toMatch(/leite/i);
    expect(h.calls.updateMeal).not.toHaveBeenCalled();
  });

  const NOTE = 'Usa as receitas da família, as metas e as restrições de cada um (sem restrições à mesa).';
  const none = (memberId: string) => ({ memberId, diet: null, restrictions: [], excludedAllergens: [] });
  const generateSheet = async () => {
    await click('Gerar cardápio');
    return screen.findByRole('dialog', { name: /^Gerar cardápio/ });
  };

  it('[RF-ALI-RESTRICAO-004] sem restrição de ninguém, a folha de gerar diz isso (DIV-2580)', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { gateway: { getRestrictions: (_familyId, memberId) => Promise.resolve(none(memberId)) } });
    expect(await within(await generateSheet()).findByText(NOTE)).toBeTruthy();
  });

  it('[RF-ALI-RESTRICAO-004] sem ler as de todos, a folha não diz que não há restrição (DIV-2580)', async () => {
    const { idOf } = await members();
    const marina = idOf('Marina');
    const read = vi.fn((_familyId: string, memberId: string) => (memberId === marina ? Promise.reject(new Error('unavailable')) : Promise.resolve(none(memberId))));
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { gateway: { getRestrictions: read } });
    const sheet = await generateSheet();
    await waitFor(() => expect(read).toHaveBeenCalledWith(expect.anything(), marina, expect.anything()));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(within(sheet).queryByText(/sem restrições à mesa/)).toBeNull();
  });
});
