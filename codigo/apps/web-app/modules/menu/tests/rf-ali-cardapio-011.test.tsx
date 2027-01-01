// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { mealNames, renderMenu, WEEK } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-CARDAPIO-011 Consultar o cardápio de hoje', () => {
  it('[RF-ALI-CARDAPIO-011] C01 Hoje: as refeições de hoje e de amanhã, com as porções de cada um', async () => {
    await renderMenu('/menu/today');
    expect(await screen.findByText('Hoje, sábado 12')).toBeTruthy();
    expect(screen.getByText('Amanhã, domingo 13')).toBeTruthy();
    expect(mealNames()).toEqual(['Pão com ovos mexidos', 'Frango ao curry com arroz', 'Iogurte com granola', 'Omelete de legumes', 'Arroz com frango grelhado']);
    expect(screen.getAllByLabelText('Guilherme, 1 porção').length).toBeGreaterThan(0);
    expect(screen.queryByText('Rascunho')).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-011] C02 Cardápio em rascunho: mostra o conteúdo com o selo "Rascunho"', async () => {
    const state = createFakeMenuState();
    state.menus = { ...state.menus, [WEEK]: { ...state.menus[WEEK]!, status: 'draft' } };
    await renderMenu('/menu/today', { state });
    expect(await screen.findByText('Rascunho')).toBeTruthy();
    expect(mealNames().length).toBe(5);
  });

  it('[RF-ALI-CARDAPIO-011] C01 no domingo, só o cardápio de amanhã falha: hoje aparece, e amanhã diz que não carregou e tenta de novo (DIV-2802)', async () => {
    const fake = createFakeMenuGateway(createFakeMenuState());
    let down = true;
    const sunday = new Date(2026, 11, 13, 19, 10);
    await renderMenu('/menu/today', {
      now: () => sunday,
      gateway: {
        getWeeklyMenu: async (...args) => {
          if (down && args[1] !== WEEK) throw new Error('unavailable');
          return fake.getWeeklyMenu(...args);
        },
      },
    });
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar');
    expect(screen.getByText('Hoje, domingo 13')).toBeTruthy();
    expect(mealNames().length).toBeGreaterThan(0);
    expect(screen.queryByText('Sem refeições planejadas neste dia.')).toBeNull();
    down = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(screen.getByText('Amanhã, segunda 14')).toBeTruthy();
  });
});
