// Journey: Rafa lets one member use the members' MCP, sees it in the record and in the list, takes it back
// and grants it again; then the member leaves the family and the access ends by itself. Black box against the real dev.
//
// Covers (requirement · case):
//   RF-BKO-MCPMEM-001 · C01 Liberar; C02 Só aquele membro; C05 Suporte não libera; C06 Trilha
//   RF-BKO-MCPMEM-002 · C01 Retirar (the record; the refusal of the client belongs to the members' MCP); C03 Fim automático
//   RF-BKO-MCPMEM-003 · C01 Lista; C03 Histórico de um membro
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { openSignIn, signInWithPassword } from '../../support/journey.mjs';
import { answerWithPasskey, firstAccess } from '../../support/managed-login.mjs';

const REASON = 'Jornada E2E: piloto do MCP';
const REVOKED = 'Jornada E2E: fim do piloto';
/** The events go from one service to the other. */
const ARRIVES = { timeout: 60_000 };

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });
const card = (page) => page.locator('section, article, div.mfp-card').filter({ has: page.getByRole('heading', { name: 'Acesso ao MCP' }) }).last();
const access = (page) => page.getByRole('table', { name: /^Membros com o MCP liberado/ });

const whyDialog = (page) => page.getByRole('dialog', { name: 'Por que abrir esta ficha?' });
const sayWhy = async (page) => {
  await whyDialog(page).getByLabel('Motivo', { exact: true }).fill(REASON);
  await whyDialog(page).getByRole('button', { name: 'Abrir ficha' }).click();
};

