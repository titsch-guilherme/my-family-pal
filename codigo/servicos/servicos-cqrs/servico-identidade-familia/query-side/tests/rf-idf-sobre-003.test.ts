import { describe, expect, it } from 'vitest';
import { TERMS } from '../../command-side/tests/helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

// About the app shows the version and the date the person accepted (RN-IDF-SOBRE-004), from GetMyContext.
describe('RF-IDF-SOBRE-003 Termos de Uso e Política de Privacidade a partir do app', () => {
  it('[RF-IDF-SOBRE-003] C01 Versão aceita visível: GetMyContext returns the accepted version and when it was accepted', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    await h.sync();
    const context = (await h.read(PEOPLE.guilherme, 'GetMyContext')) as { termsAcceptedVersion: string; termsAcceptedAt: string };
    const stored = h.commands.repo.users.get(PEOPLE.guilherme.userId)!;
    expect(context.termsAcceptedVersion).toBe(TERMS);
    expect(context.termsAcceptedAt).toBe(stored.termsAcceptedAt);
    expect(Number.isNaN(Date.parse(context.termsAcceptedAt))).toBe(false);
  });

  it('[RF-IDF-SOBRE-003] C06 Nova versão ainda não aceita: the date follows the version the person accepted, not the one in force', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    const user = h.commands.repo.users.get(PEOPLE.guilherme.userId)!;
    h.commands.repo.users.set(user.userId, { ...user, termsAcceptedVersion: 'terms-0.0+privacy-0.0', termsAcceptedAt: '2026-12-01T10:00:00.000Z' });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyContext')).toMatchObject({ termsAcceptedVersion: 'terms-0.0+privacy-0.0', termsAcceptedAt: '2026-12-01T10:00:00.000Z' });
  });
});
