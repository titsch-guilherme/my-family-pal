// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ABOVE_TARGET_ENTRIES } from '../src/adapters/outbound/fake-diary-data.ts';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { meal, renderFoods, summaryText } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-001 Ver o diário do dia', () => {
  it('[RF-ALI-DIARIO-001] C01 Dia com registros e meta completa', async () => {
    await renderFoods('/diary');
    expect(await summaryText()).toContain('Restam 953 kcal');
    const breakfast = await meal('Café da manhã');
    expect(within(breakfast).getByText('Pão italiano')).toBeTruthy();
    expect(within(breakfast).getByText('2 fatias · 100 g')).toBeTruthy();
    expect(within(breakfast).getByText('Dentro da faixa')).toBeTruthy();
    for (const name of ['Almoço', 'Lanche da tarde', 'Jantar', 'Lanche da noite']) expect(await meal(name)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-001] C02 Acima da meta', async () => {
    const state = createFakeFoodsState();
    state.diary.entries.push(...structuredClone(ABOVE_TARGET_ENTRIES));
    await renderFoods('/diary?member=marina', { state });
    const text = await summaryText();
    expect(text).toContain('Acima');
    expect(text).toMatch(/\+\d/);
  });

  it('[RF-ALI-DIARIO-001] C03 Membro sem meta', async () => {
    await renderFoods('/diary?member=lia');
    const text = await summaryText();
    expect(text).toContain('Consumido');
    expect(text).toContain('Defina uma meta para ver quanto falta.');
    expect(text).not.toContain('Restam');
    expect(screen.getByRole('link', { name: 'Definir meta' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-001] C04 Dia vazio', async () => {
    await renderFoods('/diary?date=2026-12-01');
    expect(await summaryText()).toContain('Restam 2.200 kcal');
    const breakfast = await meal('Café da manhã');
    expect(within(breakfast).queryAllByRole('listitem')).toHaveLength(0);
    expect(within(breakfast).getByRole('link', { name: 'Adicionar' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-001] C01 meta em gramas sem todos os macros: o resumo mostra o restante de cada macro, sem pedir meta (DIV-214, RN-ALI-DIARIO-003)', async () => {
    const state = createFakeFoodsState();
    state.diary.targets.guilherme = { targets: { mode: 'grams', kcal: null, carbsG: 200, proteinG: 120, fatG: null, origin: 'manual' }, history: [] };
    await renderFoods('/diary', { state });
    const text = await summaryText();
    expect(text).not.toContain('Defina uma meta');
    expect(text).toMatch(/Carboidrato.*\/ 200 g/);
    expect(text).toMatch(/Proteína.*\/ 120 g/);
    expect(screen.getByRole('link', { name: 'Ajustar meta' })).toBeTruthy();
  });
});
