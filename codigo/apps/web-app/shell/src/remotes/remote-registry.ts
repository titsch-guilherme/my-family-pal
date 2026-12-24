// Remote registry: loads each module once, validates the contract, isolates failures (one remote down
// does not bring down the shell) and exposes an immutable snapshot to the UI (useSyncExternalStore).

import { MODULE_IDS, ON_DEMAND_MODULES, type ModuleId } from '@mfp/web-navigation';
import { assertFeatureModule, type FeatureModule } from '@mfp/web-navigation/react';
import { noopTelemetry, type Telemetry } from '@mfp/web-telemetry';

export type RemoteState =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly module: FeatureModule }
  | { readonly status: 'failed'; readonly reason: 'timeout' | 'load' | 'contract' }
  | { readonly status: 'unconfigured' };

export type RemoteStates = Readonly<Record<ModuleId, RemoteState>>;

/** Loading port of a remote (real adapter: Module Federation; tests: fake). */
export interface RemoteLoader {
  /** Returns the export of `./Module` (the `default` or the namespace itself). */
  load(id: ModuleId): Promise<unknown>;
}

export interface RemoteRegistry {
  getSnapshot(): RemoteStates;
  subscribe(listener: () => void): () => void;
  load(id: ModuleId): Promise<FeatureModule>;
  /** New attempt after a failure ("Tentar de novo" button). */
  retry(id: ModuleId): Promise<FeatureModule>;
  /** Loads the configured ones in parallel, except the on-demand ones, without throwing (so the navigation knows the navItems). */
  preloadAll(): Promise<void>;
}

export class RemoteLoadError extends Error {
  readonly moduleId: ModuleId;
  readonly reason: 'timeout' | 'load' | 'contract' | 'unconfigured';

  constructor(moduleId: ModuleId, reason: RemoteLoadError['reason'], cause?: unknown) {
    super(`remote ${moduleId}: ${reason}`, cause === undefined ? undefined : { cause });
    this.name = 'RemoteLoadError';
    this.moduleId = moduleId;
    this.reason = reason;
  }
}

export interface RemoteRegistryOptions {
  readonly loader: RemoteLoader;
  /** ids present in `config.remotes`. */
  readonly configured: readonly string[];
  readonly telemetry?: Telemetry;
  /** Default 10 s. */
  readonly timeoutMs?: number;
  readonly now?: () => number;
}

export function createRemoteRegistry(options: RemoteRegistryOptions): RemoteRegistry {
  const telemetry = options.telemetry ?? noopTelemetry;
  const timeoutMs = options.timeoutMs ?? 10_000;
  const now = options.now ?? (() => performance.now());
  const listeners = new Set<() => void>();
  const inflight = new Map<ModuleId, Promise<FeatureModule>>();

  let states: RemoteStates = Object.fromEntries(
    MODULE_IDS.map((id) => [id, options.configured.includes(id) ? { status: 'idle' } : { status: 'unconfigured' }]),
  ) as RemoteStates;

  const setState = (id: ModuleId, state: RemoteState) => {
    states = { ...states, [id]: state };
    for (const listener of listeners) listener();
  };

  const withTimeout = <T,>(id: ModuleId, promise: Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => reject(new RemoteLoadError(id, 'timeout')), timeoutMs);
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error: unknown) => {
          clearTimeout(timer);
          reject(error);
        },
      );
    });

  const doLoad = async (id: ModuleId): Promise<FeatureModule> => {
    if (states[id].status === 'unconfigured') throw new RemoteLoadError(id, 'unconfigured');
    const started = now();
    setState(id, { status: 'loading' });
    try {
      let exported: unknown;
      try {
        exported = await withTimeout(id, options.loader.load(id));
      } catch (error) {
        throw error instanceof RemoteLoadError ? error : new RemoteLoadError(id, 'load', error);
      }
      let module: FeatureModule;
      try {
        module = assertFeatureModule(exported, { id });
      } catch (error) {
        throw new RemoteLoadError(id, 'contract', error);
      }
      setState(id, { status: 'ready', module });
      telemetry.measure('remote.load_ms', now() - started, { moduleId: id });
      return module;
    } catch (error) {
      const reason = error instanceof RemoteLoadError && error.reason !== 'unconfigured' ? error.reason : 'load';
      setState(id, { status: 'failed', reason });
      telemetry.error(error, { moduleId: id, reason });
      inflight.delete(id);
      throw error;
    }
  };

  const load = (id: ModuleId): Promise<FeatureModule> => {
    const existing = inflight.get(id);
    if (existing) return existing;
    const promise = doLoad(id);
    inflight.set(id, promise);
    return promise;
  };

  return {
    getSnapshot: () => states,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    load,
    retry(id) {
      inflight.delete(id);
      return load(id);
    },
    async preloadAll() {
      await Promise.allSettled(options.configured.filter((id): id is ModuleId => id in states).filter((id) => !ON_DEMAND_MODULES.includes(id)).map((id) => load(id)));
    },
  };
}
