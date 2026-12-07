import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';

/** `system` segue `prefers-color-scheme` (comportamento padrão de tokens.css). */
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
  /** Modo inicial. Padrão `system`. */
  readonly defaultMode?: ThemeMode;
  /** Elemento que recebe `data-theme` (padrão `document.documentElement`). */
  readonly target?: HTMLElement;
  readonly onModeChange?: (mode: ThemeMode) => void;
  readonly children?: ReactNode;
}

/**
 * Aplica o tema pelas variáveis de tokens.css: em `system` remove `data-theme` (vale a media query
 * `prefers-color-scheme`); em `light`/`dark` fixa `data-theme`. Não persiste a escolha.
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
