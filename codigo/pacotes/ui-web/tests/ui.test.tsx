// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button, Card, EmptyState, ThemeProvider, getWindowSizeClass, useTheme } from '../src/index.ts';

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
  it('em system não fixa data-theme (vale prefers-color-scheme de tokens.css)', () => {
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
        <Card variant="filled" overline="Hoje" title="Cardápio">
          Almoço
        </Card>
        <EmptyState title="Nada aqui" body="Adicione algo" tone="saude" illustration={<svg />} />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Cardápio' }).className).toBe('mfp-card__title');
    expect(screen.getByText('Almoço').className).toBe('mfp-card__body');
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
