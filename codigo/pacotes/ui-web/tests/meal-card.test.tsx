// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MealCard } from '../src/index.ts';

afterEach(cleanup);

describe('MealCard', () => {
  it('meal, recipe, kcal, macro bar and the servings of each member', () => {
    render(
      <MealCard
        time="Almoço"
        name="Frango ao curry com arroz"
        kcal="620 kcal por porção"
        macros={[
          { kind: 'proteina', label: 'Proteína 28%', grams: 43 },
          { kind: 'carboidrato', label: 'Carboidrato 42%', grams: 65 },
          { kind: 'gordura', label: 'Gordura 30%', grams: 19 },
        ]}
        macrosLabel="Proteína 28%, carboidrato 42%, gordura 30%"
        servings={[
          { name: 'Guilherme', servings: '1,5', tone: 1, label: 'Guilherme, 1,5 porção' },
          { name: 'Lia', servings: '1', tone: 4 },
        ]}
        action={<button type="button" className="mfp-icon-button mfp-meal-card__action" aria-label="Ajustar o almoço" />}
      />,
    );
    const card = screen.getByRole('article');
    expect(card.className).toBe('mfp-card mfp-meal-card');
    expect(screen.getByRole('heading', { name: 'Frango ao curry com arroz' }).className).toBe('mfp-meal-card__name');
    expect(screen.getByRole('img', { name: 'Proteína 28%, carboidrato 42%, gordura 30%' }).children).toHaveLength(3);
    expect(card.querySelector('.mfp-macro-legend')).toBeNull();
    expect(screen.getByLabelText('Guilherme, 1,5 porção').textContent).toBe('G1,5');
    expect(screen.getByRole('button', { name: 'Ajustar o almoço' })).toBeTruthy();
  });

  it('read-only recipe variant: no action, no servings, legend on demand', () => {
    render(<MealCard time="Jantar" name="Omelete" kcal="410 kcal por porção" macros={[{ kind: 'proteina', label: 'Proteína', grams: 27 }]} legend />);
    const card = screen.getByRole('article');
    expect(card.querySelector('.mfp-meal-card__servings')).toBeNull();
    expect(card.querySelector('.mfp-macro-legend')).not.toBeNull();
    expect(card.querySelector('button')).toBeNull();
  });
});
