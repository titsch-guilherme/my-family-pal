// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { restrictionsOfAll } from '../src/adapters/inbound/ui/format.ts';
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
    // Each reason is a sentence, with its period (DIV-2587).
    expect(confirm.textContent).toMatch(/Contém leite \(creme de leite\): atenção à intolerância à lactose de Guilherme\. (?:.*\. )?Não combina com a dieta vegetariana de Marina\./);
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

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: sem as restrições de uma pessoa só, a pergunta avisa quem foi lido e diz quem não foi (DIV-2582)', async () => {
    const { state } = await members();
    const { getRestrictions } = await withoutMarina();
    await renderMenu(DINNER, { state, gateway: { getRestrictions } });
    await pickCurry();
    const confirm = await question();
    expect(confirm.textContent).toMatch(/Contém leite \(creme de leite\): atenção à intolerância à lactose de Guilherme\. (?:.*\. )?Vegetariana\. Não foi possível ler as restrições de Marina\./);
  });

  it('[RF-ALI-RESTRICAO-004] C06 Trocar a receita sem ler as restrições de alguém: pergunta também sem conflito com quem foi lido', async () => {
    const { fake, state } = await members();
    // Nobody read has a restriction, and the list, from before Lia's, warns of nothing.
    const previewDay = async (...args: Parameters<typeof fake.previewDay>) => {
      const day = await fake.previewDay(...args);
      return { ...day, ...(day.dishes ? { dishes: day.dishes.map((d) => ({ ...d, warnings: [] })) } : {}) };
    };
    const { idOf } = await members();
    const h = await renderMenu(DINNER, { state, gateway: { previewDay, getRestrictions: (_f, memberId) => (memberId === idOf('Lia') ? Promise.reject(new Error('unavailable')) : Promise.resolve({ memberId, diet: null, restrictions: [], excludedAllergens: [] })) } });
    await pickCurry();
    expect((await question()).textContent).toContain('Não foi possível ler as restrições de Lia.');
    expect(h.calls.previewDay.mock.calls.some(([, input]) => input.adjust)).toBe(false);
  });

  it('[RF-ALI-RESTRICAO-004] C05 Restrições de alguém não lidas na página da refeição', async () => {
    const { state, fake, idOf } = await members();
    let down = true;
    await renderMenu(DINNER, { state, gateway: { getRestrictions: (f, memberId, call) => (down && memberId !== idOf('Guilherme') ? Promise.reject(new Error('unavailable')) : fake.getRestrictions(f, memberId, call)) } });
    // Every name, in one warning, and the meal can still be adjusted.
    expect(await screen.findByText(/^Não foi possível ler as restrições de Marina.* e .*\.$/)).toBeTruthy();
    down = false;
    await click('Tentar de novo');
    await waitFor(() => expect(screen.queryByText(/^Não foi possível ler as restrições/)).toBeNull());
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: o conflito que só as restrições lidas mostram também entra (DIV-2582)', async () => {
    const { getRestrictions } = await withoutMarina();
    const { state, fake } = await members();
    // The list is from before the restriction, so it warns of nothing.
    const previewDay = async (...args: Parameters<typeof fake.previewDay>) => {
      const day = await fake.previewDay(...args);
      return { ...day, ...(day.dishes ? { dishes: day.dishes.map((d) => ({ ...d, warnings: [] })) } : {}) };
    };
    await renderMenu(DINNER, { state, gateway: { getRestrictions, previewDay } });
    await pickCurry();
    const confirm = await question();
    expect(confirm.textContent).toContain('intolerância à lactose de Guilherme');
    expect(confirm.textContent).toContain('Não foi possível ler as restrições de Marina.');
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: sem a lista de membros, a pergunta diz o que o prato tem (DIV-2582)', async () => {
    const { state, fake } = await members();
    const menu = state.menus[NEXT_WEEK]!;
    state.menus[NEXT_WEEK] = { ...menu, meals: menu.meals.filter((m) => !(m.date === '2026-12-16' && m.meal === 'dinner')) };
    await renderMenu(DINNER, { state, gateway: { getContext: async () => ({ ...(await fake.getContext())!, members: [] }) } });
    await pickCurry('Escolher a receita');
    expect((await question()).textContent).toContain('Vegetariana. Leite.');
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

  it('[RF-ALI-RESTRICAO-004] sem a lista de membros, a folha de gerar não diz que ninguém tem restrição (DIV-2580)', async () => {
    expect(restrictionsOfAll([], [])).toBeNull();
    const { fake } = await members();
    // What the gateway gives when only the read of the members fails.
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { gateway: { getContext: async () => ({ ...(await fake.getContext())!, members: [] }), getRestrictions: (_familyId, memberId) => Promise.resolve(none(memberId)) } });
    const sheet = await generateSheet();
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(within(sheet).queryByText(/restrições de cada um/)).toBeNull();
  });

  it('[RF-ALI-RESTRICAO-004] aberta de novo, a folha de gerar lê as restrições outra vez (DIV-2580)', async () => {
    const { idOf } = await members();
    const marina = idOf('Marina');
    let diet: string | null = null;
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { gateway: { getRestrictions: (_familyId, memberId) => Promise.resolve({ ...none(memberId), diet: memberId === marina ? diet : null }) } });
    const sheet = await generateSheet();
    expect(await within(sheet).findByText(NOTE)).toBeTruthy();
    fireEvent.click(within(sheet).getAllByRole('button', { name: 'Fechar' })[0]!);
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /^Gerar cardápio/ })).toBeNull());
    diet = 'vegetarian';
    expect(await within(await generateSheet()).findByText(/dieta vegetariana para Marina/)).toBeTruthy();
  });

  // Marina's read fails; the others are read, with the restrictions they have.
  const withoutMarina = async () => {
    const { fake, idOf } = await members();
    const marina = idOf('Marina');
    const read = vi.fn((...[familyId, memberId, call]: Parameters<typeof fake.getRestrictions>) => (memberId === marina ? Promise.reject(new Error('unavailable')) : fake.getRestrictions(familyId, memberId, call)));
    const settled = async () => {
      await waitFor(() => expect(read).toHaveBeenCalledWith(expect.anything(), marina, expect.anything()));
      await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    };
    return { getRestrictions: read, settled };
  };

  it('[RF-ALI-RESTRICAO-004] sem ler as de todos, a folha de gerar não diz quais são as restrições (DIV-2580)', async () => {
    const { getRestrictions, settled } = await withoutMarina();
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { gateway: { getRestrictions } });
    const sheet = await generateSheet();
    await settled();
    expect(within(sheet).queryByText(/restrições de cada um/)).toBeNull();
  });

  it('[RF-ALI-RESTRICAO-004] sem ler as de todos, o passo a passo não diz o que considera nem deixa alguém de fora do aviso (DIV-2582)', async () => {
    await renderMenu(`/menu/plan?week=${NEXT_WEEK}`, { persona: 'planning' });
    expect(await screen.findByText(/dieta vegetariana para Marina/)).toBeTruthy();
    cleanup();
    const { getRestrictions, settled } = await withoutMarina();
    await renderMenu(`/menu/plan?week=${NEXT_WEEK}`, { persona: 'planning', gateway: { getRestrictions } });
    await screen.findByText('O que o app já considera');
    await settled();
    expect(screen.queryByText(/para Guilherme/)).toBeNull();
    await click('Começar');
    fireEvent.click((await screen.findAllByRole('button', { name: 'Ver todas' }))[0]!);
    const curry = await screen.findByRole('button', { name: /^Frango ao curry com arroz/ });
    await waitFor(() => expect(curry.textContent).toMatch(/Vegetariana\. Leite\./));
    expect(curry.textContent).not.toContain('Guilherme');
  });
});
