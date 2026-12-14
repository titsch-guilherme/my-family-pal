// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-012 Nutrientes do dia', () => {
  it('[RF-ALI-DIARIO-012] C01 Nutrientes somados', async () => {
    await renderFoods('/diary');
    fireEvent.click(await screen.findByRole('button', { name: 'Mais ações' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Nutrientes de hoje' }));
    expect(await screen.findByRole('heading', { name: 'Nutrientes de hoje', level: 2 })).toBeTruthy();
    const labels = [...document.querySelectorAll('.mfp-nutrition-facts dt')].map((el) => el.textContent);
    expect(labels.slice(0, 2)).toEqual(['Calorias', 'Carboidrato']);
    expect(labels.some((l) => l?.startsWith('Fibra'))).toBe(true);
    expect(screen.getByText('Valores de cada registro guardados na hora de registrar.')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial', async () => {
    await renderFoods('/diary/nutrients');
    expect(await screen.findByText(/^\* Parcial: \d+ item sem este dado$/)).toBeTruthy();
    expect([...document.querySelectorAll('.mfp-nutrition-facts dt')].some((el) => el.textContent?.endsWith('*'))).toBe(true);
  });
});
