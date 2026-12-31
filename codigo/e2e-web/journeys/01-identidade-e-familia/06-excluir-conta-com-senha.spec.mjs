// Journey 06 — Deleting an account that signs in with a password (module 01, identity and family). Black box against the
// real dev environment (ADR-0066): the last sign-in is really older than the five minutes the server accepts
// (RN-IDF-AUTH-010), so the journey waits for it, as a person who has the app open for a while. Nothing is mocked.
//
// Covers (requirement · scenario), as the coverage matrix of the module records:
//   RF-IDF-AUTH-010 · Conta com senha
// On the way it also sees "Senha atual errada na exclusão", which the matrix does not ask of the journeys.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';
import { typeSecret } from '../../support/secret.mjs';

const NAME = 'Lia Teste';
/** The server refuses a deletion when the last sign-in is more than five minutes old; the rest is slack for the clocks. */
const OLD_SIGN_IN = 5 * 60_000 + 15_000;
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const intro = (page) => page.getByRole('button', { name: 'Continuar com Google' });

test('[RF-IDF-AUTH-010] 06 excluir a conta com a senha atual, mais de 5 minutos depois do login', async ({ page, env, accounts }) => {
  test.setTimeout(OLD_SIGN_IN + 240_000);
  const account = await accounts.create(NAME);

  await test.step('entrar com a senha, aceitar os termos e abrir o perfil', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
  });

  await test.step('mais de 5 minutos depois do login, a confirmação reforçada leva ao pedido da senha atual', async () => {
    await page.waitForTimeout(OLD_SIGN_IN);
    await page.getByRole('link', { name: 'Seu perfil: Lia' }).click();
    await page.getByRole('button', { name: 'Excluir conta' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Excluir sua conta?' })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Excluir minha conta' }).click();
    await expect(dialog(page).getByText('Para excluir a conta, digite a sua senha atual.')).toBeVisible();
    await expect(dialog(page).getByText('Esqueci minha senha')).toBeVisible();
    // An account with a password only has no Google to confirm with.
    await expect(dialog(page).getByText('Confirmar com o Google')).toBeHidden();
  });

  await test.step('senha errada: o aviso aparece e a conta continua', async () => {
    await typeSecret(dialog(page).getByLabel('Senha atual', { exact: true }), `${account.password}x`);
    await dialog(page).getByRole('button', { name: 'Excluir minha conta' }).click();
    await expect(dialog(page).getByText('Senha atual incorreta.')).toBeVisible();
  });

  await test.step('senha certa: a conta é excluída na hora, sem repetir os passos, e a pessoa volta à entrada', async () => {
    await typeSecret(dialog(page).getByLabel('Senha atual', { exact: true }), account.password);
    await dialog(page).getByRole('button', { name: 'Excluir minha conta' }).click();
    await expect(intro(page)).toBeVisible();
  });

  await test.step('a conta não existe mais: a mesma senha não entra', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();
  });
});