/** Opens the record of the person by the e-mail; the reason is asked for once for each person. */
const openRecord = async (page, account, name) => {
  await expect(async () => {
    await menu(page).getByRole('link', { name: 'Busca' }).click();
    const field = page.getByRole('searchbox', { name: 'Nome, e-mail, id da família ou do usuário' });
    await field.fill(account.email);
    await field.press('Enter');
    await expect(page.getByRole('link', { name, exact: true })).toBeVisible({ timeout: 5_000 });
  }).toPass(ARRIVES);
  await page.getByRole('link', { name, exact: true }).click();
  const why = whyDialog(page);
  await expect(why.or(page.getByRole('heading', { level: 1, name }))).toBeVisible();
  if (await why.isVisible()) await sayWhy(page);
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const openAccessList = async (page) => {
  await menu(page).getByRole('link', { name: 'Uso do assistente' }).click();
  await page.getByRole('tab', { name: 'Acesso ao MCP' }).click();
};

test('[RF-BKO-MCPMEM-001][RF-BKO-MCPMEM-002][RF-BKO-MCPMEM-003] 08 liberar o MCP a um membro, retirar e o fim automático', async ({ page, browser, env, appEnv, operators, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const mark = Date.now().toString(36);
  const [name, otherName] = [`Marina ${mark}`, `Bruno ${mark}`];

  /** A person of the app with a family of their own. */
  const inTheApp = async (displayName) => {
    const account = await accounts.create(displayName);
    const context = await browser.newContext();
    const app = await context.newPage();
    app.setDefaultTimeout(30_000);
    await openSignIn(app, appEnv);
    await signInWithPassword(app, account);
    await app.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await app.getByRole('button', { name: 'Criar família' }).click();
    await expect(app).toHaveURL(/\/home$/);
    await app.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    return { account, app, context };
  };
  const [marina, bruno] = await Promise.all([inTheApp(name), inTheApp(otherName)]);

  const rafa = await operators.create('Rafa Teste', ['platform-admin']);
  await givePasskeyDevice(page);
  await firstAccess(page, env, rafa);

  const change = async (button, title, reason) => {
    await card(page).getByRole('button', { name: button }).click();
    const panel = page.getByRole('dialog', { name: title });
    await panel.getByLabel('Motivo', { exact: true }).fill(reason);
    await panel.getByRole('button', { name: 'Confirmar' }).click();
  };

  await test.step('RF-BKO-MCPMEM-001 C01 Liberar: com o motivo e a passkey, a ficha mostra a data e quem liberou', async () => {
    await openRecord(page, marina.account, name);
    await expect(card(page)).toContainText('MCP não liberado');
    await change('Liberar MCP', `Liberar o MCP para ${name}?`, REASON);
    // The first access signs in with the password and the code, which do not count as a recent passkey.
    await answerWithPasskey(page, env, rafa);
    // The sign-in reloads the dashboard, which keeps the reason in memory only: it asks again, and then finishes the grant (DIV-1473).
    await sayWhy(page);
    await expect(page.getByText(`MCP liberado para ${name}.`)).toBeVisible(ARRIVES);
    for (const text of ['MCP liberado', 'Rafa Teste', REASON, 'ainda não usou']) await expect(card(page)).toContainText(text);
  });

  await test.step('RF-BKO-MCPMEM-001 C02 Só aquele membro: a ficha de outra pessoa continua sem o acesso', async () => {
    await openRecord(page, bruno.account, otherName);
    await expect(card(page)).toContainText('MCP não liberado');
  });

  await test.step('RF-BKO-MCPMEM-001 C05, RF-BKO-MCPMEM-003 C01: a Bia vê quem tem o acesso, sem os botões', async () => {
    const context = await browser.newContext();
    const other = await context.newPage();
    other.setDefaultTimeout(30_000);
    await givePasskeyDevice(other);
    await firstAccess(other, env, await operators.create('Bia Teste', ['support']));
    await expect(async () => {
      await menu(other).getByRole('link', { name: 'Busca' }).click();
      await openAccessList(other);
      await expect(access(other).getByRole('row').filter({ hasText: name })).toBeVisible({ timeout: 5_000 });
    }).toPass(ARRIVES);
    const row = access(other).getByRole('row').filter({ hasText: name });
    for (const text of ['Família de', 'Rafa Teste', 'ainda não usou']) await expect(row).toContainText(text);
    await expect(access(other)).not.toContainText(otherName);
    await openRecord(other, marina.account, name);
    await expect(card(other)).toContainText('MCP liberado');
    await expect(card(other).getByRole('button', { name: /MCP$/ })).toHaveCount(0);
    await context.close();
  });

  await test.step('RF-BKO-MCPMEM-002 C01 Retirar: só com o motivo; RF-BKO-MCPMEM-003 C03: o histórico guarda os dois', async () => {
    await openRecord(page, marina.account, name);
    await change('Retirar MCP', `Retirar o MCP de ${name}?`, REVOKED);
    await expect(page.getByText(`MCP retirado de ${name}.`)).toBeVisible();
    await expect(card(page)).toContainText('MCP não liberado');
    await expect(async () => {
      await openRecord(page, marina.account, name);
      await card(page).getByRole('link', { name: 'Ver histórico' }).click();
      const history = page.getByRole('table', { name: `Acesso de ${name} ao MCP` });
      await expect(history.getByRole('row').filter({ hasText: 'Retirado' })).toContainText(REVOKED, { timeout: 5_000 });
      await expect(history.getByRole('row').filter({ hasText: 'Liberado' })).toContainText(REASON);
    }).toPass(ARRIVES);
  });

  await test.step('RF-BKO-MCPMEM-002 C03 Fim automático: liberada de novo, a Marina sai da família e o acesso termina', async () => {
    await openRecord(page, marina.account, name);
    await change('Liberar MCP', `Liberar o MCP para ${name}?`, REASON);
    // The passkey of the first grant is still recent.
    await expect(page.getByText(`MCP liberado para ${name}.`)).toBeVisible();
    const { app } = marina;
    await app.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família', exact: true }).click();
    await app.getByRole('link', { name: `${name} (você)` }).click();
    await app.getByRole('button', { name: 'Sair da família' }).click();
    await app.getByRole('alertdialog').getByRole('button', { name: 'Sair e excluir a família' }).click();
    await expect(app.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
    await expect(async () => {
      await menu(page).getByRole('link', { name: 'Busca' }).click();
      await openAccessList(page);
      await expect(page.getByRole('tab', { name: 'Acesso ao MCP', selected: true })).toBeVisible();
      await expect(access(page).or(page.getByText('Nenhum membro liberado'))).toBeVisible({ timeout: 5_000 });
      await expect(page.getByRole('main')).not.toContainText(name, { timeout: 1_000 });
    }).toPass(ARRIVES);
  });

  // The end made by the system is in the trail too, but a test operator only sees what its own group did (RN-BKO-AUDIT-003).
  await test.step('RF-BKO-MCPMEM-001 C06 Trilha: a trilha tem o que o Rafa fez, com o membro e o motivo', async () => {
    const events = page.getByRole('table').getByRole('row').filter({ hasText: name });
    await expect(async () => {
      await menu(page).getByRole('link', { name: 'Busca' }).click();
      await menu(page).getByRole('link', { name: 'Trilha' }).click();
      await expect(events.filter({ hasText: 'Liberou o acesso ao MCP' }).filter({ hasText: REASON }).filter({ hasText: 'Rafa Teste' })).toHaveCount(2, { timeout: 5_000 });
    }).toPass(ARRIVES);
    await expect(events.filter({ hasText: 'Retirou o acesso ao MCP' }).filter({ hasText: REVOKED })).toHaveCount(1);
  });

  await Promise.all([marina.context.close(), bruno.context.close()]);
});
