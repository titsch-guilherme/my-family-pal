// @vitest-environment jsdom
// Features page (RF-LND-RECURSOS-001..006).
import { cleanup, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FEATURES } from '../src/modules/marketing/domain/features.ts';
import { FEATURE_ANCHORS } from '../src/modules/marketing/domain/site.ts';
import { renderSite } from './helpers.tsx';

afterEach(cleanup);
const t = FEATURES['en-US'];

describe('RF-LND-RECURSOS', () => {
  it('[RF-LND-RECURSOS-001] Estrutura da página', async () => {
    await renderSite('/features/');
    const toc = document.querySelector('nav[aria-label="On this page"]')!;
    expect([...toc.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(FEATURE_ANCHORS.map((a) => `#${a}`));
    expect([...document.querySelectorAll('main h2')].map((h) => h.textContent)).toEqual([t.food.title, t.health.title, `${t.assistant.title} Coming soon`, t.family.title, t.platforms.title]);
  });

  it('[RF-LND-RECURSOS-001] Chegada por âncora', async () => {
    // Same English anchors in both languages, so /pt-br/features/#assistant lands on the same section.
    await renderSite('/pt-br/features/');
    for (const anchor of FEATURE_ANCHORS) expect(document.getElementById(anchor), anchor).not.toBeNull();
  });

  it('[RF-LND-RECURSOS-002] Conteúdo da seção', async () => {
    await renderSite('/features/');
    const family = document.getElementById('family')!;
    for (const [term] of t.family.items) expect(within(family).getByText(term)).toBeTruthy();
  });

  it('[RF-LND-RECURSOS-003] Antes da fase 1', () => {
    // Meals say the app organizes and does not prescribe, in both languages.
    expect(t.food.items.map(([term]) => term)).toContain('Organizes, doesn’t prescribe');
    expect(JSON.stringify(FEATURES['pt-BR'].food.items)).toMatch(/não prescreve/i);
  });

  it('[RF-LND-RECURSOS-004] Antes da fase 2', () => {
    expect(t.health.items.map(([term]) => term)).toContain('Tracks, doesn’t diagnose');
    expect(JSON.stringify(FEATURES['pt-BR'].health.items)).toMatch(/não diagnostica/i);
  });

  it('[RF-LND-RECURSOS-005] Conteúdo da seção', async () => {
    await renderSite('/features/');
    const section = document.getElementById('assistant')!;
    for (const [term] of t.assistant.items) expect(within(section).getByText(term)).toBeTruthy();
    expect(t.assistant.items).toHaveLength(4);
    // What to ask, each with its result: content to read, not a hidden picture (DIV-180).
    const examples = within(section).getByRole('list', { name: t.assistant.examplesTitle });
    expect(within(examples).getAllByRole('listitem')).toHaveLength(4);
    for (const [ask, result] of t.assistant.examples) {
      expect(within(examples).getByText(ask)).toBeTruthy();
      expect(within(examples).getByText(result)).toBeTruthy();
    }
  });

  it('[RF-LND-RECURSOS-006] Chamada no modo lançamento', async () => {
    await renderSite('/features/', { settings: { mode: 'launch' } });
    expect(within(document.getElementById('get-the-app')!).getByRole('link', { name: 'Use in your browser' }).getAttribute('href')).toBe('/app/?lang=en-US');
  });

  it('[RF-LND-RECURSOS-006] Chamada no modo lista de espera', async () => {
    await renderSite('/pt-br/features/');
    expect(within(document.getElementById('waitlist')!).getByRole('button', { name: 'Quero ser avisado' })).toBeTruthy();
  });
});
