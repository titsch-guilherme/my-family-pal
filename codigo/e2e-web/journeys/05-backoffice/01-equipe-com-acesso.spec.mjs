// Journey: a test administrator has the first access, runs the team and leaves; the invited support sees less.
import { readFile } from 'node:fs/promises';
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { answerWithPasskey, firstAccess } from '../../support/managed-login.mjs';

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });
const rowOf = (page, email) => page.getByRole('row').filter({ hasText: email });

const decide = async (page, { reason, confirm }) => {
  const dialog = page.locator('dialog[open], [role=dialog], [role=alertdialog]').last();
  await dialog.getByLabel('Motivo', { exact: true }).fill(reason);
  await dialog.getByRole('button', { name: confirm, exact: true }).click();
};

test('[RF-BKO-ACESSO-002][RF-BKO-ACESSO-005][RF-BKO-ACESSO-006][RF-BKO-ACESSO-009][RF-BKO-AUDIT-002] 01 equipe com acesso: primeiro acesso, papéis e saída', async ({ page, browser, env, operators }) => {
  const rafa = await operators.create('Rafa Teste', ['platform-admin']);
  const bia = await operators.create('Bia Teste', ['support']);
  await givePasskeyDevice(page);
  // The browser of Bia, open until the end: what she loses, she loses there.
  const context = await browser.newContext();
  const other = await context.newPage();

  await test.step('RF-BKO-ACESSO-009 C01, RF-BKO-ACESSO-002 C01: entra como convidado, com senha própria e autenticador', async () => {
    await firstAccess(page, env, rafa);
    await expect(menu(page)).toContainText('Rafa Teste');
    await expect(menu(page)).toContainText('Administrador da plataforma');
  });

  await test.step('RF-BKO-ACESSO-009 C03: a lista só tem operadores de teste', async () => {
    await menu(page).getByRole('link', { name: 'Operadores' }).click();
    await expect(rowOf(page, rafa.email)).toBeVisible();
    await expect(rowOf(page, bia.email)).toBeVisible();
    const emails = await page.getByRole('row').getByText(/@/).allInnerTexts();
    expect(emails.filter((email) => !email.startsWith('e2e-'))).toEqual([]);
  });

  await test.step('RF-BKO-ACESSO-006 C02: muda o papel da Bia', async () => {
    await rowOf(page, bia.email).getByRole('button', { name: 'Mudar papel: Bia Teste' }).click();
    await page.getByRole('dialog').getByRole('checkbox', { name: 'Curador de catálogo' }).click();
    await decide(page, { reason: 'Jornada E2E', confirm: 'Confirmar' });
    // The first access signs in with the password and the code, which do not count as a recent passkey.
    await answerWithPasskey(page, env, rafa);
    await expect(rowOf(page, bia.email)).toContainText('Curador');
  });

  await test.step('RF-BKO-ACESSO-006 C01: convida o Caio, que fica com o convite pendente', async () => {
    const email = operators.newAddress();
    await page.getByRole('button', { name: 'Convidar operador' }).click();
    const dialog = page.getByRole('dialog', { name: 'Convidar operador' });
    await dialog.getByLabel('Nome', { exact: true }).fill('Caio Teste');
    await dialog.getByLabel('E-mail de trabalho').fill(email);
    await decide(page, { reason: 'Jornada E2E', confirm: 'Enviar convite' });
    await expect(page.getByText(`Convite enviado para ${email}.`)).toBeVisible();
    await expect(rowOf(page, email)).toContainText('Leitura');
    await expect(rowOf(page, email)).toContainText('Convite enviado');
  });

  await test.step('RF-BKO-ACESSO-006 C05: quem é do suporte não vê Operadores', async () => {
    await givePasskeyDevice(other);
    await firstAccess(other, env, bia);
    await expect(menu(other)).toContainText('Bia Teste');
    await expect(menu(other).getByRole('link', { name: 'Operadores' })).toHaveCount(0);
    await test.step('RF-BKO-AUDIT-002 C02 Próprias ações: a trilha dela só tem o que ela fez', async () => {
      await menu(other).getByRole('link', { name: 'Trilha' }).click();
      const events = other.getByRole('table').getByRole('row').filter({ has: other.getByRole('cell') });
      await expect(events.first()).toContainText('Bia Teste');
      await expect(events.filter({ hasText: 'Rafa Teste' })).toHaveCount(0);
      await expect(other.getByLabel('Operador', { exact: true })).toHaveCount(0);
      await expect(other.getByRole('button', { name: 'Exportar' })).toHaveCount(0);
    });
  });

  await test.step('RF-BKO-AUDIT-002 C01 Filtros: tudo o que foi feito com a Bia em 30 dias', async () => {
    await menu(page).getByRole('link', { name: 'Trilha' }).click();
    await page.getByLabel('Período').selectOption({ label: 'Últimos 30 dias' });
    await page.getByLabel('Alvo').fill(bia.operatorId);
    await page.getByLabel('Alvo').press('Enter');
    const events = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });
    await expect(events.filter({ hasText: 'Mudou os papéis' })).toContainText('Jornada E2E');
    await expect(events.filter({ hasNotText: 'Bia Teste' })).toHaveCount(0);
  });

  await test.step('RF-BKO-AUDIT-002 C03 Exportar para o titular: quem, quando e por quê, sem os dados', async () => {
    // Test operators see the trail of one another: the reason tells this export from the one of another run.
    const reason = `Pedido do titular ${bia.operatorId}`;
    await page.getByRole('button', { name: 'Exportar', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Exportar a trilha' });
    await dialog.getByLabel('Motivo', { exact: true }).fill(reason);
    const [download] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: 'Exportar CSV' }).click()]);
    const csv = await readFile(await download.path(), 'utf8');
    expect(csv).toContain('Rafa Teste');
    expect(csv).toContain('Jornada E2E');
    expect(csv).not.toContain('catalog-curator');
    await page.getByLabel('Alvo').fill('');
    await expect(page.getByRole('row').filter({ hasText: reason }).getByRole('button', { name: 'Exportou a trilha' })).toBeVisible();
    await menu(page).getByRole('link', { name: 'Operadores' }).click();
  });

  await test.step('RF-BKO-ACESSO-006 C03: desativa a Bia, e o painel que ela tinha aberto para na hora', async () => {
    await rowOf(page, bia.email).getByRole('button', { name: 'Desativar: Bia Teste' }).click();
    await decide(page, { reason: 'Jornada E2E', confirm: 'Desativar' });
    await expect(rowOf(page, bia.email)).toContainText('Desativado');
    // By the menu: a reload ends the session of the dashboard anyway and would prove nothing.
    await menu(other).getByRole('link', { name: 'Busca' }).click();
    await other.getByRole('searchbox').fill('Teste');
    await other.getByRole('searchbox').press('Enter');
    await expect(other.getByRole('heading', { name: 'Sem acesso ao backoffice' })).toBeVisible();
    await expect(menu(other)).toHaveCount(0);
    await context.close();
    // What she did stays in the trail. Another run may have a Bia too, so the filter is her id.
    await menu(page).getByRole('link', { name: 'Trilha' }).click();
    await page.getByLabel('Operador', { exact: true }).selectOption(bia.operatorId);
    await expect(page.getByRole('table').getByRole('row').filter({ hasText: 'Bia Teste' }).first()).toBeVisible();
    await menu(page).getByRole('link', { name: 'Operadores' }).click();
  });

  await test.step('RF-BKO-ACESSO-006 C04: o último administrador não se desativa', async () => {
    await rowOf(page, rafa.email).getByRole('button', { name: 'Desativar: Rafa Teste' }).click();
    await decide(page, { reason: 'Jornada E2E', confirm: 'Desativar' });
    await expect(page.getByText('É preciso manter um administrador da plataforma ativo.')).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
  });

  await test.step('RF-BKO-ACESSO-005 C03: sai e volta ao login', async () => {
    await menu(page).getByRole('button', { name: 'Sair' }).click();
    await expect(page.getByRole('button', { name: 'Entrar com passkey' })).toBeVisible();
  });
});
