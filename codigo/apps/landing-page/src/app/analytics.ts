// Analytics chosen once the environment config is known: GA4 when a measurement id exists, console in local/dev,
// otherwise nothing. Calls made before that are kept (the consent decision and the first page view).

import { createGa4Analytics, isMeasurementId, noopAnalytics, type Analytics } from '@mfp/web-consent';
import type { LandingSettings } from './settings.ts';

export function analyticsFor(settings: LandingSettings): Analytics {
  if (settings.measurementId && isMeasurementId(settings.measurementId) && typeof window !== 'undefined') {
    return createGa4Analytics(settings.measurementId, { window: window as never, document });
  }
  if (settings.consoleTelemetry) return createConsoleAnalytics();
  return noopAnalytics;
}

function createConsoleAnalytics(): Analytics {
  let enabled = false;
  const log = (...args: unknown[]) => console.info('[analytics]', ...args);
  return {
    get enabled() {
      return enabled;
    },
    enable() {
      enabled = true;
      log('enabled (GA4 would load now)');
    },
    disable() {
      enabled = false;
      log('disabled');
    },
    pageView(path) {
      if (enabled) log('page_view', path);
    },
    event(name, params) {
      if (enabled) log(name, params ?? {});
    },
  };
}

export function deferredAnalytics(target: Promise<Analytics>): Analytics {
  let inner: Analytics | null = null;
  let wanted: boolean | null = null;
  let pendingPage: string | null = null;
  void target.then((analytics) => {
    inner = analytics;
    if (wanted === true) analytics.enable();
    if (pendingPage) analytics.pageView(pendingPage);
  });
  return {
    get enabled() {
      return inner?.enabled ?? false;
    },
    enable() {
      wanted = true;
      inner?.enable();
    },
    disable() {
      wanted = false;
      inner?.disable();
    },
    pageView(path) {
      if (inner) inner.pageView(path);
      else pendingPage = path;
    },
    event(name, params) {
      inner?.event(name, params);
    },
  };
}
