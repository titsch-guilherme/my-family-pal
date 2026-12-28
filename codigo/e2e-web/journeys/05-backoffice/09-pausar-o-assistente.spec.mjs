// Journey: Rafa pauses the assistant of a family until a day and the two adults see the notice in the app; Bia, of the
// support, sees the pause and cannot change it; Rafa resumes it, and then pauses only one of them. Black box against
// the real dev environment. No message goes to the assistant: the pause shows before anything is asked.
//
// Covers (requirement · case):
//   RF-BKO-USOIA-007 · C01 Pausar uma família com prazo; C02 Pausar só uma pessoa; C03 Retomar antes do prazo;
//                      C06 Suporte não pausa
// Stays out: C04 (the end of the day) and C05 (an alert), which have no E2E in the table of the requirement.
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { openSignIn, signInWithPassword, tick } from '../../support/journey.mjs';
import { answerWithPasskey, firstAccess } from '../../support/managed-login.mjs';

const REASON = 'Jornada E2E: pedidos em série';
const RESUMED = 'Jornada E2E: caso resolvido';
/** The events go from one service to the other. */
const ARRIVES = { timeout: 60_000 };
/** RF-BKO-USOIA-007 C01: the members see the notice in up to 1 minute. */
const NOTICE = { timeout: 60_000 };

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });
const appMenu = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const card = (page) => page.locator('section, article, div.mfp-card').filter({ has: page.getByRole('heading', { name: 'Assistente neste mês' }) }).last();
const cardButton = (page, name) => card(page).getByRole('button', { name, exact: true });

/** Three days from now, as the operator types it and as the panel and the app write it. */
const until = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
const [day, month, year] = [String(until.getDate()).padStart(2, '0'), String(until.getMonth() + 1).padStart(2, '0'), until.getFullYear()];

