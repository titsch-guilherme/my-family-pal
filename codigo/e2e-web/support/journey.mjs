// Fixtures of a journey: every journey starts from empty test accounts created in the pre-flight and deletes them at
// the end, pass or fail (estratégia de testes §2.7, rules 3 and 5).
import { test as base, expect } from '@playwright/test';
import { loadEnv } from './env.mjs';
import { typeSecret } from './secret.mjs';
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

/**
 * Taps the button of something that came up over the journey. It may close by itself first (the tour leaves with the
 * Home): then there is nothing to tap, and Playwright still waits until it is gone.
 */
const dismiss = (control) => control.click({ timeout: 5_000 }).catch(() => {});

const skipping = new WeakSet();

/**
 * Every clean browser shows the module tour over the Home (09-onboarding): the journeys of the other modules close it as
 * a person does, by tapping "Pular" (ADR-0091 item 7, no test switch), whenever it comes up during the journey.
 */
export const skipModuleTour = async (page) => {
  if (skipping.has(page)) return;
  skipping.add(page);
  const tour = page.getByRole('dialog', { name: /^(Conheça o app|Get to know the app)$/ });
  await page.addLocatorHandler(tour, () => dismiss(tour.getByRole('button', { name: /^(Pular|Skip|Entendi|Got it)$/ })));
};

const decliningNotice = new WeakSet();

/**
 * The first set of a workout asks, once per device, whether to warn when the rest ends (SAU-P-20), and only
 * then logs the set. Chrome asks it; the headless shell, which has notifications already denied, does not. The journeys
 * answer "Agora não" when it comes up, so that they run in both.
 */
const declineRestNotice = async (page) => {
  if (decliningNotice.has(page)) return;
  decliningNotice.add(page);
  const notice = page.getByRole('dialog', { name: /^(Quer um aviso quando o descanso acabar\?|Get notified when your rest is over\?)$/ });
  await page.addLocatorHandler(notice, () => dismiss(notice.getByRole('button', { name: /^(Agora não|Not now)$/ })));
};

/**
 * Types the e-mail and password of a test account in the sign-in form of the dev environment (RF-IDF-TESTE-002). The
 * journey of the tour itself passes `{ keepTour: true }`.
 */
export const signInWithPassword = async (page, account, password = account.password, { keepTour = false } = {}) => {
  if (!keepTour) await skipModuleTour(page);
  await declineRestNotice(page);
  await page.getByLabel('E-mail', { exact: true }).fill(account.email);
  await typeSecret(page.getByLabel('Senha', { exact: true }), password);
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

/**
 * Commands the page sends to the services, watched from outside (no interception): the apps show a change at once and
 * send it after, one after the other. `settled()` waits until none is on its way for a second, as a person who comes
 * back later finds them all saved.
 */
export const watchCommands = (page) => {
  const open = new Set();
  const isCommand = (request) => request.method() === 'POST' && /\/v1\/commands\//.test(request.url());
  page.on('request', (r) => { if (isCommand(r)) open.add(r); });
  for (const event of ['requestfinished', 'requestfailed']) page.on(event, (r) => open.delete(r));
  return {
    settled: () => expect.poll(async () => {
      if (open.size > 0) return open.size;
      await page.waitForTimeout(1_000);
      return open.size;
    }, { timeout: 30_000 }).toBe(0),
  };
};

/**
 * The versions the commands of a service wrote and the reads that waited for them, watched from outside (no
 * interception; ADR-0078). A command answers with `versions`; the next read of that aggregate carries `minVersion` and
 * is asked again while the service answers 409 `projection-behind`.
 */
export const watchVersions = (page, service) => {
  const written = [];
  const answered = [];
  page.on('response', async (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith(`/api/${service}/v1/commands/`) && response.ok()) {
      // The body is gone when the page leaves before it is read: then the command just does not count here.
      const body = await response.json().catch(() => null);
      for (const { aggregateId, version } of body?.versions ?? []) written.push({ command: url.pathname.split('/').pop(), aggregateId, version });
    }
    const minVersion = Number(url.searchParams.get('minVersion') ?? 0);
    if (url.pathname.startsWith(`/api/${service}/v1/queries/`) && minVersion > 0) {
      answered.push({ aggregateId: url.searchParams.get(`${service}Id`), minVersion, status: response.status() });
    }
  });
  return {
    /** Waits until `command` answered with the version of the aggregate its reads name, and one read with that version (or a later one) answered 200. */
    caughtUp: (command) => expect.poll(() => {
      const last = written.filter((w) => w.command === command && answered.some((a) => a.aggregateId === w.aggregateId)).at(-1);
      return last !== undefined && answered.some((a) => a.aggregateId === last.aggregateId && a.minVersion >= last.version && a.status === 200);
    }, { message: `a read of ${service} that waited for the version ${command} wrote`, timeout: 30_000 }).toBe(true),
  };
};

/**
 * Holds `check` for `ms`: what the person just saved does not go back to the old value when a late read arrives. `check`
 * gets a short timeout and is asked every 100 ms.
 */
export const stays = async (page, check, ms = 5_000) => {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    await check(100);
    await page.waitForTimeout(100);
  }
};
