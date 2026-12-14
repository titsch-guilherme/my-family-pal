import { describe, expect, it } from 'vitest';
import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
import { loadConfig as loadCommandConfig } from '../../command-side/src/main/config.ts';
import { loadConfig } from '../src/main/config.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

// cr01 IDF-003: the apps decide by the version in force on the server, not by a constant compiled into them.
describe('RF-IDF-AUTH-011 versão em vigor vem do serviço (cr01 IDF-003)', () => {
  it('[RF-IDF-AUTH-011] GetMyContext returns the version in force next to the accepted one', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.guilherme);
    const user = h.commands.repo.users.get(PEOPLE.guilherme.userId)!;
    h.commands.repo.users.set(user.userId, { ...user, termsAcceptedVersion: 'terms-0.0+privacy-0.0' });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyContext')).toMatchObject({
      termsAcceptedVersion: 'terms-0.0+privacy-0.0',
      currentTermsVersion: LEGAL.acceptanceVersion,
    });
  });

  it('[RF-IDF-AUTH-011] both sides read the same version: the default file and the TERMS_VERSION override', () => {
    expect(loadConfig({}).termsVersion).toBe(loadCommandConfig({}).termsVersion);
    expect(loadConfig({}).termsVersion).toBe(LEGAL.acceptanceVersion);
    expect(loadConfig({ TERMS_VERSION: 'terms-0.2+privacy-0.2' }).termsVersion).toBe(loadCommandConfig({ TERMS_VERSION: 'terms-0.2+privacy-0.2' }).termsVersion);
  });
});
