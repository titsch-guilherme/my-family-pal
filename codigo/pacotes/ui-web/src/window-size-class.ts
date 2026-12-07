import { useSyncExternalStore } from 'react';

/** Classes de largura de janela do Material 3 (ADR-0028; tokens `breakpoint.*`). */
export type WindowSizeClass = 'compact' | 'medium' | 'expanded' | 'large' | 'xlarge';

export const WINDOW_SIZE_BREAKPOINTS: Readonly<Record<WindowSizeClass, number>> = {
  compact: 0,
  medium: 600,
  expanded: 840,
  large: 1200,
  xlarge: 1600,
};

export function getWindowSizeClass(width: number): WindowSizeClass {
  if (width >= WINDOW_SIZE_BREAKPOINTS.xlarge) return 'xlarge';
  if (width >= WINDOW_SIZE_BREAKPOINTS.large) return 'large';
  if (width >= WINDOW_SIZE_BREAKPOINTS.expanded) return 'expanded';
  if (width >= WINDOW_SIZE_BREAKPOINTS.medium) return 'medium';
  return 'compact';
}

const subscribe = (onChange: () => void) => {
  globalThis.addEventListener?.('resize', onChange);
  return () => globalThis.removeEventListener?.('resize', onChange);
};
const current = (): WindowSizeClass => getWindowSizeClass(globalThis.innerWidth ?? 0);

/** Classe de largura atual da janela; re-renderiza só quando a classe muda. */
export function useWindowSizeClass(): WindowSizeClass {
  return useSyncExternalStore(subscribe, current, () => 'compact');
}
