import { ConfigError, parseRuntimeConfig } from './parse.ts';
import type { FlagValue, RuntimeConfig } from './runtime-config.ts';

export interface LoadRuntimeConfigOptions {
  /** Absolute URL or absolute path, e.g. `/app/config.json`. Do not use a relative one: it depends on the current route. */
  readonly url: string;
  readonly fetch?: typeof globalThis.fetch;
  readonly signal?: AbortSignal;
}

/** Fetches config.json without cache (it is `no-cache` on CloudFront and changes without a rebuild) and validates it. */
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
    throw new ConfigError([`${options.url} is not JSON`]);
  }
  return parseRuntimeConfig(json);
}

export function getFlag<T extends FlagValue>(config: Pick<RuntimeConfig, 'flags'>, key: string, fallback: T): T {
  const value = config.flags[key];
  return typeof value === typeof fallback ? (value as T) : fallback;
}

export const isFlagEnabled = (config: Pick<RuntimeConfig, 'flags'>, key: string): boolean => getFlag(config, key, false);
