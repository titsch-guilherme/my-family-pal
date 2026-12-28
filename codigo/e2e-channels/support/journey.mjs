// Fixtures of a journey: every one starts from empty test accounts and deletes them at the end, pass or fail (ADR-0066).
import { test as base, expect } from '@playwright/test';
import { loadMemberMcpEnv } from '@mfp/e2e-web/support/env.mjs';
import { createTestAccount, deleteTestAccount } from '@mfp/e2e-web/support/test-accounts.mjs';
import { agentUrlOf, signedIn } from './member.mjs';

export { expect };

export const test = base.extend({
  env: [async ({}, use) => {
    const env = loadMemberMcpEnv();
    await use({ ...env, agentUrl: await agentUrlOf(env) });
  }, { scope: 'worker' }],
  /** `await people.create('Ana Teste')` gives the account and `app`, what this person does by the public API. */
  people: async ({ env }, use) => {
    const created = [];
    await use({
      create: async (displayName) => {
        const account = await createTestAccount(env, displayName);
        created.push(account);
        return { ...account, app: await signedIn(env, account) };
      },
    });
    for (const { email } of created) await deleteTestAccount(env, email);
  },
});
