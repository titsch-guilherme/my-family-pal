import type { ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it, vi } from 'vitest';
import { RemoteLoadError, createRemoteRegistry, type RemoteLoader } from '../src/remotes/remote-registry.ts';

const moduleFor = (id: ModuleId): FeatureModule => ({ id, title: id, routes: [{ path: id, children: [] }], navItems: [] });

describe('createRemoteRegistry', () => {
  it('carrega, valida o contrato e guarda em cache', async () => {
    const loader: RemoteLoader = { load: vi.fn(async (id: ModuleId) => ({ default: undefined, ...moduleFor(id) })) };
    const registry = createRemoteRegistry({ loader, configured: ['home'] });
    const listener = vi.fn();
    registry.subscribe(listener);

    const [a, b] = await Promise.all([registry.load('home'), registry.load('home')]);
    expect(a).toBe(b);
    expect(loader.load).toHaveBeenCalledOnce();
    expect(registry.getSnapshot().home.status).toBe('ready');
    expect(listener).toHaveBeenCalledTimes(2); // loading → ready
  });

  it('isolates the failure of a remote and allows a new attempt', async () => {
    let fail = true;
    const telemetry = { event: vi.fn(), error: vi.fn(), pageView: vi.fn(), measure: vi.fn() };
    const loader: RemoteLoader = {
      load: async (id) => {
        if (id === 'menu' && fail) throw new Error('manifest 404');
        return moduleFor(id);
      },
    };
    const registry = createRemoteRegistry({ loader, configured: ['home', 'menu'], telemetry });
    await registry.preloadAll();

    const snapshot = registry.getSnapshot();
    expect(snapshot.home.status).toBe('ready');
    expect(snapshot.menu).toEqual({ status: 'failed', reason: 'load' });
    expect(snapshot.goals.status).toBe('unconfigured');
    expect(telemetry.error).toHaveBeenCalledWith(expect.any(RemoteLoadError), { moduleId: 'menu', reason: 'load' });

    fail = false;
    await registry.retry('menu');
    expect(registry.getSnapshot().menu.status).toBe('ready');
  });

  it('does not preload a module that is only loaded on demand (ADR-0091)', async () => {
    const load = vi.fn(async (id: ModuleId) => moduleFor(id));
    const registry = createRemoteRegistry({ loader: { load }, configured: ['home', 'onboarding'] });
    await registry.preloadAll();
    expect(load.mock.calls.map(([id]) => id)).toEqual(['home']);
    expect(registry.getSnapshot().onboarding.status).toBe('idle');
  });

  it('fails by contract when the remote exports something else', async () => {
    const registry = createRemoteRegistry({ loader: { load: async () => ({ id: 'family' }) }, configured: ['home'] });
    await expect(registry.load('home')).rejects.toMatchObject({ reason: 'contract' });
  });

  it('falha por timeout', async () => {
    vi.useFakeTimers();
    try {
      const registry = createRemoteRegistry({ loader: { load: () => new Promise(() => {}) }, configured: ['home'], timeoutMs: 50 });
      const promise = registry.load('home');
      vi.advanceTimersByTime(60);
      await expect(promise).rejects.toMatchObject({ reason: 'timeout' });
      expect(registry.getSnapshot().home).toEqual({ status: 'failed', reason: 'timeout' });
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not try to load a remote missing from config.json', async () => {
    const loader: RemoteLoader = { load: vi.fn() };
    const registry = createRemoteRegistry({ loader, configured: [] });
    await expect(registry.load('family')).rejects.toMatchObject({ reason: 'unconfigured' });
    expect(loader.load).not.toHaveBeenCalled();
  });
});
