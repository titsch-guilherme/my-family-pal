// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { restrictionsOfAll } from '../src/adapters/inbound/ui/format.ts';
import { createFakeMenuGateway } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';

// C04 and C06, the question before a dish that somebody at the table should not eat, are of the search: they are in the foods module.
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

  const members = async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    const context = (await fake.getContext())!;
    return { state, fake, idOf: (name: string) => context.members.find((m) => m.displayName.startsWith(name))!.memberId };
  };
  const DINNER = `/menu/meal?week=${NEXT_WEEK}&date=2026-12-16&meal=dinner`;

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
    await click('Copiar de domingo, 13');
    const curry = await screen.findByRole('button', { name: /^Frango ao curry com arroz/ });
    await waitFor(() => expect(curry.textContent).toMatch(/Vegetariana\. Leite\./));
    expect(curry.textContent).not.toContain('Guilherme');
  });
});
