// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ModuleScene, useModal } from '../src/index.ts';

afterEach(cleanup);

describe('ModuleScene', () => {
  it('keeps the same eight shapes when the scene changes, and is ignored by screen readers', () => {
    const { container, rerender } = render(<ModuleScene scene="welcome" />);
    const shapes = [...container.querySelectorAll('rect')];
    expect(shapes).toHaveLength(8);
    rerender(<ModuleScene scene="health" />);
    expect([...container.querySelectorAll('rect')]).toEqual(shapes);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('data-scene')).toBe('health');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.classList.contains('mfp-module-scene--still')).toBe(false);
  });

  it('is drawn finished when asked to stay still', () => {
    const { container } = render(<ModuleScene scene="family" still />);
    expect(container.querySelector('.mfp-module-scene--still')).toBeTruthy();
  });
});

describe('useModal with the focus on a title', () => {
  function Screen({ onClose }: { readonly onClose: () => void }) {
    const ref = useModal<HTMLDivElement>(true, onClose, false);
    return (
      <div ref={ref} role="dialog" tabIndex={-1}>
        <button type="button">first</button>
        <h1 tabIndex={-1} data-autofocus>
          title
        </h1>
        <button type="button">last</button>
      </div>
    );
  }
  it('starts at the title, keeps Tab inside and does not close with Esc when it cannot be dismissed', () => {
    const onClose = vi.fn();
    render(<Screen onClose={onClose} />);
    const title = screen.getByRole('heading');
    expect(document.activeElement).toBe(title);
    fireEvent.keyDown(title, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    screen.getByText('last').focus();
    fireEvent.keyDown(screen.getByText('last'), { key: 'Tab' });
    expect(document.activeElement).toBe(screen.getByText('first'));
    fireEvent.keyDown(screen.getByText('first'), { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText('last'));
  });
});
