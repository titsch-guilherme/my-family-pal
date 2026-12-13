// @vitest-environment jsdom
// Landing-page requirements whose other end is the web-app: the shared cookie choice, the language passed by
// "Entrar"/"Usar no navegador", the /app/ entry and the web-app's own routes (RF-LND-COOKIES-005, RF-LND-IDIOMA-005,
// RF-LND-INICIO-001/-003, RF-LND-LEGAL-004, RF-LND-INEXISTENTE-002).
import { CONSENT_COOKIE, CONSENT_MAX_AGE_SECONDS, createCookieConsentStore, PURPOSES_VERSION, serializeChoice } from '@mfp/web-consent';
import { DEFAULT_BASE_PATH, LANGUAGE_COOKIE, webAppEntry } from '@mfp/web-navigation';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/app/App.tsx';
import { RemoteRegistryProvider } from '../src/remotes/remote-context.tsx';
import { createRemoteRegistry } from '../src/remotes/remote-registry.ts';
import { ConsentNotice } from '../src/site/ConsentNotice.tsx';
import { applyInitialLanguage, resolveInitialLanguage } from '../src/site/initial-language.ts';

afterEach(cleanup);

const NOW = new Date('2026-12-09T12:00:00.000Z');
const DAY = 24 * 60 * 60 * 1000;

/** `document.cookie`-like jar: writes append name=value, reads give `a=1; b=2`. */
function cookieJar(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    get cookie() {
      return [...values].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('; ');
    },
    set cookie(line: string) {
      const pair = line.split(';')[0] ?? '';
      const index = pair.indexOf('=');
      values.set(pair.slice(0, index).trim(), decodeURIComponent(pair.slice(index + 1)));
    },
  };
}

const landingChoice = (status: 'accepted' | 'rejected', daysAgo: number, purposesVersion = PURPOSES_VERSION) =>
  serializeChoice({ status, decidedAt: new Date(NOW.getTime() - daysAgo * DAY).toISOString(), purposesVersion });

function renderNotice(jar: ReturnType<typeof cookieJar>, locale: 'pt-BR' | 'en-US' = 'pt-BR') {
  const store = createCookieConsentStore(jar, { secure: true, now: () => NOW });
  render(<ConsentNotice store={store} locale={locale} now={() => NOW} />);
}

describe('RF-LND-COOKIES-005 Escolha lembrada e renovada', () => {
  it('[RF-LND-COOKIES-005] C01 Escolha lembrada: escolha recente não pergunta de novo', () => {
    renderNotice(cookieJar({ [CONSENT_COOKIE]: landingChoice('rejected', 30) }));
    expect(screen.queryByRole('region', { name: 'Consentimento de cookies' })).toBeNull();
  });

  it('[RF-LND-COOKIES-005] C02 Renovação: mais de 12 meses ou finalidades novas mostram o aviso', () => {
    renderNotice(cookieJar({ [CONSENT_COOKIE]: landingChoice('accepted', CONSENT_MAX_AGE_SECONDS / 86400 + 1) }));
    expect(screen.getByRole('region', { name: 'Consentimento de cookies' })).toBeTruthy();
    cleanup();
    renderNotice(cookieJar({ [CONSENT_COOKIE]: landingChoice('accepted', 10, PURPOSES_VERSION + 1) }));
    expect(screen.getByRole('region', { name: 'Consentimento de cookies' })).toBeTruthy();
  });

  it('[RF-LND-COOKIES-005] C03 Mesma escolha no web-app: lê e grava o mesmo cookie da landing', () => {
    renderNotice(cookieJar({ [CONSENT_COOKIE]: landingChoice('accepted', 2) }));
    expect(screen.queryByRole('region', { name: 'Consentimento de cookies' })).toBeNull();
    cleanup();
    const jar = cookieJar();
    renderNotice(jar);
    expect(screen.getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe('/pt-br/privacy/#cookies');
    fireEvent.click(screen.getByRole('button', { name: 'Recusar' }));
    expect(screen.queryByRole('region', { name: 'Consentimento de cookies' })).toBeNull();
    expect(jar.values.get(CONSENT_COOKIE)).toBe(landingChoice('rejected', 0));
  });

  it('customizing saves only what the person turned on; analytics starts off', () => {
    const jar = cookieJar();
    renderNotice(jar, 'en-US');
    fireEvent.click(screen.getByRole('button', { name: 'Customize' }));
    const analytics = screen.getByRole('checkbox', { name: /Analytics/ }) as HTMLInputElement;
    expect(analytics.checked).toBe(false);
    fireEvent.click(analytics);
    fireEvent.click(screen.getByRole('button', { name: 'Save choices' }));
    expect(jar.values.get(CONSENT_COOKIE)).toBe(landingChoice('accepted', 0));
  });
});

describe('RF-LND-IDIOMA-005 Idioma levado ao app', () => {
  it('[RF-LND-IDIOMA-005] C01 Usar no navegador em pt-BR: ?lang=pt-BR abre o web-app em pt-BR e fica guardado', () => {
    const jar = cookieJar();
    expect(webAppEntry('pt-BR')).toBe('/app/?lang=pt-BR');
    expect(resolveInitialLanguage({ search: '?lang=pt-BR', jar, languages: ['en-US'], secure: true })).toBe('pt-BR');
    expect(jar.values.get(LANGUAGE_COOKIE)).toBe('pt-BR');
    // Reloading without ?lang= keeps the choice, even with the browser in English.
    expect(resolveInitialLanguage({ search: '', jar, languages: ['en-US'], secure: true })).toBe('pt-BR');
  });

  it('unknown ?lang= value is ignored; with nothing, the browser language applies', () => {
    const jar = cookieJar();
    expect(resolveInitialLanguage({ search: '?lang=fr-FR', jar, languages: ['pt-BR'], secure: false })).toBe('pt-BR');
    expect(jar.values.has(LANGUAGE_COOKIE)).toBe(false);
    expect(resolveInitialLanguage({ search: '', jar, languages: ['de-DE'], secure: false })).toBe('en-US');
  });

  it('aplica o idioma inicial ao <html lang>', () => {
    window.history.replaceState(null, '', '/app/?lang=pt-BR');
    expect(applyInitialLanguage(document, navigator)).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });
});

function renderRoutes(path: string) {
  const registry = createRemoteRegistry({ loader: { load: async () => undefined }, configured: [] });
  render(
    <RemoteRegistryProvider registry={registry}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </RemoteRegistryProvider>,
  );
}

describe('web-app entry at /app/', () => {
  it('[RF-LND-INICIO-001] C03/C04 [RF-LND-INICIO-003] C05 [RF-LND-LEGAL-004] C02 the web-app serves at /app/ of the same environment', () => {
    // The address is relative to the origin: my-family-pal.com/app/ in prod and dev.my-family-pal.com/app/ in dev.
    expect(DEFAULT_BASE_PATH).toBe('/app/');
    expect(webAppEntry('en-US')).toBe('/app/?lang=en-US');
  });

  it('[RF-LND-INEXISTENTE-002] C02 Endereço do app: rota inexistente em /app/ é tratada pelo próprio web-app', async () => {
    renderRoutes('/qualquer-coisa');
    expect(await screen.findByText('Página não encontrada')).toBeTruthy();
    expect(screen.getByText('Confira o endereço ou volte ao início.')).toBeTruthy();
  });
});
