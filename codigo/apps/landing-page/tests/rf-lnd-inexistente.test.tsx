// @vitest-environment jsdom
// Página não encontrada (RF-LND-INEXISTENTE-001/-002).
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { buildHead, buildSitemap } from '../scripts/seo.ts';
import { PAGES } from '../src/app/pages.tsx';
import { renderSite } from './helpers.tsx';

afterEach(cleanup);

describe('RF-LND-INEXISTENTE', () => {
  it('[RF-LND-INEXISTENTE-001] Endereço inexistente', async () => {
    await renderSite('/does-not-exist');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('This page isn’t here.');
    expect(screen.getByRole('link', { name: 'Home page' }).getAttribute('href')).toBe('/');
    expect(screen.getByText(/Invite links start with my-family-pal.com\/invite\//)).toBeTruthy();
  });

  it('[RF-LND-INEXISTENTE-001] Idioma do 404', async () => {
    await renderSite('/pt-br/nao-existe');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Esta página não está aqui.');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('[RF-LND-INEXISTENTE-001] Não indexar', () => {
    const notFound = PAGES.filter((p) => p.id === 'not-found');
    expect(notFound).toHaveLength(2);
    for (const page of notFound) {
      expect(buildHead(page)).toContain('noindex');
      expect(buildSitemap([page])).not.toContain('<loc>');
    }
  });

  it('[RF-LND-INEXISTENTE-002] Link de convite', async () => {
    await renderSite('/invite/abcDEF1234567890_-xyz');
    expect(screen.getByRole('heading', { level: 1 }).textContent).not.toMatch(/404|não está aqui|isn’t here/);
  });

  it('[RF-LND-INEXISTENTE-002] Endereço do app', () => {
    // /app, /api, /agent and /.well-known are served by their own origins (CloudFront): no landing page for them.
    const routes = PAGES.map((p) => p.route);
    for (const reserved of ['/app', '/api', '/agent', '/.well-known']) expect(routes.some((r) => r.startsWith(reserved))).toBe(false);
  });
});
