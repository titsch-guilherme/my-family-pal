import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';

/** `system` follows `prefers-color-scheme` (default behavior of tokens.css). */
export type ThemeMode = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

export interface ThemeState {
  readonly mode: ThemeMode;
  /** Esquema efetivamente aplicado. */
  readonly scheme: ColorScheme;
  setMode(mode: ThemeMode): void;
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

const subscribeScheme = (onChange: () => void) => {
  if (typeof globalThis.matchMedia !== 'function') return () => {};
  const mql = globalThis.matchMedia(DARK_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};
const systemScheme = (): ColorScheme =>
  typeof globalThis.matchMedia === 'function' && globalThis.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';

const ThemeContext = createContext<ThemeState | null>(null);

export interface ThemeProviderProps {
  /** Initial mode. Default `system`. */
  readonly defaultMode?: ThemeMode;
  /** Element that receives `data-theme` (default `document.documentElement`). */
  readonly target?: HTMLElement;
  readonly onModeChange?: (mode: ThemeMode) => void;
  readonly children?: ReactNode;
}

/**
 * Applies the theme through the tokens.css variables: in `system` it removes `data-theme` (the
 * `prefers-color-scheme` media query applies); in `light`/`dark` it sets `data-theme`. Does not persist the choice.
 */
export function ThemeProvider(props: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(props.defaultMode ?? 'system');
  const system = useSyncExternalStore(subscribeScheme, systemScheme, () => 'light' as const);
  const { target, onModeChange } = props;

  useEffect(() => {
    const el = target ?? globalThis.document?.documentElement;
    if (!el) return;
    if (mode === 'system') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', mode);
  }, [mode, target]);

  const value = useMemo<ThemeState>(
    () => ({
      mode,
      scheme: mode === 'system' ? system : mode,
      setMode(next) {
        setModeState(next);
        onModeChange?.(next);
      },
    }),
    [mode, system, onModeChange],
  );
  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme fora de <ThemeProvider>.');
  return value;
}
