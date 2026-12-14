// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-013 Faixa recomendada de calorias por refeição', () => {
  it('[RF-ALI-DIARIO-013] C01 Faixa no jantar', async () => {
    await renderFoods('/diary?member=marina');
    expect(within(await meal('Jantar')).getByText('Recomendado 450 a 630 kcal')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-013] C02 Lanche da noite desligado', async () => {
    await renderFoods('/diary?member=marina');
    expect(within(await meal('Lanche da noite')).queryByText(/^Recomendado/)).toBeNull();
    // Without the late snack, breakfast takes 25% and lunch 35% of 1.800 kcal (RN-ALI-DIARIO-004).
    expect(within(await meal('Almoço')).getByText('Recomendado 540 a 720 kcal')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-013] C03 Sem meta de calorias', async () => {
    await renderFoods('/diary?member=lia');
    await meal('Café da manhã');
    expect(screen.queryAllByText(/^Recomendado/)).toHaveLength(0);
  });
});
