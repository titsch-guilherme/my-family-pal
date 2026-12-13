import { describe, expect, it } from 'vitest';
import { TERMS } from '../../command-side/tests/helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

// The client compares GetMyContext.termsAcceptedVersion with the version in force and shows the terms again.
describe('RF-IDF-AUTH-011 Nova versão dos termos', () => {
  it('[RF-IDF-AUTH-011] C03 Nova versão dos termos: GetMyContext shows the old version until the new acceptance', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    const user = h.commands.repo.users.get(PEOPLE.guilherme.userId)!;
    h.commands.repo.users.set(user.userId, { ...user, termsAcceptedVersion: 'terms-0.0+privacy-0.0' });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyContext')).toMatchObject({ termsAcceptedVersion: 'terms-0.0+privacy-0.0' });

    await h.commands.ok(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: TERMS });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyContext')).toMatchObject({ termsAcceptedVersion: TERMS });
  });
});
