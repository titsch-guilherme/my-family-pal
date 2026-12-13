// @vitest-environment jsdom
// en-US is the primary language (RNF-I18N-001): the same screens, in English, with the legal links without prefix.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderFamily } from './harness.tsx';

beforeEach(() => {
  document.documentElement.lang = 'en-US';
});
afterEach(() => {
  cleanup();
  document.documentElement.lang = 'pt-BR';
});

describe('Family in en-US', () => {
  it('member list and pending member in English, with the date in en-US format', async () => {
    await renderFamily('/family');
    const list = await screen.findByRole('list', { name: 'Family members' });
    await waitFor(() => expect(list.textContent).toContain('Guilherme (you)'));
    expect(list.textContent).toContain('Minor · managed by you');
    cleanup();
    await renderFamily('/family/members/m-pedro2');
    expect(await screen.findByText('Valid until December 14')).toBeTruthy();
    expect(screen.getByText(/for security, it isn't shown here/)).toBeTruthy();
  });

  it('[RF-LND-LEGAL-001] o aviso de dependente leva a /privacy/#dependents', async () => {
    await renderFamily('/family/add');
    fireEvent.click(await screen.findByRole('checkbox', { name: /Dependent/ }));
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy/#dependents');
  });

  it('[RF-LND-LEGAL-002] the invite acceptance links /terms/ and /privacy/', async () => {
    await renderFamily('/invite/token-pedro-0000000000000', { signedIn: false });
    expect(await screen.findByRole('heading', { name: "Join Guilherme's family" })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in with Google and accept' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Terms of Use' }).getAttribute('href')).toBe('/terms/');
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy/');
  });
});
