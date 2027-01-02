// Journey 08 — Signing in with a password and changing it (module 01). Black box against the real dev environment
// (ADR-0066): the entry screen offers the account with a password; Ana invites Rui, who opens the link without a session
// and accepts with the password; Ana changes her password and the other browser is signed out. Nothing is mocked.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IDF-SENHA-001 · C01 Entrada para criar conta
//   RF-IDF-SENHA-003 · C07 Entrar a partir do convite
//   RF-IDF-SENHA-007 · C01 Item no perfil; C03 Trocar; C04 Senha atual errada
import { expect, openSignIn, signInWithPassword, skipModuleTour, test } from '../../support/journey.mjs';
import { typeSecret } from '../../support/secret.mjs';

const SETTLED = { timeout: 20_000 };
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const google = (page) => button(page, 'Continuar com Google');
const familyTab = (page) => nav(page).getByRole('link', { name: 'Família', exact: true });
const members = (page) => main(page).getByRole('link', { name: /\(você\)|Conta Google ·|Convite/ });
const refuseCookies = (page) => page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

const openChangePassword = async (page) => {
  await familyTab(page).click();
  await members(page).filter({ hasText: '(você)' }).click();
  await main(page).getByRole('link', { name: 'Trocar senha' }).click();
  await expect(page.getByRole('heading', { name: 'Trocar senha', level: 1 })).toBeVisible();
};
const fillChange = async (page, { current, next }) => {
  await typeSecret(page.getByLabel('Senha atual', { exact: true }), current);
  await typeSecret(page.getByLabel('Nova senha', { exact: true }), next);
};

