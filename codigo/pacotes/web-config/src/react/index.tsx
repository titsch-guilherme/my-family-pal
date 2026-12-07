import { createContext, useContext, type ReactNode } from 'react';
import { getFlag } from '../load.ts';
import type { FlagValue, RuntimeConfig } from '../runtime-config.ts';

const ConfigContext = createContext<RuntimeConfig | null>(null);

export function ConfigProvider(props: { readonly config: RuntimeConfig; readonly children?: ReactNode }) {
  return <ConfigContext.Provider value={props.config}>{props.children}</ConfigContext.Provider>;
}

export function useConfig(): RuntimeConfig {
  const config = useContext(ConfigContext);
  if (!config) throw new Error('RuntimeConfig ausente: envolva a árvore com <ConfigProvider>.');
  return config;
}

export function useFlag<T extends FlagValue>(key: string, fallback: T): T {
  return getFlag(useConfig(), key, fallback);
}
