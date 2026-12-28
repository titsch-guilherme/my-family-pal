// The sign-in pages of the operators' pool, which Cognito serves in English (ADR-0060). Every journey of the backoffice
// goes through them as a person does: provisional password, own password, authenticator app and passkey.
import { expect } from '@playwright/test';
import { typeSecret } from './secret.mjs';
import { randomPassword } from './test-accounts.mjs';
import { authenticator } from './totp.mjs';

const press = (page, name) => page.getByRole('button', { name }).click();

/** The panel hands the address over; the page of Cognito still asks to go on. */
const confirmAddress = async (page, email) => {
  await page.waitForURL(/amazoncognito\.com/);
  await expect(page.getByRole('heading').first()).toBeVisible();
  const typed = page.getByLabel('Email address');
  if (await typed.isVisible()) {
    if ((await typed.inputValue()) !== email) await typed.fill(email);
    await press(page, 'Next');
  }
};

/** From the entrance of the panel to the sign-in pages of Cognito. */
const openLogin = async (page, env, email) => {
  await page.goto(env.adminUrl);
  await page.getByLabel('E-mail de trabalho').fill(email);
  await press(page, 'Entrar com passkey');
};

const typePassword = async (page, password) => {
  await typeSecret(page.getByLabel('Password', { exact: true }), password);
  await press(page, /^(Sign in|Continue)$/);
};

const typeCode = async (page, app) => {
  await page.getByLabel(/code/i).fill(await app.code());
  await press(page, /^(Sign in|Continue|Verify)$/);
};

const back = (page, env) => page.waitForURL((url) => url.origin === env.adminUrl && !url.pathname.startsWith('/auth/'));

/** An invited person signs in with the provisional password, chooses their own and stops at the authenticator. */
export const chooseOwnPassword = async (page, env, operator) => {
  await openLogin(page, env, operator.email);
  await confirmAddress(page, operator.email);
  await typePassword(page, operator.password);
  const password = randomPassword();
  await typeSecret(page.getByLabel('New password', { exact: true }), password);
  await typeSecret(page.getByLabel(/^(Confirm|Reenter).*password$/i), password);
  await press(page, /^(Change password|Continue|Confirm)$/);
  await expect(page.getByRole('heading', { name: 'Set up authenticator app MFA' })).toBeVisible();
  return { ...operator, password };
};

/** Registers the authenticator on the page that is open and stops at the offer of a passkey. */
export const addAuthenticator = async (page, operator) => {
  await press(page, 'Show secret key');
  const secret = (await page.getByText(/^Secret key:/).innerText()).replace(/^Secret key:\s*/, '').trim();
  const app = authenticator(secret);
  await typeCode(page, app);
  await expect(page.getByRole('heading', { name: 'Set up sign-in with a passkey' })).toBeVisible();
  return { ...operator, app };
};

/** Creates the passkey on the page that offers it, and comes back to the panel. */
export const addPasskey = async (page, env) => {
  await press(page, 'Add passkey');
  await back(page, env);
};

/** Leaves the page that offers the passkey without creating one. */
export const skipPasskey = async (page, env) => {
  await press(page, 'Not now');
  await back(page, env);
};

/** The first access of an invited person (RF-BKO-ACESSO-002): own password, authenticator and, in the end, the passkey. */
export const firstAccess = async (page, env, operator) => {
  const ready = await addAuthenticator(page, await chooseOwnPassword(page, env, operator));
  await addPasskey(page, env);
  return ready;
};

/** From the entrance of the panel to the page that asks for the password. */
export const openPassword = async (page, env, operator) => {
  await openLogin(page, env, operator.email);
  await confirmAddress(page, operator.email);
  // Only who already has a passkey is asked for it first.
  const other = page.getByRole('button', { name: 'Use password instead' });
  await expect(other.or(page.getByLabel('Password', { exact: true }))).toBeVisible();
  if (await other.isVisible()) await other.click();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
};

/** Answers the page that asks for the password, and nothing after it. */
export const submitPassword = (page, operator) => typePassword(page, operator.password);

/** Comes back to a first access left before the authenticator, now with the person's own password. */
export const resumeFirstAccess = async (page, env, operator) => {
  await openPassword(page, env, operator);
  await typePassword(page, operator.password);
  await expect(page.getByRole('heading', { name: 'Set up authenticator app MFA' })).toBeVisible();
  return operator;
};

/** Signs in with the password and the code of the authenticator, the reserve of who has no passkey at hand. */
export const signInWithCode = async (page, env, operator) => {
  await openPassword(page, env, operator);
  await typePassword(page, operator.password);
  await typeCode(page, operator.app);
  await back(page, env);
};

/** Offers the passkey of the device on the sign-in page that is open. */
const offerPasskey = async (page, operator) => {
  await confirmAddress(page, operator.email);
  await expect(page.getByRole('heading', { name: 'Sign in with a passkey' })).toBeVisible();
  await press(page, 'Continue');
};

/** Signs in on the page that is open with the passkey of the device, and nothing else, and comes back to the panel. */
export const answerWithPasskey = async (page, env, operator) => {
  await offerPasskey(page, operator);
  await back(page, env);
};

/** Signs in with the passkey of the device and nothing else (RF-BKO-ACESSO-001 C01). */
export const signInWithPasskey = async (page, env, operator) => {
  await openLogin(page, env, operator.email);
  await answerWithPasskey(page, env, operator);
  await expect(page.getByRole('navigation', { name: 'Navegação do backoffice' })).toBeVisible();
};

/** Tries a passkey that Cognito does not take: the page stays where it is (RF-BKO-ACESSO-001 C02). */
export const tryPasskey = async (page, env, operator) => {
  await openLogin(page, env, operator.email);
  await offerPasskey(page, operator);
};
