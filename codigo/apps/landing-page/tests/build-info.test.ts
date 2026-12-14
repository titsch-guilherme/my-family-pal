// @vitest-environment jsdom
// Mode and version baked into the build (cr01 LND-007, LND-015).
import { parseRuntimeConfig } from '@mfp/web-config';
import { afterEach, describe, expect, it, vi } from 'vitest';

const config = (flags: Record<string, unknown>) =>
  parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags });

async function load() {
  vi.resetModules();
  const [build, settings, server] = await Promise.all([import('../src/app/build-info.ts'), import('../src/app/settings.ts'), import('../src/entry-server.tsx')]);
  return { ...build, ...settings, ...server };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('build mode and version', () => {
  it('[RF-LND-ESPERA-006] a launch build pre-renders the store call, not the waitlist form', async () => {
    vi.stubEnv('VITE_LANDING_MODE', 'launch');
    const { BUILD_MODE, DEFAULT_SETTINGS, settingsFromConfig, renderPage, PAGES } = await load();
    expect(BUILD_MODE).toBe('launch');
    expect(DEFAULT_SETTINGS.mode).toBe('launch');
    // Without the flag the build's mode stays; the flag still wins.
    expect(settingsFromConfig(config({})).mode).toBe('launch');
    expect(settingsFromConfig(config({ 'landing.mode': 'waitlist' })).mode).toBe('waitlist');
    const home = renderPage(PAGES.find((page) => page.id === 'home' && page.locale === 'en-US')!);
    expect(home).not.toContain('data-waitlist-form');
    expect(home).toContain('Use in your browser');
  });

  it('[RF-LND-ESPERA-001] the default build stays in waitlist mode', async () => {
    const { BUILD_MODE, settingsFromConfig, renderPage, PAGES } = await load();
    expect(BUILD_MODE).toBe('waitlist');
    expect(settingsFromConfig(config({})).mode).toBe('waitlist');
    expect(settingsFromConfig(config({ 'landing.mode': 'launch' })).mode).toBe('launch');
    expect(renderPage(PAGES.find((page) => page.id === 'home' && page.locale === 'en-US')!)).toContain('data-waitlist-form');
  });

  it('RUM gets the build version, never a fixed "dev"', async () => {
    vi.stubEnv('VITE_APP_VERSION', 'abc123def456');
    expect((await load()).BUILD_VERSION).toBe('abc123def456');
    vi.stubEnv('VITE_APP_VERSION', '');
    expect((await load()).BUILD_VERSION).toBe('local');
  });
});
