// Journey 17 of module 03 — The sound at the end of the rest belongs to the account. Black box against the real dev
// environment (ADR-0066): one empty test account picks "Grave" in Preferências and finds it in a second browser. The
// sound itself stays out: a browser does not tell what was heard. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-EXECUCAO-014 · C03 A escolha vale em todos os aparelhos
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const soundRow = (page) => page.getByRole('list', { name: 'Preferências' }).getByRole('button', { name: /^Som do fim do descanso/ });

const openPreferences = async (page) => {
  await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
  await page.getByRole('link', { name: /Conta Google ·|\(você\)/ }).first().click();
  await page.getByRole('link', { name: /^Preferências/ }).click();
  await expect(page.getByRole('heading', { name: 'Preferências', level: 1 })).toBeVisible();
};

test('[RF-SAU-EXECUCAO-014] 17 som do fim do descanso na conta', async ({ page, browser, env, accounts }) => {
  test.setTimeout(240_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Ana Teste');

  await test.step('pré-voo: conta vazia com a família', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('quem nunca escolheu tem o Clássico; escolher "Grave" muda a linha, também depois de recarregar', async () => {
    await openPreferences(page);
    await expect(soundRow(page)).toContainText('Clássico');
    await soundRow(page).click();
    await tick(dialog(page).getByRole('radio', { name: /^Grave/ }));
    await button(dialog(page), 'Fechar').click();
    await expect(soundRow(page)).toContainText('Grave');
    await page.reload();
    await expect(soundRow(page)).toContainText('Grave');
  });

  await test.step('em outro navegador, a mesma conta já tem o "Grave" (C03)', async () => {
    const other = await browser.newContext({ locale: 'pt-BR' });
    const second = await other.newPage();
    second.setDefaultTimeout(30_000);
    await openSignIn(second, env);
    await signInWithPassword(second, account);
    await expect(second).toHaveURL(/\/home$/);
    await second.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await openPreferences(second);
    await expect(soundRow(second)).toContainText('Grave');
    await other.close();
  });
});
