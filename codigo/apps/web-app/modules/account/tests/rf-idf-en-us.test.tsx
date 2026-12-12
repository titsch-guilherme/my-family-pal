// @vitest-environment jsdom
// en-US is the primary language (RNF-I18N-001).
import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createFakeAccountState } from '../src/adapters/outbound/fake-account-gateway.ts';
import { renderAccount } from './harness.tsx';

beforeEach(() => {
  document.documentElement.lang = 'en-US';
});
afterEach(() => {
  cleanup();
  document.documentElement.lang = 'pt-BR';
});

describe('Conta em en-US', () => {
  it('[RF-LND-LEGAL-002] os termos aparecem em inglês e ligam as páginas sem prefixo', async () => {
    await renderAccount('/account/terms', createFakeAccountState(null));
    expect(await screen.findByRole('heading', { name: 'Before you start' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Accept and create account' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Terms of Use/ }).getAttribute('href')).toBe('/terms/');
    expect(screen.getByRole('link', { name: /Privacy Policy/ }).getAttribute('href')).toBe('/privacy/');
  });
});
