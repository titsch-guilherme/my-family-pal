// Fixtures of a journey: every journey starts from empty test accounts created in the pre-flight and deletes them at
// the end, pass or fail (estratégia de testes §2.7, rules 3 and 5).
import { test as base, expect } from '@playwright/test';
import { loadEnv } from './env.mjs';
import { createTestAccount, deleteTestAccount } from './test-accounts.mjs';

export const test = base.extend({
  env: [async ({}, use) => use(loadEnv()), { scope: 'worker' }],
  /** `await accounts.create('Lia Teste')` gives `{ email, password, displayName }`; all are deleted after the test. */
  accounts: async ({ env }, use) => {
    const created = [];
    await use({
      create: async (displayName) => {
        const account = await createTestAccount(env, displayName);
        created.push(account);
        return account;
      },
    });
    for (const account of created) await deleteTestAccount(env, account.email);
  },
});

export { expect };

/** Opens the app without a session and waits for the sign-in screen (the web has no splash, RF-IDF-AUTH-009). */
export const openSignIn = async (page, env) => {
  await page.goto(env.appUrl);
  await expect(page.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
};

/** Types the e-mail and password of a test account in the sign-in form of the dev environment (RF-IDF-TESTE-002). */
export const signInWithPassword = async (page, account, password = account.password) => {
  await page.getByLabel('E-mail', { exact: true }).fill(account.email);
  await page.getByLabel('Senha', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Entrar com e-mail' }).click();
};

/**
 * Ticks a checkbox or radio the way a person does: on its label. The box drawn by the design system covers the native
 * input, which `check()` aims at.
 */
export const tick = async (control) => {
  await control.locator('xpath=ancestor::label').click();
  await expect(control).toBeChecked();
};
