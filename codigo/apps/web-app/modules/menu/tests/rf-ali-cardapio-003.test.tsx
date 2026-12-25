// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { renderMenu, words } from './harness.tsx';

const panel = async () => screen.findByRole('region', { name: 'Cobertura das metas hoje' });

describe('RF-ALI-CARDAPIO-003 Ver a cobertura das metas por membro e por dia', () => {
  it('[RF-ALI-CARDAPIO-003] C01 Cobertura do dia: % por macro e atendido entre 90% e 110%', async () => {
    await renderMenu('/menu');
    const p = await panel();
    const marina = within(p).getByText('Marina').closest('[data-met]')!;
    expect(words(marina)).toContain('101% da meta');
    expect(words(marina)).toContain('Prot. 95% · Carb. 82% · Gord. 127%');
    expect(marina.getAttribute('data-met')).toBe('true');
  });

  it('[RF-ALI-CARDAPIO-003] C01 Meta sem calorias: mostra só os macros definidos, sem "0% da meta" (DIV-1309)', async () => {
    const state = createFakeMenuState();
    const gateway = createFakeMenuGateway(state);
    await renderMenu('/menu', {
      state,
      gateway: {
        getWeeklyMenu: async (...args) => {
          const menu = await gateway.getWeeklyMenu(...args);
          return menu && { ...menu, coverage: menu.coverage.map((c) => ({ ...c, percent: { kcal: 0, protein: 62, carbs: 117 } })) };
        },
      },
    });
    const p = await panel();
    const marina = within(p).getByText('Marina').closest('[data-met]')!;
    expect(words(marina)).toContain('Prot. 62% · Carb. 117%');
    expect(words(marina)).not.toContain('da meta');
    expect(within(p).queryByRole('progressbar')).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-003] C02 Valores da meta não aparecem: o adulto vê a cobertura % da outra adulta', async () => {
    await renderMenu('/menu');
    const p = await panel();
    expect(within(p).getByRole('progressbar', { name: 'Marina: 101% da meta' })).toBeTruthy();
    expect(within(p).getByRole('progressbar', { name: 'Você: 97% da meta' })).toBeTruthy();
    expect(words(p)).not.toMatch(/\d+ g\b/);
  });

  it('[RF-ALI-CARDAPIO-003] C03 Membro sem meta: aparece como "sem meta" e sem cobertura', async () => {
    await renderMenu('/menu');
    const p = await panel();
    expect(words(within(p).getByText('Lia').parentElement!)).toContain('sem meta');
    expect(within(p).getByText('Lia: sem meta, sem cobertura. Cada adulto vê a cobertura de todos os membros.')).toBeTruthy();
    expect(within(p).queryByRole('progressbar', { name: /^Lia/ })).toBeNull();
  });
});
