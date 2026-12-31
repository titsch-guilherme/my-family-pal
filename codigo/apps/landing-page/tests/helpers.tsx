// Renders the whole landing (App + Providers) at one address, with controllable settings, consent and waitlist.

import { createMemoryConsentStore, type Analytics, type ConsentChoice } from '@mfp/web-consent';
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from '../src/app/App.tsx';
import { Providers } from '../src/app/Providers.tsx';
import type { LandingRuntime } from '../src/app/runtime.ts';
import { DEFAULT_SETTINGS, type LandingSettings } from '../src/app/settings.ts';
import type { WaitlistGateway } from '../src/modules/waitlist/index.ts';
import { createFakeWaitlistGateway } from '../src/modules/waitlist/local.ts';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

export interface FakeAnalytics extends Analytics {
  readonly calls: string[];
}

export function createFakeAnalytics(): FakeAnalytics {
  const calls: string[] = [];
  let enabled = false;
  return {
    calls,
    get enabled() {
      return enabled;
    },
    enable() {
      enabled = true;
      calls.push('enable');
    },
    disable() {
      enabled = false;
      calls.push('disable');
    },
    pageView(path) {
      if (enabled) calls.push(`page_view ${path}`);
    },
    event(name, params) {
      if (enabled) calls.push(`${name} ${JSON.stringify(params ?? {})}`);
    },
  };
}

export interface RenderOptions {
  readonly settings?: Partial<LandingSettings>;
  readonly consent?: ConsentChoice | null;
  readonly waitlist?: WaitlistGateway;
  readonly analytics?: FakeAnalytics;
  readonly now?: Date;
  readonly onPageView?: (path: string) => void;
}

export async function renderSite(path: string, options: RenderOptions = {}) {
  const analytics = options.analytics ?? createFakeAnalytics();
  const consentStore = createMemoryConsentStore(options.consent ?? null, () => options.now ?? new Date());
  const waitlist = options.waitlist ?? createFakeWaitlistGateway();
  const runtime: LandingRuntime = {
    telemetry: { event() {}, error() {}, pageView: (path) => options.onPageView?.(path), measure() {} },
    http: { request: () => new Promise(() => undefined) },
    settings: Promise.resolve({ ...DEFAULT_SETTINGS, ...options.settings }),
    consentStore,
    analytics,
    waitlist,
  };
  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(
      <Providers runtime={runtime}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </Providers>,
    );
  });
  return { view, analytics, consentStore, waitlist };
}

/** Sets `navigator.userAgent` / `navigator.languages` for one test. */
export function stubNavigator({ userAgent, languages }: { readonly userAgent?: string; readonly languages?: readonly string[] }) {
  if (userAgent) vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  if (languages) {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages as string[]);
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(languages[0]!);
  }
}

export function clearCookies() {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
}

export const UA = {
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1',
  desktop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15',
} as const;
