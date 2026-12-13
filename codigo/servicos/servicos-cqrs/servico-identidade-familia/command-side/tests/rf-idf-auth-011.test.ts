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

describe('RF-IDF-AUTH-011 Nova versão dos termos', () => {
  const withOlderAcceptance = async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const user = h.repo.users.get(PEOPLE.guilherme.userId)!;
    // The account accepted a previous version; the one in force is TERMS.
    h.repo.users.set(user.userId, { ...user, termsAcceptedVersion: 'terms-0.0+privacy-0.0', termsAcceptedAt: '2026-01-01T00:00:00.000Z' });
    h.clock.current = new Date('2026-12-10T09:00:00.000Z');
    return h;
  };

  it('[RF-IDF-AUTH-011] C03 Nova versão dos termos: accepting the current version records the new version and the date', async () => {
    const h = await withOlderAcceptance();
    const before = h.repo.outbox.length;
    const result = await h.ok(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: TERMS });
    expect(result).toMatchObject({ userId: PEOPLE.guilherme.userId, created: false, termsAcceptedVersion: TERMS });
    expect(h.repo.users.get(PEOPLE.guilherme.userId)).toMatchObject({
      termsAcceptedVersion: TERMS,
      termsAcceptedAt: '2026-12-10T09:00:00.000Z',
      email: PEOPLE.guilherme.email,
    });
    // The projection is told, so GetMyContext answers the new version.
    const events = h.repo.outbox.slice(before);
    expect(events.map((e) => e.type)).toEqual(['mfp.family.UserTermsAccepted.v1']);
    expect(events[0]?.data).toEqual({ userId: PEOPLE.guilherme.userId, termsVersion: TERMS });
  });

  it('[RF-IDF-AUTH-011] C03 Nova versão dos termos: without accepting the current version nothing changes', async () => {
    const h = await withOlderAcceptance();
    const outdated = await h.send(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: 'terms-0.0+privacy-0.0' });
    expect(outdated.status).toBe(422);
    expect(outdated.body.code).toBe('terms-version-outdated');
    expect(h.repo.users.get(PEOPLE.guilherme.userId)?.termsAcceptedVersion).toBe('terms-0.0+privacy-0.0');
    expect(h.repo.outbox.some((e) => e.type === 'mfp.family.UserTermsAccepted.v1')).toBe(false);
  });

  it('[RF-IDF-AUTH-011] C03 account that already accepted the current version: accepting again changes nothing', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const before = h.repo.outbox.length;
    await h.register(PEOPLE.guilherme);
    expect(h.repo.outbox.length).toBe(before);
    expect(h.repo.users.get(PEOPLE.guilherme.userId)?.termsAcceptedAt).toBe('2026-12-08T12:00:00.000Z');
  });
});
