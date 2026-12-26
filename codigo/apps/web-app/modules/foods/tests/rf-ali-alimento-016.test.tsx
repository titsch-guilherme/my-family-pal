// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-016 Cadastrar pela porção do rótulo', () => {
  it('[RF-ALI-ALIMENTO-016] C01 Valores por porção', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Biscoito de aveia');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    type('Porção do rótulo', '30');
    type(/Nome da porção/, '3 biscoitos');
    type('Calorias', '135');
    type('Proteína', '3');
    type('Carboidrato', '20');
    type('Gordura', '5');
    expect(screen.getByText('O app guarda por 100 g (450 kcal) e cria a medida “3 biscoitos = 30 g”.')).toBeTruthy();
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Biscoito de aveia')).toBeTruthy());
    const food = family(h.state, 'Biscoito de aveia')!;
    expect(food.per100).toEqual({ kcal: 450, proteinG: 10, carbsG: 66.7, fatG: 16.7 });
    expect(food.measures[0]).toMatchObject({ kind: 'serving', name: '3 biscoitos', baseAmount: 30 });
  });

  it('[RF-ALI-ALIMENTO-016] C02 Cadastro numa página', async () => {
    // Per label serving the form asks the serving first and shows what will be stored once the values are valid.
    await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Biscoito de polvilho');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    expect(screen.getByLabelText('Porção do rótulo')).toBeTruthy();
    type('Carboidrato', '24');
    type('Proteína', '0,3');
    type('Gordura', '3,6');
    expect(screen.queryByText(/O app guarda por 100 g/)).toBeNull();
    type('Porção do rótulo', '30');
    expect(screen.getByText(/O app guarda por 100 g/)).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-016] C01 Valores por porção: porção sem quantidade não salva', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Biscoito de polvilho');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    type('Carboidrato', '24');
    type('Proteína', '0,3');
    type('Gordura', '3,6');
    await click('Salvar');
    await waitFor(() => expect(screen.getByText('Use um valor maior que 0.')).toBeTruthy());
    expect(family(h.state, 'Biscoito de polvilho')).toBeUndefined();
  });

  it('[RF-ALI-ALIMENTO-016] C03 Porção personalizada sem nome', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Biscoito de polvilho');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    type('Porção do rótulo', '40');
    type('Carboidrato', '32');
    type('Proteína', '1');
    type('Gordura', '5');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Biscoito de polvilho')).toBeTruthy());
    const measure = family(h.state, 'Biscoito de polvilho')!.measures[0]!;
    expect(measure).toMatchObject({ kind: 'serving', baseAmount: 40 });
    expect(measure.name).toBeUndefined();
  });
});
