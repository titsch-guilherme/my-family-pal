import { describe, expect, it } from 'vitest';
import { isReservedPath, legalHref, localeFromPath, localizePath, preferredLocale, unlocalizePath, webAppEntry } from '../src/index.ts';

describe('site locale', () => {
  it('reads the language from the prefix and keeps the English slug', () => {
    expect(localeFromPath('/')).toBe('en-US');
    expect(localeFromPath('/features/')).toBe('en-US');
    expect(localeFromPath('/pt-br/')).toBe('pt-BR');
    expect(localeFromPath('/pt-br')).toBe('pt-BR');
    expect(localeFromPath('/pt-brx/')).toBe('en-US');
    expect(unlocalizePath('/pt-br/features/')).toBe('/features/');
    expect(unlocalizePath('/pt-br')).toBe('/');
    expect(localizePath('/features/', 'pt-BR')).toBe('/pt-br/features/');
    expect(localizePath('/pt-br/privacy/', 'en-US')).toBe('/privacy/');
    expect(localizePath('/', 'pt-BR')).toBe('/pt-br/');
  });

  it('reserved prefixes have no language version', () => {
    for (const path of ['/app', '/app/home', '/api/x', '/agent/y', '/invite/abc', '/.well-known/assetlinks.json']) {
      expect(isReservedPath(path)).toBe(true);
      expect(localizePath(path, 'pt-BR')).toBe(path);
    }
    expect(isReservedPath('/apple/')).toBe(false);
  });

  it('only Portuguese browsers get the pt-BR suggestion; anything else is en-US', () => {
    expect(preferredLocale(['pt-BR', 'en'])).toBe('pt-BR');
    expect(preferredLocale(['pt'])).toBe('pt-BR');
    expect(preferredLocale(['pt-PT'])).toBe('pt-BR');
    expect(preferredLocale(['es-ES', 'pt-BR'])).toBe('en-US');
    expect(preferredLocale([])).toBe('en-US');
    expect(webAppEntry('pt-BR')).toBe('/app/?lang=pt-BR');
  });

  it('[RF-LND-LEGAL-005] C01 legal pages keep their own address in each language', () => {
    expect(legalHref('privacy', 'en-US')).toBe('/privacy/');
    expect(legalHref('terms', 'pt-BR')).toBe('/pt-br/terms/');
    expect(legalHref('delete-account', 'pt-BR')).toBe('/pt-br/delete-account/');
    expect(legalHref('privacy', 'pt-BR', 'dependents')).toBe('/pt-br/privacy/#dependents');
  });
});