/** Opens the assistant again, the way a person who comes back to it does, and looks for the notice of the pause. */
const openAssistant = async (app) => {
  await appMenu(app).getByRole('link', { name: 'Início', exact: true }).click();
  await appMenu(app).getByRole('link', { name: 'Assistente', exact: true }).click();
  await expect(app.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
};
const message = (app) => app.getByRole('textbox', { name: 'Mensagem para o assistente' });
const isPaused = (app) =>
  expect(async () => {
    await openAssistant(app);
    await expect(app.getByText('Assistente pausado', { exact: true })).toBeVisible({ timeout: 5_000 });
  }).toPass(NOTICE);
const isAvailable = (app) =>
  expect(async () => {
    await openAssistant(app);
    await expect(message(app)).toBeEnabled({ timeout: 5_000 });
    await expect(app.getByText('Assistente pausado', { exact: true })).toHaveCount(0);
  }).toPass(NOTICE);

/** Finds the person by the e-mail, opens their record with the reason and goes from it to the record of the family. */
const openFamily = async (page, account, name) => {
  await expect(async () => {
    await menu(page).getByRole('link', { name: 'Busca' }).click();
    const field = page.getByRole('searchbox', { name: 'Nome, e-mail, id da família ou do usuário' });
    await field.fill(account.email);
    await field.press('Enter');
    await expect(page.getByRole('link', { name, exact: true })).toBeVisible({ timeout: 5_000 });
  }).toPass(ARRIVES);
  await page.getByRole('link', { name, exact: true }).click();
  const why = page.getByRole('dialog', { name: 'Por que abrir esta ficha?' });
  await why.getByLabel('Motivo', { exact: true }).fill(REASON);
  await why.getByRole('button', { name: 'Abrir ficha' }).click();
  await page.getByRole('main').getByRole('link', { name: /^Família de / }).first().click();
  await expect(card(page)).toBeVisible();
};

test('[RF-BKO-USOIA-007] 09 pausar e retomar o assistente de uma família e de uma pessoa', async ({ page, browser, env, appEnv, operators, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const mark = Date.now().toString(36);
  const [name, guestName] = [`Marina ${mark}`, `Bruno ${mark}`];

  const inTheApp = async (account, signIn) => {
    const context = await browser.newContext();
    const app = await context.newPage();
    app.setDefaultTimeout(30_000);
    await signIn(app);
    return { app, context, account };
  };
  const refuseCookies = (app) => app.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

  const { marina, bruno } = await test.step('pré-voo no app: uma família com dois adultos, os dois com o assistente', async () => {
    const [owner, guest] = await Promise.all([accounts.create(name), accounts.create(guestName)]);
    const marina = await inTheApp(owner, async (app) => {
      await openSignIn(app, appEnv);
      await signInWithPassword(app, owner);
      await app.getByRole('button', { name: 'Aceitar e criar conta' }).click();
      await app.getByRole('button', { name: 'Criar família' }).click();
      await expect(app).toHaveURL(/\/home$/);
      await refuseCookies(app);
    });
    await appMenu(marina.app).getByRole('link', { name: 'Família', exact: true }).click();
    await marina.app.getByRole('link', { name: 'Adicionar membro' }).click();
    await marina.app.getByLabel('Nome', { exact: true }).fill(guestName);
    await marina.app.getByRole('button', { name: 'Compartilhar convite' }).click();
    const share = marina.app.getByRole('dialog');
    await expect(share.getByRole('textbox', { name: 'Link do convite' })).toHaveValue(/\/invite\//);
    const token = new URL(await share.getByRole('textbox', { name: 'Link do convite' }).inputValue()).pathname.split('/').pop();
    await share.getByRole('button', { name: 'Fechar' }).first().click();
    const bruno = await inTheApp(guest, async (app) => {
      await app.goto(`${appEnv.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}?accept=1`)}`);
      await signInWithPassword(app, guest);
      await expect(appMenu(app)).toBeVisible();
      await refuseCookies(app);
    });
    await Promise.all([isAvailable(marina.app), isAvailable(bruno.app)]);
    return { marina, bruno };
  });

  const rafa = await operators.create('Rafa Teste', ['platform-admin']);
  await givePasskeyDevice(page);
  await firstAccess(page, env, rafa);
  await openFamily(page, marina.account, name);

  const panel = (title) => page.getByRole('dialog', { name: title });

  await test.step('RF-BKO-USOIA-007 C01 Pausar uma família com prazo: com a passkey, a ficha mostra até quando, e os dois adultos veem o aviso', async () => {
    await cardButton(page, 'Pausar').click();
    const pause = panel('Pausar o assistente?');
    await expect(pause.getByRole('radio', { name: /^Toda a família/ })).toBeChecked();
    await pause.getByRole('button', { name: /^Até/ }).click();
    await page.getByRole('button', { name: 'Digitar' }).click();
    const typed = page.getByPlaceholder('dd/mm/aaaa');
    await typed.fill(`${day}/${month}/${year}`);
    await typed.press('Enter');
    await pause.getByLabel('Tipo de motivo').selectOption({ label: 'Abuso' });
    await pause.getByRole('button', { name: 'Pausar', exact: true }).click();
    // The first access signs in with the password and the code, which do not count as a recent passkey.
    await answerWithPasskey(page, env, rafa);
    await expect(card(page).getByText(new RegExp(`^Assistente pausado até ${day}/${month}`))).toBeVisible(ARRIVES);
    await expect(card(page)).toContainText(`Motivo: ${REASON}. Por Rafa Teste`);
    await Promise.all([marina, bruno].map(async ({ app }) => {
      await isPaused(app);
      await expect(app.getByText(/^O assistente volta em .*As telas do app continuam funcionando\.$/)).toBeVisible();
      // The person never sees why.
      await expect(app.getByText(REASON)).toHaveCount(0);
    }));
  });

  await test.step('RF-BKO-USOIA-007 C06 Suporte não pausa: a Bia vê a pausa, até quando e o motivo, sem os botões', async () => {
    const context = await browser.newContext();
    const other = await context.newPage();
    other.setDefaultTimeout(30_000);
    await givePasskeyDevice(other);
    await firstAccess(other, env, await operators.create('Bia Teste', ['support']));
    await openFamily(other, marina.account, name);
    await expect(card(other).getByText(new RegExp(`^Assistente pausado até ${day}/${month}`))).toBeVisible();
    await expect(card(other)).toContainText(`Motivo: ${REASON}. Por Rafa Teste`);
    await expect(card(other).getByRole('button')).toHaveCount(0);
    await context.close();
  });

  await test.step('RF-BKO-USOIA-007 C03 Retomar antes do prazo: o assistente volta para os dois', async () => {
    await cardButton(page, 'Retomar').click();
    const resume = panel('Retomar o assistente?');
    await expect(resume).toContainText('O assistente volta na hora para toda a família.');
    await resume.getByLabel('Motivo', { exact: true }).fill(RESUMED);
    await resume.getByRole('button', { name: 'Retomar', exact: true }).click();
    // The passkey of the pause is still recent.
    await expect(card(page).getByText(/^Assistente pausado/)).toHaveCount(0, ARRIVES);
    await Promise.all([isAvailable(marina.app), isAvailable(bruno.app)]);
  });

  await test.step('RF-BKO-USOIA-007 C02 Pausar só uma pessoa: só o Bruno fica sem o assistente, e a pausa vai para a lista das sem data', async () => {
    await cardButton(page, 'Pausar').click();
    const pause = panel('Pausar o assistente?');
    await tick(pause.getByRole('radio', { name: `Só ${guestName}` }));
    await pause.getByRole('button', { name: 'Pausar', exact: true }).click();
    await expect(card(page).getByText(`Assistente de ${guestName} pausado, sem data final`)).toBeVisible(ARRIVES);
    await isPaused(bruno.app);
    await isAvailable(marina.app);
    await menu(page).getByRole('link', { name: 'Uso do assistente' }).click();
    await page.getByRole('tab', { name: /^Pausas/ }).click();
    const row = page.getByRole('table', { name: /^Pausas sem data/ }).getByRole('row').filter({ hasText: guestName });
    await expect(row).toContainText(REASON);
    await expect(row).toContainText('Rafa Teste');
  });

  await Promise.all([marina.context.close(), bruno.context.close()]);
});
