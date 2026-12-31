// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DestinationSectionNav, DestinationSectionsProvider } from '../src/react/index.tsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const NAMES = ['Diário', 'Cardápio', 'Receitas', 'Alimentos'];

/** Four sections of 100 px each in a track of the given width. */
const show = (current: string, track: number) => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const at = NAMES.indexOf(this.textContent ?? '');
    return at < 0 ? new DOMRect(0, 0, track, 48) : new DOMRect(4 + at * 100, 4, 100, 40);
  });
  render(
    <DestinationSectionsProvider value={{ label: 'Seções', sections: NAMES.map((label) => ({ id: label, label, to: `/${label}`, current: label === current })) }}>
      <MemoryRouter>
        <DestinationSectionNav />
      </MemoryRouter>
    </DestinationSectionsProvider>,
  );
  return screen.getByRole('navigation', { name: 'Seções' }).scrollLeft;
};

describe('RNF-USAB-005 Seções com letra grande', () => {
  it('a última seção começa à vista quando a trilha não cabe', () => {
    expect(show('Alimentos', 200)).toBe(208);
  });

  it('a trilha não rola quando a seção atual já está à vista', () => {
    expect(show('Cardápio', 210)).toBe(0);
    cleanup();
    expect(show('Alimentos', 408)).toBe(0);
  });
});
