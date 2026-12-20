// @vitest-environment jsdom
// RF-ALI-ALIMENTO-011 C02 Unidade imperial on the recipe screens: ingredient amounts kept in grams show in oz
// (RN-ALI-ALIMENTO-011); the macros keep grams.
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CURRY, renderRecipes } from './harness.tsx';
import { forgetUnits, useUnits } from './units.ts';

afterEach(() => {
  cleanup();
  forgetUnits();
});

describe('RF-ALI-ALIMENTO-011 Alimento líquido em mililitros', () => {
  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a parte do ingrediente numa porção aparece em oz', async () => {
    await useUnits();
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByText('620');
    fireEvent.click(screen.getByRole('button', { name: /Peito de frango/ }));
    // 125 g are 4,4 oz.
    expect(await screen.findByText('Por porção: 4,4 oz · 206 kcal · C 0 g · P 38,8 g · G 4,5 g')).toBeTruthy();
  });
});
