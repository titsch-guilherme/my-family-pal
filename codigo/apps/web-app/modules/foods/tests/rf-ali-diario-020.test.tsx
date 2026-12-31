// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, meal, renderFoods, type } from './harness.tsx';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';

afterEach(cleanup);

const ENTRY = 'registro-cafe';
/** "Café na padaria" of the scenarios: 250 kcal, 8 g of protein and 30 g of carbs, without fat. */
const open = async (values = { kcal: 250, proteinG: 8, carbsG: 30, fatG: 0 }) => {
  const state = createFakeFoodsState();
  state.diary.entries.push({ entryId: ENTRY, memberId: 'guilherme', date: '2026-12-12', meal: 'afternoon_snack', kind: 'quick', name: 'Café na padaria', values, nutrients: {}, recordedBy: 'guilherme', recordedAt: '2026-12-12T16:10:00-03:00' });
  const h = await renderFoods(`/diary/entry/${ENTRY}`, { state });
  await screen.findByLabelText(/^Calorias/);
  const kept = () => state.diary.entries.find((e) => e.entryId === ENTRY)!;
  return { h, kept };
};
const value = (label: RegExp) => (screen.getByLabelText(label) as HTMLInputElement).value;
const sent = async (h: Awaited<ReturnType<typeof renderFoods>>) => {
  await waitFor(() => expect(h.calls.updateDiaryEntry).toHaveBeenCalled());
  return h.calls.updateDiaryEntry.mock.calls[0]![2];
};

describe('RF-ALI-DIARIO-020 Alterar os valores de um registro de calorias rápidas', () => {
  it('[RF-ALI-DIARIO-020] C01 Mudar só as calorias', async () => {
    const { h, kept } = await open();
    // Filled as they were recorded; a macro kept as 0 is blank.
    expect([/^Calorias/, /^Descrição/, /^Carboidrato/, /^Proteína/, /^Gordura/].map(value)).toEqual(['250', 'Café na padaria', '30', '8', '']);
    type(/^Calorias/, '300');
    expect([/^Carboidrato/, /^Proteína/, /^Gordura/].map(value)).toEqual(['30', '8', '']);
    await click('Salvar');
    expect(await sent(h)).toEqual({ quick: { kcal: 300 } });
    await waitFor(() => expect(kept().values).toEqual({ kcal: 300, proteinG: 8, carbsG: 30, fatG: 0 }));
    expect((await meal('Lanche da tarde')).textContent).toContain('300');
  });

  it('[RF-ALI-DIARIO-020] C02 Mudar só um macro', async () => {
    const { h, kept } = await open();
    type(/^Proteína/, '12,5');
    expect(value(/^Calorias/)).toBe('250');
    await click('Salvar');
    expect(await sent(h)).toEqual({ quick: { proteinG: 12.5 } });
    await waitFor(() => expect(kept().values).toEqual({ kcal: 250, proteinG: 12.5, carbsG: 30, fatG: 0 }));
  });

  it('[RF-ALI-DIARIO-020] C03 Preencher um macro', async () => {
    const { h } = await open();
    type(/^Gordura/, '10');
    await click('Salvar');
    expect(await sent(h)).toEqual({ quick: { fatG: 10 } });
  });

  it('[RF-ALI-DIARIO-020] C03 Apagar um macro', async () => {
    const { h } = await open();
    type(/^Proteína/, '');
    await click('Salvar');
    expect(await sent(h)).toEqual({ quick: { proteinG: 0 } });
  });

  it('[RF-ALI-DIARIO-020] C04 Mudar a descrição', async () => {
    const { h } = await open();
    type(/^Descrição/, ' Lanche na padaria ');
    await click('Salvar');
    expect(await sent(h)).toEqual({ quickName: 'Lanche na padaria' });
    expect((await meal('Lanche da tarde')).textContent).toContain('Lanche na padaria');
  });

  it('[RF-ALI-DIARIO-020] C04 Apagar a descrição volta a "Calorias rápidas"', async () => {
    const { h } = await open();
    type(/^Descrição/, '');
    await click('Salvar');
    expect(await sent(h)).toEqual({ quickName: null });
    expect((await meal('Lanche da tarde')).textContent).toContain('Calorias rápidas');
  });

  it('[RF-ALI-DIARIO-020] C06 Valor fora do limite ao alterar', async () => {
    const { h } = await open();
    for (const kcal of ['', '0', '5001', '250,5']) {
      type(/^Calorias/, kcal);
      expect(screen.getByText('Informe de 1 a 5.000 kcal.')).toBeTruthy();
      await click('Salvar');
    }
    type(/^Calorias/, '250');
    expect(screen.queryByText('Informe de 1 a 5.000 kcal.')).toBeNull();
    type(/^Gordura/, '501');
    expect(screen.getByText('Até 500 g.')).toBeTruthy();
    await click('Salvar');
    expect(h.calls.updateDiaryEntry).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-020] sem mudança, nada é enviado; a refeição muda sozinha', async () => {
    const { h } = await open({ kcal: 250, proteinG: 8.33, carbsG: 30, fatG: 0 });
    type('Refeição', 'dinner');
    await click('Salvar');
    expect(await sent(h)).toEqual({ meal: 'dinner' });
  });
});
