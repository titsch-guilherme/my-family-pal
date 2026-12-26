// Fixtures of a journey of the backoffice: test operators created in the pre-flight and deleted at the end, pass or fail,
// and a device with a passkey authenticator, as the phone or the computer of a person has (RF-BKO-ACESSO-001).
import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import { loadAdminEnv, loadEnv } from './env.mjs';
import { createTestAccount, deleteTestAccount } from './test-accounts.mjs';
import { createTestOperator, deleteTestOperator } from './test-operators.mjs';

export const test = base.extend({
  env: [async ({}, use) => use(loadAdminEnv()), { scope: 'worker' }],
  /** `await operators.create('Rafa Teste', ['platform-admin'])`: an invited person who has not signed in yet. */
  operators: async ({ env }, use) => {
    const created = [];
    await use({
      create: async (name, roles) => {
        const operator = await createTestOperator(env, name, roles);
        created.push(operator);
        return operator;
      },
      /** An address of a test operator, for one that is invited in the dashboard: no message is ever sent to it, and it is deleted too. */
      newAddress: () => {
        const email = `e2e-${randomUUID()}@my-family-pal.com`;
        created.push({ email });
        return email;
      },
    });
    for (const operator of created) await deleteTestOperator(env, operator.email);
  },
  /** The app the family uses, for a journey that goes from one side to the other. */
  appEnv: [async ({}, use) => use(loadEnv()), { scope: 'worker' }],
  /** `await accounts.create('Marina Teste')`: a person of the app, as in `journey.mjs`. */
  accounts: async ({ appEnv }, use) => {
    const created = [];
    await use({
      create: async (displayName) => {
        const account = await createTestAccount(appEnv, displayName);
        created.push(account);
        return account;
      },
    });
    for (const account of created) await deleteTestAccount(appEnv, account.email);
  },
});

export { expect };

/**
 * Gives the page an authenticator that keeps passkeys, with the person's biometrics or PIN always right: what the
 * browser asks of the device, not of the site. `verifies: false` is a device that cannot verify who is using it.
 */
export const givePasskeyDevice = async (page, { verifies = true } = {}) => {
  const session = await page.context().newCDPSession(page);
  await session.send('WebAuthn.enable');
  const { authenticatorId } = await session.send('WebAuthn.addVirtualAuthenticator', {
    options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: verifies, automaticPresenceSimulation: true },
  });
  return {
    /** How many passkeys the device keeps. */
    passkeys: async () => (await session.send('WebAuthn.getCredentials', { authenticatorId })).credentials.length,
  };
};
