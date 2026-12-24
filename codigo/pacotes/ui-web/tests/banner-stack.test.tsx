// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BannerStack } from '../src/index.ts';

afterEach(cleanup);

function Example({ titles, onEmptied }: { readonly titles: readonly string[]; readonly onEmptied?: () => void }) {
  const [shown, setShown] = useState(titles);
  return (
    <BannerStack
      items={shown.map((title) => ({ key: title, title }))}
      closeLabel="Fechar aviso"
      moreLabel={(n) => `Mais ${n} avisos`}
      lessLabel="Mostrar menos"
      onClose={(key) => setShown((all) => all.filter((x) => x !== key))}
      onEmptied={onEmptied}
    />
  );
}
const peeks = () => document.querySelectorAll('.mfp-banner-stack__peek').length;
const close = (i = 0) => fireEvent.click(screen.getAllByRole('button', { name: 'Fechar aviso' })[i]!);

describe('BannerStack', () => {
  it('starts collapsed with the first banner, at most two layers and the count', () => {
    render(<Example titles={['A', 'B', 'C', 'D']} />);
    expect(screen.queryByText('A')).toBeTruthy();
    expect(screen.queryByText('B')).toBeNull();
    expect(peeks()).toBe(2);
    const toggle = screen.getByRole('button', { name: 'Mais 3 avisos' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(screen.queryByText('D')).toBeTruthy();
    expect(peeks()).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar menos' }));
    expect(screen.queryByText('D')).toBeNull();
  });

  it('closing moves the focus to the banner that took its place; one left is a common banner', () => {
    const onEmptied = vi.fn();
    render(<Example titles={['A', 'B']} onEmptied={onEmptied} />);
    close();
    expect(screen.queryByText('B')).toBeTruthy();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Fechar aviso');
    expect(screen.queryByRole('button', { name: /avisos/ })).toBeNull();
    expect(peeks()).toBe(0);
    close();
    expect(document.querySelector('.mfp-banner')).toBeNull();
    expect(onEmptied).toHaveBeenCalledOnce();
  });
});
