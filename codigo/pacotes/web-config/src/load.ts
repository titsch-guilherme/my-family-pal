import { ConfigError, parseRuntimeConfig } from './parse.ts';
import type { FlagValue, RuntimeConfig } from './runtime-config.ts';

export interface LoadRuntimeConfigOptions {
  /** URL absoluta ou caminho absoluto, ex.: `/app/config.json`. Não use relativo: depende da rota atual. */
  readonly url: string;
  readonly fetch?: typeof globalThis.fetch;
  readonly signal?: AbortSignal;
}

/** Busca o config.json sem cache (ele é `no-cache` no CloudFront e muda sem rebuild) e valida. */
export async function loadRuntimeConfig(options: LoadRuntimeConfigOptions): Promise<RuntimeConfig> {
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));
  const init: RequestInit = { cache: 'no-store', credentials: 'same-origin', headers: { accept: 'application/json' } };
  if (options.signal) init.signal = options.signal;
  const response = await doFetch(options.url, init);
  if (!response.ok) throw new ConfigError([`GET ${options.url} respondeu ${response.status}`]);
  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ConfigError([`${options.url} não é JSON`]);
  }
  return parseRuntimeConfig(json);
}

export function getFlag<T extends FlagValue>(config: Pick<RuntimeConfig, 'flags'>, key: string, fallback: T): T {
  const value = config.flags[key];
  return typeof value === typeof fallback ? (value as T) : fallback;
}

export const isFlagEnabled = (config: Pick<RuntimeConfig, 'flags'>, key: string): boolean => getFlag(config, key, false);
