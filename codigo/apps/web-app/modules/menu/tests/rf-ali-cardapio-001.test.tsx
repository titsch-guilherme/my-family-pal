// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mealNames, mealTimes, NEXT_WEEK, renderMenu, words } from './harness.tsx';

describe('RF-ALI-CARDAPIO-001 Ver o cardápio da semana', () => {
  it('[RF-ALI-CARDAPIO-001] C01 Ver um dia: refeições do dia com receita, kcal por porção, porções de cada membro e o selo', async () => {
    await renderMenu('/menu');
    expect(await screen.findByText('Esta semana')).toBeTruthy();
    expect(screen.getByText('7 a 13 de dezembro · aprovado')).toBeTruthy();
    fireEvent.click(await screen.findByRole('radio', { name: 'Qua 9' }));
    await waitFor(() => expect(screen.getAllByText('Quarta, 9').length).toBeGreaterThan(0));
    expect(mealTimes()).toEqual(['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar']);
    expect(mealNames()).toEqual(['Pão com ovos mexidos', 'Frango ao curry com arroz', 'Iogurte com granola', 'Omelete de legumes']);
    const snack = screen.getByText('Iogurte com granola').closest('article')!;
    expect(words(snack)).toContain('234 kcal por porção');
    expect(screen.getAllByLabelText('Marina, 1,75 porções').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText('Guilherme, 1,5 porções').length).toBeGreaterThan(0);
  });

  it('[RF-ALI-CARDAPIO-001] C02 Semana sem cardápio: "Ainda não há cardápio para esta semana" e "Gerar cardápio" para adultos', async () => {
    await renderMenu(`/menu?week=${NEXT_WEEK}`);
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Gerar cardápio' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Repetir uma semana' })).toBeTruthy();
  });
});
