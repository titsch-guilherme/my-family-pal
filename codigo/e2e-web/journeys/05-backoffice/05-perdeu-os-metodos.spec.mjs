// Journey: Bia loses the passkey and the authenticator, and an administrator resets them. What she had stops working in the
// dashboard and in the MCP client. The new provisional password goes by e-mail, and nobody reads the mail of a test
// operator, so the journey ends at the new invitation; journey 03 walks the first access that follows.
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { answerWithPasskey, firstAccess, openPassword, submitPassword } from '../../support/managed-login.mjs';
import { mcpClient, openIn } from '../../support/mcp-client.mjs';

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });

test('[RF-BKO-ACESSO-008][RF-BKO-ACESSO-002] 05 perdeu os métodos: o administrador redefine e o acesso antigo acaba', async ({ page, browser, env, operators }) => {
  const rafa = await operators.create('Rafa Teste', ['platform-admin']);
  const invited = await operators.create('Bia Teste', ['support']);
  const rowOfBia = page.getByRole('row').filter({ hasText: invited.email });

  const context = await browser.newContext();
  const other = await context.newPage();
  await givePasskeyDevice(other);
  const bia = await firstAccess(other, env, invited);
  const claude = await mcpClient(env).signIn(openIn(context));
  const askWhoIAm = () => claude.callTool({ name: 'get_my_operator', arguments: {} });

  await test.step('A Bia usa o painel e o cliente MCP', async () => {
    await expect(menu(other)).toContainText('Bia Teste');
    expect((await askWhoIAm()).isError ?? false).toBe(false);
  });

  await test.step('RF-BKO-ACESSO-008 C02 Perdeu os dois métodos: o Rafa redefine com um motivo, e a Bia volta a ser convidada', async () => {
    await givePasskeyDevice(page);
    await firstAccess(page, env, rafa);
    await menu(page).getByRole('link', { name: 'Operadores' }).click();
    await rowOfBia.getByRole('button', { name: 'Redefinir métodos: Bia Teste' }).click();
    const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
    await dialog.getByLabel('Motivo', { exact: true }).fill('Jornada E2E');
    await dialog.getByRole('button', { name: 'Redefinir', exact: true }).click();
    // The first access signs in with the password and the code, which do not count as a recent passkey.
    await answerWithPasskey(page, env, rafa);
    await expect(page.getByText('Os métodos de Bia Teste foram redefinidos.')).toBeVisible();
    await expect(rowOfBia).toContainText('Convite enviado');
  });

  await test.step('RF-BKO-ACESSO-008 C02: o que a Bia tinha aberto para, no MCP e no painel', async () => {
    const answer = await askWhoIAm().then(({ isError }) => (isError ? 'refused' : 'answered'), () => 'refused');
    expect(answer).toBe('refused');
    // By the menu: a reload ends the session of the dashboard anyway and would prove nothing.
    await menu(other).getByRole('link', { name: 'Trilha' }).click();
    await expect(other.getByRole('heading', { name: 'Sem acesso ao backoffice' })).toBeVisible();
    await expect(menu(other)).toHaveCount(0);
  });

  await test.step('RF-BKO-ACESSO-002 C01: a senha antiga não entra mais, só o convite novo', async () => {
    await openPassword(other, env, bia);
    await submitPassword(other, bia);
    await expect(other.getByText(/incorrect/i).first()).toBeVisible();
    await context.close();
  });
});
