import { createMemoryConsentStore, noopAnalytics } from '@mfp/web-consent';
import { noopTelemetry } from '@mfp/web-telemetry';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './app/App.tsx';
import { notFoundFile, PAGES, type PageDefinition } from './app/pages.tsx';
import { Providers } from './app/Providers.tsx';
import type { LandingRuntime } from './app/runtime.ts';
import { DEFAULT_SETTINGS } from './app/settings.ts';

// No effect runs in the static render: the HTTP port, consent store and analytics are never really used.
const staticRuntime: LandingRuntime = {
  telemetry: noopTelemetry,
  http: {
    request() {
      return Promise.reject(new Error('no network while pre-rendering'));
    },
  },
  settings: Promise.resolve(DEFAULT_SETTINGS),
  consentStore: createMemoryConsentStore(null, () => new Date(0)),
  analytics: noopAnalytics,
  waitlist: {
    join: () => Promise.reject(new Error('no network while pre-rendering')),
    confirm: () => Promise.reject(new Error('no network while pre-rendering')),
    leave: () => Promise.reject(new Error('no network while pre-rendering')),
  },
};

export type { PageDefinition };
export { notFoundFile, PAGES };

/** Body (`#root`) of one page, at its static location. */
export function renderPage(page: PageDefinition): string {
  return renderToString(
    <Providers runtime={staticRuntime}>
      <StaticRouter location={page.staticLocation}>
        <App />
      </StaticRouter>
    </Providers>,
  );
}
