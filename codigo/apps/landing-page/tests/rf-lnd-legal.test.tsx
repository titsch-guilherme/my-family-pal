// @vitest-environment jsdom
// Legal content (RF-LND-LEGAL-001..004): policy, terms, version and account deletion.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PAGES } from '../src/app/pages.tsx';
import { DELETE_ACCOUNT } from '../src/modules/marketing/domain/delete-account.ts';
import { LEGAL_VERSIONS, PRIVACY, TERMS } from '../src/modules/marketing/domain/legal.ts';
import { CONTACT_EMAIL } from '../src/modules/marketing/domain/site.ts';
import { renderSite } from './helpers.tsx';

afterEach(cleanup);

describe('RF-LND-LEGAL-001 privacy policy', () => {
  it('[RF-LND-LEGAL-001] Página pública', async () => {
    await renderSite('/privacy/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Privacy Policy');
    const toc = document.querySelector('.lp-toc--wide')!;
    expect([...toc.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(PRIVACY['en-US'].sections.map((s) => `#${s.id}`));
  });

  it('[RF-LND-LEGAL-001] Seção sobre dependentes', async () => {
    await renderSite('/pt-br/privacy/');
    expect(within(document.getElementById('dependents')!).getByRole('heading', { level: 2 }).textContent).toBe('Dados de dependentes');
  });

  it('[RF-LND-LEGAL-001] Idiomas', () => {
    // Same sections and anchors in both languages.
    expect(PRIVACY['pt-BR'].sections.map((s) => s.id)).toEqual(PRIVACY['en-US'].sections.map((s) => s.id));
    expect(TERMS['pt-BR'].sections.map((s) => s.id)).toEqual(TERMS['en-US'].sections.map((s) => s.id));
  });

  it('[RF-LND-LEGAL-001] Mesmo comportamento em todos os ambientes', () => {
    // The text is in the static build: no flag or config changes it.
    const privacy = PAGES.filter((p) => p.id === 'privacy');
    expect(privacy.map((p) => p.prerender)).toEqual(['/privacy/', '/pt-br/privacy/']);
    expect(privacy.every((p) => !p.noindex)).toBe(true);
  });

  it('[RF-LND-LEGAL-001] Texto provisório identificado', async () => {
    await renderSite('/privacy/');
    expect(screen.getByText('Placeholder text')).toBeTruthy();
    expect(document.querySelector('[data-legal-version]')?.textContent).toMatch(/\(draft\)/);
  });
});

describe('RF-LND-LEGAL-002 termos de uso', () => {
  it('[RF-LND-LEGAL-002] Página pública', async () => {
    await renderSite('/pt-br/terms/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Termos de uso');
  });

  it('[RF-LND-LEGAL-002] Link do aceite no primeiro acesso', () => {
    // The web-app links to these fixed addresses (RN-LND-LEGAL-006).
    expect(PAGES.find((p) => p.id === 'terms' && p.locale === 'en-US')?.prerender).toBe('/terms/');
    expect(PAGES.find((p) => p.id === 'privacy' && p.locale === 'pt-BR')?.prerender).toBe('/pt-br/privacy/');
  });
});

describe('RF-LND-LEGAL-003 document version', () => {
  it('[RF-LND-LEGAL-003] Versão visível', async () => {
    await renderSite('/terms/');
    expect(document.querySelector('[data-legal-version]')?.textContent).toBe(`Version ${LEGAL_VERSIONS.terms.version} (draft). Effective December 8, 2026.`);
  });

  it('[RF-LND-LEGAL-003] Mesma versão nos canais', async () => {
    await renderSite('/pt-br/terms/');
    expect(document.querySelector('[data-legal-version]')?.getAttribute('data-legal-version')).toBe(LEGAL_VERSIONS.terms.version);
  });

  it('[RF-LND-LEGAL-003] Resumo das mudanças', async () => {
    // First version: no "what changed" box; it appears once a version lists changes.
    await renderSite('/privacy/');
    expect(screen.queryByText('What changed in this version')).toBeNull();
    expect(PRIVACY['en-US'].changes).toEqual([]);
  });
});

describe('RF-LND-LEGAL-004 account deletion', () => {
  const t = DELETE_ACCOUNT['en-US'];

  it('[RF-LND-LEGAL-004] Conteúdo da página', async () => {
    await renderSite('/delete-account/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t.title);
    for (const title of [t.steps.title, t.help.title, t.dependents.title, t.deleted.title, t.kept.title]) expect(screen.getByRole('heading', { name: title })).toBeTruthy();
    // Last admin or adult: warning Banner, as on LandingExcluirConta.
    expect(screen.getByText(t.lastAdult.title).closest('.mfp-banner--warning')).toBeTruthy();
  });

  it('[RF-LND-LEGAL-004] Excluir pelo navegador', async () => {
    await renderSite('/pt-br/delete-account/');
    expect(screen.getByRole('link', { name: 'Excluir pelo navegador' }).getAttribute('href')).toBe('/app/?lang=pt-BR');
    // The steps are the same in the app and in the browser: an account with a password confirms with it, not with Google.
    const steps = screen.getByRole('heading', { name: 'Pelo app ou pelo navegador' }).closest('section')!;
    expect(steps.textContent).toContain('entre de novo com o Google ou, se você entra com e-mail e senha, digite a sua senha atual');
  });

  it('[RF-LND-LEGAL-004] A página não exclui nada', async () => {
    await renderSite('/pt-br/delete-account/');
    expect(document.querySelector('main form')).toBeNull();
    expect(within(screen.getByRole('main')).queryByRole('textbox')).toBeNull();
  });

  it('[RF-LND-LEGAL-004] Perfil de dependente', async () => {
    await renderSite('/delete-account/');
    expect(screen.getByText(t.dependents.body)).toBeTruthy();
  });

  it('[RF-LND-LEGAL-004] Sem acesso à conta', async () => {
    await renderSite('/delete-account/');
    const help = screen.getByRole('heading', { name: t.help.title }).closest('section')!;
    expect(within(help).getByRole('link', { name: CONTACT_EMAIL }).getAttribute('href')).toBe(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.help.subject)}`);
    // Whoever lost access may have an account with no Google behind it.
    expect(help.textContent).toContain('the address of your My Family Pal account');
    expect(help.textContent).not.toContain('Google');
  });
});
