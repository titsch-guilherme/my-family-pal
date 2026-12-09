import { describe, expect, it } from 'vitest';
import { PEOPLE, TERMS, makeHarness } from './helpers.ts';

describe('RF-IDF-AUTH-011 Aceitar Termos de Uso e Política de Privacidade no primeiro acesso', () => {
  it('[RF-IDF-AUTH-011] Primeiro acesso', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    expect(h.repo.users.get(PEOPLE.guilherme.userId)).toMatchObject({
      termsAcceptedVersion: TERMS,
      termsAcceptedAt: '2026-12-08T12:00:00.000Z',
    });
  });

  it('[RF-IDF-AUTH-011] Não aceita', async () => {
    const h = await makeHarness();
    // Without the accepted version the account is not created (400 by the contract), and nothing else works.
    const refused = await h.send(PEOPLE.guilherme, 'RegisterUserAccount', {});
    expect(refused.status).toBe(400);
    expect(h.repo.users.size).toBe(0);
    const outdated = await h.send(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: 'terms-0' });
    expect(outdated.status).toBe(422);
    expect(outdated.body.code).toBe('terms-version-outdated');
    const family = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' });
    expect(family.status).toBe(409);
    expect(family.body.code).toBe('account-not-registered');
  });
});
