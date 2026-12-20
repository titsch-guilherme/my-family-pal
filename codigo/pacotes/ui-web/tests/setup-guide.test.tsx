// @vitest-environment jsdom
// SetupGuide of the design system (RF-ALI-CARDAPIO-013, component in 3-aprovado/SetupGuide).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SetupGuide } from '../src/index.ts';

afterEach(cleanup);

describe('SetupGuide', () => {
  it('[RF-ALI-CARDAPIO-013] C01 shows the progress and puts the done steps at the end', () => {
    render(
      <SetupGuide
        overline="Primeiros passos"
        title="Prepare o primeiro cardápio"
        progressLabel="Progresso do guia"
        progressText={(d, n) => `${d} de ${n} passos feitos`}
        doneText="Feito. "
        steps={[
          { key: 'a', title: 'Meta de cada adulto', meta: '1 de 2 adultos', done: false, action: <button type="button">Calcular</button> },
          { key: 'b', title: 'Receitas de almoço e jantar', meta: '3 de 3 receitas', done: true, action: <button type="button">Adicionar</button> },
          { key: 'c', title: 'Receitas de lanche', meta: '0 de 2 receitas', done: false },
        ]}
      />,
    );
    const guide = screen.getByRole('region', { name: 'Prepare o primeiro cardápio' });
    expect(within(guide).getByRole('progressbar').getAttribute('aria-valuetext')).toBe('1 de 3 passos feitos');
    const items = within(guide).getAllByRole('listitem');
    expect(items.map((li) => li.querySelector('.mfp-setup-guide__title')?.textContent)).toEqual(['Meta de cada adulto', 'Receitas de lanche', 'Receitas de almoço e jantar']);
    expect(items[0]!.className).toContain('mfp-setup-guide__step--current');
    // A done step has no action and says so in text.
    expect(within(items[2]!).queryByRole('button')).toBeNull();
    expect(items[2]!.textContent).toContain('Feito. 3 de 3 receitas');
  });
});
