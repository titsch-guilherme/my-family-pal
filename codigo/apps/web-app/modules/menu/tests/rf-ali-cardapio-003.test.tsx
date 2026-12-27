// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { isTargetMet } from '../src/domain/menu.ts';
import { renderMenu, words } from './harness.tsx';

const panel = async () => screen.findByRole('region', { name: 'Cobertura das metas hoje' });

describe('RF-ALI-CARDAPIO-003 Ver a cobertura das metas por membro e por dia', () => {
  it('[RF-ALI-CARDAPIO-003] C01 Cobertura do dia: % por macro e atendido entre 90% e 110%', async () => {
    await renderMenu('/menu');
    const p = await panel();
    const marina = within(p).getByText('Marina').closest('[data-met]')!;
    expect(words(marina)).toContain('101% da meta');
    expect(words(marina)).toContain('Prot. 95% · Carb. 82% · Gord. 127%');
    // The protein is met; the seal waits for every macro, even with the calories in the range (DEC-1954).
    expect(within(marina as HTMLElement).getAllByRole('img', { name: 'Atendido' }).map((check) => check.parentElement!.textContent)).toEqual(['Prot. 95%']);
    expect(marina.getAttribute('data-met')).toBe('false');
    expect(within(p).queryByText('Meta atendida')).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-003] C01 "Meta atendida" só com as calorias e todos os macros da meta na faixa', async () => {
    await renderMenu('/menu', { persona: 'targetMet' });
    const p = await panel();
    const marina = within(p).getByText('Marina').closest<HTMLElement>('[data-met]')!;
    expect(within(marina).getByText('Meta atendida')).toBeTruthy();
    expect(words(marina)).toContain('101% da meta');
    expect(within(marina).getAllByRole('img', { name: 'Atendido' }).map((check) => check.parentElement!.textContent)).toEqual(['Prot. 95%', 'Carb. 98%', 'Gord. 104%']);
    expect(marina.getAttribute('data-met')).toBe('true');
    expect(within(p).getAllByText('Meta atendida')).toHaveLength(1);
  });

  it.each([
    [{ kcal: 90, protein: 110 }, true],
    [{ kcal: 100 }, true],
    [{ kcal: 89.9, protein: 100 }, false],
    [{ kcal: 100, protein: 110.1 }, false],
    [{ kcal: 100, protein: 100, carbs: 100, fat: 111 }, false],
    [{ kcal: 0, protein: 95, carbs: 105 }, true],
    [{ kcal: 0, protein: 62, carbs: 105 }, false],
  ])('[RF-ALI-CARDAPIO-003] C01 limites da faixa, só com os macros da meta: %j', (percent, met) => {
    expect(isTargetMet({ memberId: 'marina', date: '2026-12-12', percent })).toBe(met);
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
