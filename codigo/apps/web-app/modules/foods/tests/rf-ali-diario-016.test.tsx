// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-016 Detalhe da refeição registrada', () => {
  it('[RF-ALI-DIARIO-016] C01 Refeição abaixo da faixa', async () => {
    await renderFoods('/diary');
    fireEvent.click(within(await meal('Lanche da tarde')).getByRole('link', { name: /Lanche da tarde/ }));
    expect(await screen.findByRole('heading', { name: 'Lanche da tarde', level: 1 })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Total da refeição' })).toBeTruthy();
    expect(screen.getByText('Abaixo da faixa')).toBeTruthy();
    expect(screen.getByText('Recomendado 110 a 330 kcal')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Distribuição das calorias' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Nutrientes da refeição' })).toBeTruthy();
    expect(screen.getByText('Maçã')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-016] C02 Ajustar a refeição', async () => {
    await renderFoods('/diary/meal/breakfast');
    fireEvent.click(await screen.findByRole('link', { name: 'Adicionar à refeição' }));
    expect(((await screen.findByLabelText('Refeição')) as HTMLSelectElement).value).toBe('breakfast');
  });

  it('[RF-ALI-DIARIO-016] C03 Sem meta de calorias', async () => {
    await renderFoods('/diary/meal/breakfast?member=lia');
    expect(await screen.findByRole('region', { name: 'Total da refeição' })).toBeTruthy();
    expect(screen.queryByText(/^Recomendado/)).toBeNull();
    expect(screen.queryByText(/da faixa$/)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Nutrientes da refeição' })).toBeTruthy();
  });
});