test('[RF-IDF-SENHA-001][RF-IDF-SENHA-003][RF-IDF-SENHA-007] 08 entrar com senha pelo convite e trocar a senha', async ({ page, env, accounts, browser }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  const ana = await accounts.create('Ana Teste');
  const rui = await accounts.create('Rui Teste');
  /** Another password of this run only, as strong as the first. */
  const changed = { ...ana, password: `${ana.password}N9` };
  const newBrowser = async () => {
    const context = await browser.newContext({ locale: 'pt-BR' });
    const other = await context.newPage();
    other.setDefaultTimeout(30_000);
    return other;
  };

  await test.step('a entrada oferece o Google, o e-mail com a senha e "Criar conta com e-mail" (SENHA-001 C01)', async () => {
    await openSignIn(page, env);
    await expect(google(page)).toBeVisible();
    await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Senha', { exact: true })).toBeVisible();
    await expect(button(page, 'Entrar com e-mail')).toBeVisible();
    await page.getByRole('link', { name: 'Criar conta com e-mail' }).click();
    await expect(page.getByRole('heading', { name: 'Criar conta', level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'Entrar', exact: true }).click();
    await expect(google(page)).toBeVisible();
  });

  const invite = await test.step('pré-voo: Ana entra, cria a família e compartilha um convite para Rui', async () => {
    await signInWithPassword(page, ana);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await refuseCookies(page);
    await familyTab(page).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Rui');
    await button(page, 'Compartilhar convite').click();
    const link = page.getByRole('dialog').getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(/\/invite\//);
    const token = new URL(await link.inputValue()).pathname.split('/').pop();
    await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).first().click();
    return new URL(`invite/${token}`, env.appUrl).href;
  });

  const guest = await newBrowser();
  await test.step('Rui abre o convite sem sessão, entra com e-mail e senha, e o convite segue sem outro toque (SENHA-003 C07)', async () => {
    await skipModuleTour(guest);
    await guest.goto(invite);
    await expect(guest.getByRole('heading', { name: 'Entre na família de Ana' })).toBeVisible();
    await guest.getByRole('link', { name: 'Entrar com e-mail e aceitar' }).click();
    await signInWithPassword(guest, rui);
    await expect(familyTab(guest)).toBeVisible(SETTLED);
    await refuseCookies(guest);
    await familyTab(guest).click();
    await expect(members(guest)).toHaveCount(2);
    await expect(members(guest).filter({ hasText: 'Rui (você)' })).toBeVisible();
  });

  const other = await newBrowser();
  await test.step('pré-voo: Ana entra também em outro navegador', async () => {
    await openSignIn(other, env);
    await signInWithPassword(other, ana);
    await expect(other).toHaveURL(/\/home$/);
  });

  await test.step('o perfil mostra "Trocar senha" junto de "Sair da conta" e "Excluir conta" (SENHA-007 C01)', async () => {
    await familyTab(page).click();
    await members(page).filter({ hasText: '(você)' }).click();
    await expect(main(page).getByRole('link', { name: 'Trocar senha' })).toBeVisible();
    for (const name of ['Sair da conta', 'Excluir conta']) await expect(button(page, name)).toBeVisible();
  });

  await test.step('senha atual errada: o aviso fica no campo e nada muda (SENHA-007 C04)', async () => {
    await openChangePassword(page);
    await fillChange(page, { current: `${ana.password}x`, next: changed.password });
    await button(page, 'Salvar').click();
    await expect(page.getByText('Senha atual incorreta.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Trocar senha', level: 1 })).toBeVisible();
  });

  await test.step('senha trocada: esta sessão continua, e a do outro navegador é encerrada (SENHA-007 C03)', async () => {
    await fillChange(page, { current: ana.password, next: changed.password });
    await button(page, 'Salvar').click();
    await expect(page.getByText('Senha trocada. Saímos da sua conta nos outros aparelhos.')).toBeVisible();
    await page.reload();
    await expect(main(page).getByRole('link', { name: 'Trocar senha' })).toBeVisible(SETTLED);
    await other.reload();
    await expect(google(other)).toBeVisible(SETTLED);
  });

  // Cognito revokes by the second: a sign-in in the same second as the global sign-out fell with it, in two of five tries.
  // Four more, five in all: Cognito refuses the sixth change of the same account in a row (429, "Muitas tentativas").
  const latest = await test.step('trocas seguidas: nenhuma derruba esta sessão (SENHA-007 C03, DIV-2885)', async () => {
    let current = changed.password;
    for (const round of [1, 2, 3, 4]) {
      const next = `${ana.password}R${round}`;
      await openChangePassword(page);
      await fillChange(page, { current, next });
      await button(page, 'Salvar').click();
      await expect(page.getByText('Senha trocada. Saímos da sua conta nos outros aparelhos.')).toBeVisible();
      await page.reload();
      await expect(main(page).getByRole('link', { name: 'Trocar senha' })).toBeVisible(SETTLED);
      current = next;
    }
    return { ...ana, password: current };
  });

  await test.step('a senha antiga não entra mais, e a nova entra', async () => {
    await signInWithPassword(other, ana);
    await expect(other.getByText('E-mail ou senha incorretos.')).toBeVisible();
    await signInWithPassword(other, latest);
    await expect(nav(other)).toBeVisible(SETTLED);
  });

  await test.step('as falhas da senha atual contam para o bloqueio: depois de cinco, a tela pede para esperar (SENHA-007 C04)', async () => {
    await openChangePassword(guest);
    await fillChange(guest, { current: `${rui.password}x`, next: `${rui.password}N9` });
    const tooMany = guest.getByText('Muitas tentativas. Espere alguns minutos e tente de novo.');
    const wrong = guest.getByText('Senha atual incorreta.');
    let refusals = 0;
    while (refusals < 10) {
      await button(guest, 'Salvar').click();
      await expect(button(guest, 'Salvar')).toBeEnabled();
      await expect(tooMany.or(wrong)).toBeVisible();
      if (await tooMany.isVisible()) break;
      refusals += 1;
    }
    await expect(tooMany).toBeVisible();
    expect(refusals).toBeGreaterThanOrEqual(4);
  });
});
