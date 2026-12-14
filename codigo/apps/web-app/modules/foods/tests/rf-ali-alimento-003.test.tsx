// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { heading, renderFoods } from './harness.tsx';

afterEach(cleanup);

const factValue = (label: string) => {
  const dt = [...document.querySelectorAll('.mfp-nutrition-facts dt')].find((el) => el.textContent === label);
  return dt?.nextElementSibling?.textContent;
};

describe('RF-ALI-ALIMENTO-003 Ver detalhes do alimento', () => {
  it('[RF-ALI-ALIMENTO-003] C01 Detalhes', async () => {
    await renderFoods('/foods/alimento-iogurte-natural-integral');
    expect(await heading('Iogurte natural integral')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Informação nutricional (por 100 g)' })).toBeTruthy();
    expect(factValue('Calorias')).toBe('61 kcal');
    expect(factValue('Proteína')).toBe('3,5 g');
    expect(factValue('Carboidrato')).toBe('4,7 g');
    expect(factValue('Gordura')).toBe('2,9 g');
    // Default portion in grams, origin and barcode.
    expect(screen.getByText('1 pote · 170 g')).toBeTruthy();
    expect(document.querySelector('.mfp-nutri-note')?.textContent).toBe('Leite e derivados · catálogo base · Código de barras 7891234567895 · Verificado');
  });

  it('[RF-ALI-ALIMENTO-003] C02 Dependente com conta vinculada', async () => {
    await renderFoods('/foods/alimento-pao-de-queijo-da-vo', { persona: 'dependent' });
    expect(await heading('Pão de queijo da vó')).toBeTruthy();
    expect(screen.getByText('Informação nutricional (por 100 g)')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    cleanup();
    await renderFoods('/foods/alimento-arroz-branco-cozido', { persona: 'dependent' });
    await heading('Arroz branco cozido');
    expect(screen.queryByRole('button', { name: 'Adicionar ao catálogo da família' })).toBeNull();
    cleanup();
    await renderFoods('/foods', { persona: 'dependent' });
    await screen.findByText('Da família (3)');
    expect(screen.queryByRole('button', { name: 'Adicionar' })).toBeNull();
  });
});
