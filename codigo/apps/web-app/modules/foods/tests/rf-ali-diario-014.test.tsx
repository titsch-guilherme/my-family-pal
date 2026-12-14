// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ABOVE_TARGET_ENTRIES } from '../src/adapters/outbound/fake-diary-data.ts';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { renderFoods, summaryText, words } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-014 Resumo do dia: consumido, restante e por macro', () => {
  it('[RF-ALI-DIARIO-014] C01 Resumo com meta', async () => {
    await renderFoods('/diary');
    const text = await summaryText();
    expect(text).toContain('Consumido 1.247');
    expect(text).toContain('Restam 953 kcal');
    expect(text).toContain('Meta 2.200');
    expect(text).toContain('Carboidrato 172 / 248 g');
    expect(text).toContain('Proteína 60 / 138 g');
    expect(text).toContain('Gordura 34 / 73 g');
  });

  it('[RF-ALI-DIARIO-014] C02 Ajustar a meta pelo resumo', async () => {
    await renderFoods('/diary');
    await summaryText();
    fireEvent.click(screen.getByRole('link', { name: 'Ajustar meta' }));
    expect(await screen.findByRole('heading', { name: 'Meta diária' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-014] C03 Acima da meta', async () => {
    const state = createFakeFoodsState();
    state.diary.entries.push(...structuredClone(ABOVE_TARGET_ENTRIES));
    await renderFoods('/diary?member=marina', { state });
    const text = await summaryText();
    expect(text).toMatch(/Acima \+\d+ kcal/);
    expect(text).not.toContain('Restam');
  });

  it('[RF-ALI-DIARIO-014] C04 Sem meta', async () => {
    await renderFoods('/diary?member=lia');
    const text = await summaryText();
    expect(text).toContain('Consumido');
    expect(text).toContain('Defina uma meta para ver quanto falta.');
  });

  it('[RF-ALI-DIARIO-014] C05 Resumo compacto ao adicionar', async () => {
    await renderFoods('/diary/add');
    const compact = await screen.findByRole('region', { name: 'Resumo do dia' });
    const text = words(compact);
    expect(text).toContain('Restam 953 kcal');
    expect(text).toContain('1.247 de 2.200 kcal');
    expect(text).not.toContain('172');
    expect(screen.getAllByRole('progressbar')).toHaveLength(3);
  });
});
