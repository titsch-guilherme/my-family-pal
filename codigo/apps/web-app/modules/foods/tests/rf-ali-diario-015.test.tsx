// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

const openAdd = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Adicionar' }));
  return screen.findByRole('dialog', { name: 'Adicionar em' });
};

describe('RF-ALI-DIARIO-015 Adicionar pelo botão principal, escolhendo a refeição', () => {
  it('[RF-ALI-DIARIO-015] C01 Escolher a refeição', async () => {
    await renderFoods('/diary', { now: () => new Date(2026, 11, 12, 15, 30) });
    const sheet = await openAdd();
    const snack = within(sheet).getByRole('button', { name: /^Lanche da tarde/ });
    expect(within(snack).getByText('Agora', { selector: '.mfp-badge' })).toBeTruthy();
    fireEvent.click(snack);
    expect(((await screen.findByLabelText('Refeição')) as HTMLSelectElement).value).toBe('afternoon_snack');
  });

  it('[RF-ALI-DIARIO-015] C02 Lanche da noite desligado', async () => {
    await renderFoods('/diary', { now: () => new Date(2026, 11, 12, 23, 0) });
    const sheet = await openAdd();
    // The meal is still offered (records are never blocked); the window of the hour picks it.
    expect(within(within(sheet).getByRole('button', { name: /^Lanche da noite/ })).getByText('Agora', { selector: '.mfp-badge' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-015] C03 Exercício', async () => {
    await renderFoods('/diary');
    const sheet = await openAdd();
    expect(within(sheet).getByRole('button', { name: /^Exercício.*Registro rápido de treino, na área de saúde/ })).toBeTruthy();
  });
});
