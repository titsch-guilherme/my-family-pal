// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-010 Medidas do alimento', () => {
  it('[RF-ALI-ALIMENTO-010] C01 Escolher a medida', async () => {
    await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading('Arroz branco cozido');
    const measures = within(screen.getByRole('radiogroup', { name: 'Medidas' }));
    expect(measures.getAllByRole('radio').map((r) => r.textContent)).toEqual(['1 escumadeira90 g', '1 colher de sopa25 g', '100 g128 kcal']);
    expect(measures.getByRole('radio', { name: /1 escumadeira/ }).getAttribute('aria-checked')).toBe('true');
  });

  it('[RF-ALI-ALIMENTO-010] C03 Adicionar uma medida a um alimento da família', async () => {
    const h = await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures');
    await formReady();
    expect(screen.getByText('Medidas do Pão de queijo da vó. Gramas sempre existem.')).toBeTruthy();
    const kind = screen.getByLabelText('Medida') as HTMLSelectElement;
    kind.value = 'slice';
    kind.dispatchEvent(new Event('change', { bubbles: true }));
    type('Equivale a', '40');
    await click('Adicionar medida');
    await waitFor(() => expect(family(h.state, 'Pão de queijo da vó')!.measures).toHaveLength(3));
    expect(await screen.findByText('1 fatia')).toBeTruthy();
    expect(screen.getAllByText('40 g').length).toBeGreaterThanOrEqual(2);
  });
});
