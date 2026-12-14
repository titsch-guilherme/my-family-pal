// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const facts = () => [...document.querySelectorAll('.mfp-nutrition-facts dt')].map((dt) => `${dt.className || '-'}:${dt.textContent}`);

describe('RF-ALI-ALIMENTO-013 Nutrientes do alimento', () => {
  it('[RF-ALI-ALIMENTO-013] C01 Detalhe com nutrientes', async () => {
    await renderFoods('/foods/alimento-iogurte-natural-integral');
    await heading('Iogurte natural integral');
    expect(facts()).toEqual([
      'is-core:Calorias',
      'is-core:Carboidrato',
      'is-child:Fibras',
      'is-child:Açúcares',
      'is-core:Proteína',
      'is-core:Gordura',
      'is-child:Gordura saturada',
      'is-child:Gordura insaturada',
      '-:Colesterol',
      '-:Sódio',
      '-:Potássio',
    ]);
  });

  it('[RF-ALI-ALIMENTO-013] C02 Nutriente não informado', async () => {
    await renderFoods('/foods/alimento-pao-de-queijo-da-vo');
    await heading('Pão de queijo da vó');
    expect(facts()).toEqual(['is-core:Calorias', 'is-core:Carboidrato', 'is-core:Proteína', 'is-core:Gordura']);
    expect(screen.queryByText('Sódio')).toBeNull();
    expect(screen.getByText('Outros nutrientes não informados.')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-013] C03 Cadastrar nutrientes opcionais', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    expect(screen.getByText('Outros nutrientes (opcional)')).toBeTruthy();
    type('Nome', 'Pão integral da feira');
    type('Proteína', '9');
    type('Carboidrato', '45');
    type('Gordura', '4');
    type(/Fibras/, '6,5');
    type(/Sódio/, '420');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Pão integral da feira')?.nutrientsPer100).toEqual({ fiber: 6.5, sodium: 420 }));
  });
});
