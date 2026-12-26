// @vitest-environment jsdom
// Body weight of the Meta nutricional in the unit of the preferences (RN-IDF-MEMBRO-018 and -019, DIV-336): typed and
// shown in lb for whoever uses lb; the health area keeps kg.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, renderFoods } from './harness.tsx';
import { forgetUnits, useUnits } from './units.ts';

afterEach(() => {
  cleanup();
  forgetUnits();
});

const panel = () => screen.findByRole('region', { name: 'Meta sugerida' });
const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

const marina = () => {
  const state = createFakeFoodsState();
  state.context = { ...state.context!, memberId: 'marina' };
  state.diary.health['marina'] = {
    profile: { sex: 'female', birthDate: '1991-03-20', heightCm: 165, activityLevel: 'moderate', restingKcal: null },
    weights: [{ date: '2026-12-05', createdAt: '2026-12-05T08:00:00-03:00', kg: 72 }],
    goalTargetKg: null,
  };
  return state;
};

describe('RF-ALI-MACRO-010 e RF-ALI-MACRO-012 com o peso em lb (RN-IDF-MEMBRO-018)', () => {
  it('[RF-ALI-MACRO-010] Peso alvo digitado em lb e guardado em kg', async () => {
    await useUnits();
    const h = await renderFoods('/diary/targets/suggest', { state: marina() });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    expect(screen.getByLabelText(/^Peso alvo \(lb\)/)).toBeTruthy();
    type(/^Peso alvo/, '150');
    const result = await panel();
    await waitFor(() => expect(within(result).getByText(/\(0,5% de 158,7 lb = 0,8 lb por semana\)$/)).toBeTruthy());
    await click('Usar esta meta');
    await waitFor(() => expect(h.calls.writeSuggestionHealth).toHaveBeenCalled());
    // 150 lb kept as 68,04 kg (two decimals, RN-IDF-MEMBRO-019); the default name uses the typed unit.
    expect(h.calls.writeSuggestionHealth.mock.calls[0]![2]).toEqual({ weightGoal: { initialKg: 72, targetKg: 68.04, title: 'Chegar a 150 lb' } });
  });

  it('[RF-ALI-MACRO-010] Sem escolha de unidades, em pt-BR, continua em kg', async () => {
    await renderFoods('/diary/targets/suggest', { state: marina() });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    expect(screen.getByLabelText(/^Peso alvo \(kg\)/)).toBeTruthy();
  });

  it('[RF-ALI-MACRO-010] a preferência que chega com a tela aberta limpa o peso digitado em kg', async () => {
    await renderFoods('/diary/targets/suggest', { state: marina() });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    type(/^Peso alvo/, '68');
    await act(() => useUnits());
    expect((screen.getByLabelText(/^Peso alvo \(lb\)/) as HTMLInputElement).value).toBe('');
  });

  it('[RF-ALI-MACRO-012] Aviso de peso mudou em lb', async () => {
    await useUnits();
    await renderFoods('/diary/targets', { persona: 'staleTarget' });
    expect(await screen.findByText('Sua meta sugerida usou o peso de 20 nov (185,2 lb). Hoje o registro é 179,5 lb. Quer recalcular?')).toBeTruthy();
  });
});
