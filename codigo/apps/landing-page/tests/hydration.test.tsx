// @vitest-environment jsdom
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App.tsx';
import { Providers } from '../src/app/Providers.tsx';
import type { LandingRuntime } from '../src/app/runtime.ts';
import { DEFAULT_SETTINGS } from '../src/app/settings.ts';
import { PAGES, renderPage } from '../src/entry-server.tsx';
import { createMemoryConsentStore, noopAnalytics } from '@mfp/web-consent';

const runtime: LandingRuntime = {
  telemetry: { event() {}, error() {}, pageView() {}, measure() {} },
  http: { request: () => new Promise(() => undefined) },
  settings: Promise.resolve(DEFAULT_SETTINGS),
  consentStore: createMemoryConsentStore(null),
  analytics: noopAnalytics,
  waitlist: { join: () => new Promise(() => undefined), confirm: () => new Promise(() => undefined), leave: () => new Promise(() => undefined) },
};

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => vi.restoreAllMocks());

describe('hidratação do HTML pré-renderizado', () => {
  it.each(PAGES.filter((p) => p.prerender !== null).map((p) => [p.prerender!]))('%s hidrata sem divergência', async (route) => {
    const page = PAGES.find((p) => p.prerender === route)!;
    // O shell do convite é servido em /invite/<token>; as demais páginas, no próprio caminho.
    window.history.pushState({}, '', route === '/invite/' ? '/invite/abcDEF1234567890_-xyz' : route);
    document.body.innerHTML = `<div id="root">${renderPage(page)}</div>`;
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await act(async () => {
      hydrateRoot(
        document.getElementById('root')!,
        <Providers runtime={runtime}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </Providers>,
        { onRecoverableError: (e) => errors(e) },
      );
    });
    expect(errors).not.toHaveBeenCalled();
  });
});
