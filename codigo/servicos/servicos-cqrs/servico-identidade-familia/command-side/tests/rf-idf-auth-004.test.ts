import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-AUTH-004 Criação da conta no primeiro acesso', () => {
  it('[RF-IDF-AUTH-004] Primeiro login de uma conta Google', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.marina);
    // Account with the Google name, e-mail (and picture when the token has one); no extra form, no family.
    expect(h.repo.users.get(PEOPLE.marina.userId)).toMatchObject({
      userId: PEOPLE.marina.userId,
      displayName: 'Marina Souza',
      email: 'marina@example.test',
      version: 1,
    });
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBeUndefined();
    expect(h.repo.families.size).toBe(0);
    expect(h.repo.outbox).toHaveLength(1);
    expect(h.repo.outbox[0]).toMatchObject({
      type: 'mfp.family.UserAccountRegistered.v1',
      familyid: 'none',
      subject: `user/${PEOPLE.marina.userId}`,
      data: { userId: PEOPLE.marina.userId },
    });
  });

  it('[RF-IDF-AUTH-004] without a name in the token, uses the local part of the e-mail', async () => {
    const h = await makeHarness();
    await h.register({ userId: 'U-NONAME', email: 'quem@example.test', name: '' });
    expect(h.repo.users.get('U-NONAME')?.displayName).toBe('quem');
  });
});
