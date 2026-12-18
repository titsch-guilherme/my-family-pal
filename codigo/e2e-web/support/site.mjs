// Fixtures of the journeys over the public pages (the landing): no test account and no test key, only the address of
// the dev environment (prod is refused, as in every journey). Nothing is intercepted: requests are only watched.
import { test as base, expect } from '@playwright/test';
import { loadSiteEnv } from './env.mjs';

export const test = base.extend({
  site: [async ({}, use) => use(loadSiteEnv()), { scope: 'worker' }],
});

export { expect };

const ANALYTICS_HOSTS = /(^|\.)(google-analytics\.com|googletagmanager\.com|doubleclick\.net|analytics\.google\.com)$/;

/** Starts watching a page and returns the live list of requests it sends to Google Analytics hosts. */
export const watchAnalytics = (page) => {
  const seen = [];
  page.on('request', (request) => {
    if (ANALYTICS_HOSTS.test(new URL(request.url()).hostname)) seen.push(request.url());
  });
  return seen;
};

/** Value of the shared consent cookie (`mfp_consent`), decoded, or null when the visitor never chose. */
export const consentCookie = async (context) => {
  const cookie = (await context.cookies()).find((c) => c.name === 'mfp_consent');
  return cookie ? decodeURIComponent(cookie.value) : null;
};

/** Names of the Google Analytics cookies (`_ga`, `_ga_<id>`) set in the context. */
export const analyticsCookies = async (context) =>
  (await context.cookies()).map((c) => c.name).filter((name) => name === '_ga' || name.startsWith('_ga_'));
