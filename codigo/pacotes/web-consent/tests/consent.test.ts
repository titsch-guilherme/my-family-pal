// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import {
  CONSENT_COOKIE,
  analyticsAllowed,
  analyticsCookieNames,
  cookieDomains,
  createCookieConsentStore,
  createGa4Analytics,
  createMemoryConsentStore,
  decide,
  isChoiceCurrent,
  parseChoice,
  readCookie,
  serializeChoice,
} from '../src/index.ts';

const NOW = new Date('2026-12-08T12:00:00.000Z');
const daysLater = (days: number) => new Date(NOW.getTime() + days * 86_400_000);

afterEach(() => {
  for (const name of document.cookie.split(';').map((p) => p.split('=')[0]!.trim()).filter(Boolean)) document.cookie = `${name}=; Path=/; Max-Age=0`;
  document.head.innerHTML = '';
});

describe('consent choice', () => {
  it('round-trips through the cookie value and rejects anything else', () => {
    const choice = decide('accepted', NOW);
    expect(parseChoice(serializeChoice(choice))).toEqual(choice);
    for (const bad of [null, '', 'accepted', '1|maybe|2026-12-08T12:00:00.000Z', '0|accepted|2026-12-08T12:00:00.000Z', '1|accepted|not-a-date', '1|accepted|2026-12-08T12:00:00.000Z|x']) {
      expect(parseChoice(bad)).toBeNull();
    }
  });

  it('[RF-LND-COOKIES-005] Renovação: the choice lasts 12 months or until the purposes change', () => {
    const choice = decide('rejected', NOW);
    expect(isChoiceCurrent(choice, daysLater(364))).toBe(true);
    expect(isChoiceCurrent(choice, daysLater(366))).toBe(false);
    expect(isChoiceCurrent(choice, NOW, 2)).toBe(false);
  });

  it('[RF-LND-COOKIES-002] Recusar: a rejection never allows analytics', () => {
    expect(analyticsAllowed(decide('rejected', NOW))).toBe(false);
  });

  it('[RF-LND-COOKIES-002] Fechar sem escolher: no choice behaves as rejected', () => {
    expect(analyticsAllowed(null)).toBe(false);
  });

  it('[RF-LND-COOKIES-002] Aceitar: only an acceptance allows analytics', () => {
    expect(analyticsAllowed(decide('accepted', NOW))).toBe(true);
  });
});

describe('cookie store', () => {
  it('[RF-LND-COOKIES-005] Mesma escolha no web-app: one first-party cookie on Path=/', () => {
    const written: string[] = [];
    const jar = { get cookie() { return `other=1; ${CONSENT_COOKIE}=${encodeURIComponent(serializeChoice(decide('accepted', NOW)))}`; }, set cookie(v: string) { written.push(v); } };
    const store = createCookieConsentStore(jar, { secure: true, now: () => NOW });
    expect(store.read()?.status).toBe('accepted');
    store.write(decide('rejected', NOW));
    expect(written[0]).toMatch(/^mfp_consent=1%7Crejected%7C2026-12-08T12%3A00%3A00\.000Z; Path=\/; Max-Age=31536000; SameSite=Lax; Secure$/);
  });

  it('an expired choice reads as no choice (the notice comes back)', () => {
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(serializeChoice(decide('accepted', NOW)))}; Path=/`;
    expect(createCookieConsentStore(document, { secure: false, now: () => daysLater(400) }).read()).toBeNull();
    expect(createCookieConsentStore(document, { secure: false, now: () => NOW }).read()?.status).toBe('accepted');
    expect(readCookie('a=1; b=%E0', 'b')).toBeNull();
  });

  it('memory store records writes', () => {
    const store = createMemoryConsentStore(null, () => NOW);
    store.write(decide('accepted', NOW));
    expect(store.read()?.status).toBe('accepted');
    expect(store.writes).toHaveLength(1);
  });
});

describe('GA4 adapter', () => {
  const env = () => ({ window: window as never, document });

  it('[RF-LND-COOKIES-003] Antes da escolha: creating the adapter loads nothing', () => {
    createGa4Analytics('G-TEST1234', env());
    expect(document.querySelectorAll('script')).toHaveLength(0);
    expect(() => createGa4Analytics('UA-1', env())).toThrow();
  });

  it('[RF-LND-COOKIES-003] Depois de aceitar: loads gtag once and sends route templates only', () => {
    const analytics = createGa4Analytics('G-TEST1234', env());
    analytics.pageView('/invite/:token');
    expect((window as { dataLayer?: unknown[] }).dataLayer ?? []).toHaveLength(0);
    analytics.enable();
    analytics.enable();
    const scripts = document.querySelectorAll('script');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]!.src).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST1234');
    analytics.pageView('/invite/:token');
    const layer = (window as unknown as { dataLayer: IArguments[] }).dataLayer.map((args) => [...args]);
    expect(layer.find((args) => args[0] === 'config')?.[2]).toMatchObject({ send_page_view: false });
    expect(layer.at(-1)).toEqual(['event', 'page_view', { page_location: `${window.location.origin}/invite/:token`, page_title: document.title }]);
  });

  it('[RF-LND-COOKIES-003] cr01 LND-001: every hit takes the route template, never the real address', () => {
    delete (window as { dataLayer?: unknown }).dataLayer;
    delete (window as { gtag?: unknown }).gtag;
    window.history.replaceState(null, '', '/invite/tok_secret_ABCDEFGHIJKLMNOP?code=1');
    const analytics = createGa4Analytics('G-TEST1234', { window: window as never, document: { referrer: 'https://my-family-pal.com/invite/tok_other_ABCDEFGHIJKL', cookie: '', title: 'Invite', createElement: (tag: 'script') => document.createElement(tag), head: document.head } });
    analytics.pageView('/invite/:token');
    analytics.enable();
    analytics.event('cta_click', { placement: 'hero' });
    const layer = (window as unknown as { dataLayer: IArguments[] }).dataLayer.map((args) => [...args]);
    const sets = layer.filter((args) => args[0] === 'set');
    expect(sets[0]?.[1]).toEqual({ page_location: `${window.location.origin}/invite/:token`, page_referrer: 'https://my-family-pal.com/', page_title: 'Invite' });
    expect(layer.find((args) => args[0] === 'config')?.[2]).toMatchObject({ page_location: `${window.location.origin}/invite/:token` });
    expect(JSON.stringify(layer)).not.toContain('tok_');
    expect(JSON.stringify(layer)).not.toContain('code=');
    window.history.replaceState(null, '', '/');
  });

  it('[RF-LND-COOKIES-004] Retirar o consentimento: stops measuring and deletes the GA cookies', () => {
    const analytics = createGa4Analytics('G-TEST1234', env());
    analytics.enable();
    document.cookie = '_ga=GA1.1.1; Path=/';
    document.cookie = '_ga_TEST1234=GS1; Path=/';
    document.cookie = 'mfp_lang=pt-BR; Path=/';
    analytics.disable();
    expect(analyticsCookieNames(document.cookie)).toEqual([]);
    expect(document.cookie).toContain('mfp_lang=pt-BR');
    expect((window as unknown as Record<string, unknown>)['ga-disable-G-TEST1234']).toBe(true);
    expect(analytics.enabled).toBe(false);
  });

  it('lists the cookie domains GA may have used', () => {
    expect(cookieDomains('dev.my-family-pal.com')).toEqual(['dev.my-family-pal.com', 'my-family-pal.com']);
    expect(cookieDomains('localhost')).toEqual([]);
  });
});
