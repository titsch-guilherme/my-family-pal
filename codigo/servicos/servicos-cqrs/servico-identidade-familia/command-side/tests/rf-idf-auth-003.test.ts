import { describe, expect, it } from 'vitest';
import { PEOPLE, TERMS, makeHarness } from './helpers.ts';

describe('RF-IDF-AUTH-003 Entrar com conta Google', () => {
  it('[RF-IDF-AUTH-003] Login bem-sucedido', async () => {
    const h = await makeHarness();
    const result = await h.register(PEOPLE.guilherme);
    expect(result).toEqual({ userId: PEOPLE.guilherme.userId, created: true, termsAcceptedVersion: TERMS });
    expect(h.repo.users.get(PEOPLE.guilherme.userId)).toMatchObject({ email: PEOPLE.guilherme.email });
  });

  it('[RF-IDF-AUTH-003] Mesma conta em outro dispositivo', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const { familyId } = await h.ok<{ familyId: string }>(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' });
    // Another device: the same Google account is the same user (same `mfp:uid`) and finds the same family.
    const again = await h.register(PEOPLE.guilherme);
    expect(again).toMatchObject({ userId: PEOPLE.guilherme.userId, created: false });
    expect(h.repo.users.get(PEOPLE.guilherme.userId)?.familyId).toBe(familyId);
    expect(h.eventTypes().filter((type) => type === 'UserAccountRegistered')).toHaveLength(1);
  });
});
