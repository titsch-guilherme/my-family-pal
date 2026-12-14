// @vitest-environment jsdom
// Skeleton of the design system (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007).
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FirstLoad, SKELETON_DELAY_MS, SkeletonList, useDelayedFlag } from '../src/index.ts';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Skeleton', () => {
  it('[RF-APP-DADOS-001] C04 Carga rápida não pisca: the flag turns on only after 300 ms of loading', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ active }) => useDelayedFlag(active), { initialProps: { active: true } });
    expect(SKELETON_DELAY_MS).toBe(300);
    act(() => void vi.advanceTimersByTime(299));
    expect(result.current).toBe(false);
    act(() => void vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
    rerender({ active: false });
    expect(result.current).toBe(false);
  });

  it('[RF-APP-DADOS-001] C04 Carga rápida não pisca: data within 300 ms never draws the skeleton', () => {
    vi.useFakeTimers();
    const { rerender } = render(<FirstLoad loading skeleton={<SkeletonList label="Carregando membros" />} />);
    act(() => void vi.advanceTimersByTime(250));
    rerender(<FirstLoad loading={false} skeleton={<SkeletonList label="Carregando membros" />} />);
    act(() => void vi.advanceTimersByTime(500));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: one status with the label, the shapes hidden', () => {
    render(<SkeletonList label="Carregando membros" rows={3} chip={false} />);
    const status = screen.getByRole('status', { name: 'Carregando membros' });
    expect(status.querySelectorAll('.mfp-skeleton__row[aria-hidden="true"]')).toHaveLength(3);
    expect(status.querySelector('.mfp-skeleton__shape--chip')).toBeNull();
  });
});
