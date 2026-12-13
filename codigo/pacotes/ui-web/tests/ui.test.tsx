// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AvatarStack, Button, Card, EmptyState, MacroBar, ProgressBar, ThemeProvider, getWindowSizeClass, useTheme } from '../src/index.ts';

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-theme');
});

function ThemeProbe() {
  const theme = useTheme();
  return (
    <button type="button" onClick={() => theme.setMode(theme.mode === 'dark' ? 'system' : 'dark')}>
      {theme.mode}:{theme.scheme}
    </button>
  );
}

describe('ThemeProvider', () => {
  it('in system does not set data-theme (prefers-color-scheme of tokens.css applies)', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(screen.getByRole('button').textContent).toBe('system:light');
  });

  it('fixa e remove data-theme ao trocar o modo', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    act(() => screen.getByRole('button').click());
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(screen.getByRole('button').textContent).toBe('dark:dark');
    act(() => screen.getByRole('button').click());
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});

describe('componentes', () => {
  it('Button aplica classes de variante/tamanho e aria-busy', () => {
    render(
      <Button variant="secondary" size="lg" block busy>
        Salvar
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Salvar' });
    expect(button.className).toBe('mfp-button mfp-button--secondary mfp-button--lg mfp-button--block');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('type')).toBe('button');
  });

  it('Card e EmptyState usam a anatomia do design system', () => {
    render(
      <>
        <Card variant="filled" overline="Hoje" title="Cardápio" body="Almoço">
          <span>Conteúdo rico</span>
        </Card>
        <EmptyState title="Nada aqui" body="Adicione algo" tone="saude" illustration={<svg />} />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Cardápio' }).className).toBe('mfp-card__title');
    expect(screen.getByText('Almoço').className).toBe('mfp-card__body');
    // Rich content goes straight in the card, as in the prototypes (without the supporting text around it).
    expect(screen.getByText('Conteúdo rico').parentElement?.className).toContain('mfp-card');
    expect(screen.getByRole('heading', { name: 'Nada aqui' }).className).toBe('mfp-empty-state__title');
    expect(document.querySelector('.mfp-empty-state__illustration--saude')).not.toBeNull();
  });
});

describe('getWindowSizeClass (ADR-0028)', () => {
  it('mapeia larguras para classes', () => {
    expect([0, 599, 600, 839, 840, 1199, 1200, 1599, 1600].map(getWindowSizeClass)).toEqual([
      'compact',
      'compact',
      'medium',
      'medium',
      'expanded',
      'expanded',
      'large',
      'large',
      'xlarge',
    ]);
  });
});

describe('[DS] componentes completados', () => {
  it('Button google shows the logo and busy swaps the icon for the indicator', () => {
    const { container, rerender } = render(<Button variant="google">Continuar com Google</Button>);
    expect(container.querySelector('.mfp-button--google .mfp-button__google-logo')).not.toBeNull();
    rerender(<Button variant="google" busy>Continuar com Google</Button>);
    expect(container.querySelector('.mfp-spinner')).not.toBeNull();
    expect(container.querySelector('.mfp-button__google-logo')).toBeNull();
  });

  it('AvatarStack has an accessible name and shows +N beyond the maximum', () => {
    const people = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id.toUpperCase() }));
    render(<AvatarStack people={people} label="A, B e mais 3" max={4} />);
    const group = screen.getByRole('img', { name: 'A, B e mais 3' });
    expect(group.querySelectorAll('.mfp-avatar')).toHaveLength(4);
    expect(group.textContent).toContain('+2');
  });

  it('MacroBar splits by proportion and describes the total', () => {
    render(
      <MacroBar
        label="Proteína 30 g, carboidrato 60 g, gordura 10 g"
        macros={[
          { kind: 'proteina', label: 'Proteína 30 g', grams: 30 },
          { kind: 'carboidrato', label: 'Carboidrato 60 g', grams: 60 },
          { kind: 'gordura', label: 'Gordura 10 g', grams: 10 },
        ]}
      />,
    );
    const bar = screen.getByRole('img', { name: /Proteína 30 g/ });
    const segs = bar.querySelectorAll<HTMLElement>('.mfp-macro-bar__seg');
    expect(segs[1]?.style.getPropertyValue('--mfp-macro-value')).toBe('60%');
  });

  it('ProgressBar shows the visible text below the bar', () => {
    render(<ProgressBar label="Proteína" value={52} caption="62 g de 120 g" captionEnd="52 %" />);
    expect(screen.getByRole('progressbar', { name: 'Proteína' }).getAttribute('aria-valuenow')).toBe('52');
    expect(screen.getByText('62 g de 120 g')).toBeTruthy();
  });

  it('interactive Card with highlight title', () => {
    const { container } = render(<Card interactive displayTitle title="Cardápio" leading={<span>x</span>} />);
    expect(container.querySelector('.mfp-card--interactive .mfp-card__header .mfp-card__title--display')).not.toBeNull();
  });
});
