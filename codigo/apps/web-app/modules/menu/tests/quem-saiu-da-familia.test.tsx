// @vitest-environment jsdom
// A menu keeps the warnings and the amounts of when it was made: the ones of someone who left the family since then are
// not shown, because only their id is known (DIV-2121).
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { warningViews } from '../src/adapters/inbound/ui/format.ts';
import { createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { renderMenu } from './harness.tsx';

const GONE = '01JH8Q5D3VQ4X7M2N9R6T1WZKC';
const members = [{ memberId: 'marina', displayName: 'Marina', kind: 'adult' as const }];

describe('DIV-2121 Aviso do cardápio sobre quem saiu da família', () => {
  it('não aparece; os outros continuam', () => {
    const about = (id: string) => [`targets-changed:${id}`, `coverage:${id}:2026-12-14:protein:62`];
    const views = warningViews([...about(GONE), ...about('marina'), 'repeated-recipes'], members, 'marina');
    expect(JSON.stringify(views)).not.toContain(GONE);
    expect(views.map((v) => v.key)).toEqual(['targets-changed:marina', 'coverage:marina:protein', 'repeated']);
  });
});

describe('DIV-2121 Quantidades de quem saiu da família em "Ajustar refeição"', () => {
  it('o campo não aparece; o total segue o cardápio, como a lista de compras', async () => {
    const state = createFakeMenuState('flexible');
    const week = state.menus['2026-12-07']!;
    const gone = (memberId: string) => (memberId === 'lia' ? GONE : memberId);
    const meals = week.meals.map((m) => ({
      ...m,
      servings: m.servings.map((s) => ({ ...s, memberId: gone(s.memberId) })),
      ...(m.flexibleIngredients ? { flexibleIngredients: m.flexibleIngredients.map((i) => ({ ...i, members: i.members.map((x) => ({ ...x, memberId: gone(x.memberId) })) })) } : {}),
    }));
    state.menus = { ...state.menus, '2026-12-07': { ...week, meals } };
    await renderMenu('/menu/meal?date=2026-12-12&meal=lunch', { state });
    const panel = within(await screen.findByRole('region', { name: 'Ingredientes flexíveis' }));
    expect(panel.getAllByRole('textbox', { name: /^Arroz branco cru/ }).map((f) => f.getAttribute('aria-label'))).toEqual(['Arroz branco cru para Você, em gramas', 'Arroz branco cru para Marina, em gramas']);
    expect(panel.getByText('Preparar 166 g no total')).toBeTruthy();
    expect(document.body.innerHTML).not.toContain(GONE);
  });
});
