// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { planStore } from '../src/adapters/outbound/browser-plan-store.ts';
import { FIRST_MEALS } from '../src/domain/plan.ts';
import { NEXT_WEEK, renderMenu } from './harness.tsx';

beforeEach(() => localStorage.clear());

/** What each person eats of a dish, in the ready day of "Montar passo a passo". */
async function amountsOf(meal: string): Promise<string[]> {
  const card = within((await screen.findByRole('button', { name: `Trocar ${meal}` })).closest('article')!);
  return (await card.findAllByRole('listitem')).map((li) => li.lastChild!.textContent!);
}

describe('RF-ALI-CARDAPIO-017 Mudar os ingredientes flexíveis no lugar da porção', () => {
  beforeEach(async () => {
    const dishes = { breakfast: 'receita-pao-com-ovos-mexidos', lunch: 'receita-tofu-xadrez', afternoon_snack: 'receita-fruta-com-castanhas', dinner: 'receita-omelete-de-legumes' } as const;
    const choices = Object.entries(dishes).map(([meal, recipeId]) => ({ date: NEXT_WEEK, meal: meal as keyof typeof dishes, recipeId }));
    planStore.write('familia-exemplo', 'guilherme', { weekStart: NEXT_WEEK, meals: FIRST_MEALS, choices, savedAt: '2026-12-12T19:10:00.000Z' });
    await renderMenu(`/menu/plan?week=${NEXT_WEEK}&step=${NEXT_WEEK}`, { persona: 'planning' });
  });

  it('[RF-ALI-CARDAPIO-017] C01 Receita com flexível fica em 1 porção: cada um vê os gramas do ingrediente, e não porções', async () => {
    for (const [meal, amount] of [['café da manhã', /^\d+ g de pão francês$/], ['almoço', /^\d+ g de arroz$/]] as const) {
      const amounts = await amountsOf(meal);
      expect(amounts).toHaveLength(3);
      for (const text of amounts) expect(text).toMatch(amount);
    }
  });

  it('[RF-ALI-CARDAPIO-017] C02 Receita sem flexível continua mudando a porção', async () => {
    const amounts = await amountsOf('jantar');
    expect(amounts).toHaveLength(3);
    for (const text of amounts) expect(text).toMatch(/^[\d,]+ (porção|porções)$/);
  });
});
