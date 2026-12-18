// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-011 Diário de outro membro (adulto e dependente)', () => {
  it('[RF-ALI-DIARIO-011] C01 Responsável registra para o dependente', async () => {
    const state = createFakeFoodsState();
    const h = await renderFoods('/diary/add?member=lia&meal=lunch', { state });
    fireEvent.click(await screen.findByRole('button', { name: 'Calorias rápidas' }));
    fireEvent.change(screen.getByRole('textbox', { name: /^Calorias/ }), { target: { value: '300' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ memberId: 'lia', meal: 'lunch' });
    const stored = state.diary.entries.find((e) => e.memberId === 'lia' && e.name === 'Calorias rápidas');
    expect(stored?.recordedBy).toBe('guilherme');
  });

  it('[RF-ALI-DIARIO-011] C01 O diário do dependente mostra quem registrou', async () => {
    await renderFoods('/diary?member=lia');
    // Prototype Diario `lia`: the overline names her, and what Marina logged says so; what the viewer logged does not.
    expect(await screen.findByText('Alimentação · Lia')).toBeTruthy();
    const snack = await meal('Lanche da tarde');
    expect(within(snack).getByText(/Marina registrou/)).toBeTruthy();
    expect(within(await meal('Café da manhã')).queryByText(/registrou/)).toBeNull();
  });

  it('[RF-ALI-DIARIO-011] C02 Adulto vê o diário de outro adulto', async () => {
    await renderFoods('/diary');
    fireEvent.click(await screen.findByRole('radio', { name: 'Marina' }));
    expect(await screen.findByText(/^Diário da Marina\./)).toBeTruthy();
    expect(within(await meal('Café da manhã')).getByText('Iogurte natural integral')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-011] C03 Dependente com conta vê só o próprio', async () => {
    await renderFoods('/diary', { persona: 'dependent' });
    await meal('Café da manhã');
    expect(screen.queryByRole('radiogroup', { name: 'De quem são os dados' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-011] C04 Outro adulto da família', async () => {
    await renderFoods('/diary');
    const chips = await screen.findByRole('radiogroup', { name: 'De quem são os dados' });
    expect(within(chips).getByRole('radio', { name: 'Lia' })).toBeTruthy();
    fireEvent.click(within(chips).getByRole('radio', { name: 'Lia' }));
    expect(await screen.findByText(/^Diário da Lia\. Todo adulto da família é responsável por ela/)).toBeTruthy();
  });
});
