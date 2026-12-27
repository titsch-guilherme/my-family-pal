// Journey: Bia starts the first access and gives up, comes back, and then signs in without the passkey at hand.
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { addAuthenticator, addPasskey, answerWithPasskey, chooseOwnPassword, openPassword, resumeFirstAccess, signInWithCode, signInWithPasskey, skipPasskey, tryPasskey } from '../../support/managed-login.mjs';
import { mcpClient, openIn } from '../../support/mcp-client.mjs';

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });
const entrance = (page) => page.getByRole('button', { name: 'Entrar com passkey' });

test('[RF-BKO-ACESSO-001][RF-BKO-ACESSO-002][RF-BKO-ACESSO-008] 03 sem a passkey: desistir no meio e entrar com a reserva', async ({ page, browser, env, operators }) => {
  let bia = await operators.create('Bia Teste', ['support']);

  /** Another computer: no session and none of the passkeys of the first one. */
  const elsewhere = async (use, device) => {
    const context = await browser.newContext();
    const other = await context.newPage();
    if (device) await givePasskeyDevice(other, device);
    await use(other);
    await context.close();
  };

  await test.step('RF-BKO-ACESSO-002 C02 Desistir no meio: sem os métodos, continua fora', async () => {
    await elsewhere(async (other) => {
      bia = await chooseOwnPassword(other, env, bia);
      await other.goto(env.adminUrl);
      await expect(entrance(other)).toBeVisible();
      await expect(menu(other)).toHaveCount(0);
    });
  });

  await test.step('RF-BKO-ACESSO-002 C02 Desistir no meio: o próximo login recomeça a configuração', async () => {
    await givePasskeyDevice(page);
    bia = await addAuthenticator(page, await resumeFirstAccess(page, env, bia));
  });

  await test.step('RF-BKO-ACESSO-002 C01 Configuração obrigatória: pular a passkey não abre nenhuma tela', async () => {
    await skipPasskey(page, env);
    await expect(page.getByRole('heading', { name: 'Crie sua passkey' })).toBeVisible();
    await expect(menu(page)).toHaveCount(0);
  });

  const claude = await mcpClient(env).signIn(openIn(page.context()));
  const askWhoIAm = () => claude.callTool({ name: 'get_my_operator', arguments: {} });

  await test.step('RF-BKO-ACESSO-002 C01 Configuração obrigatória: pelo MCP também não, até a passkey existir', async () => {
    const refused = await askWhoIAm();
    expect(refused.isError).toBe(true);
    expect(JSON.stringify(refused.content)).toContain('ainda não tem uma passkey');
  });

  await test.step('RF-BKO-ACESSO-002 C01 Configuração obrigatória: com a passkey criada, o painel e o MCP abrem', async () => {
    await page.getByRole('button', { name: 'Criar passkey' }).click();
    await page.waitForURL(/amazoncognito\.com/);
    await addPasskey(page, env);
    await expect(menu(page)).toContainText('Bia Teste');
    expect((await askWhoIAm()).isError ?? false).toBe(false);
  });

  await test.step('RF-BKO-ACESSO-008 C03 Sem autoatendimento: nada oferece recuperar a senha', async () => {
    await elsewhere(async (other) => {
      await other.goto(env.adminUrl);
      await other.getByRole('button', { name: 'Perdi minha passkey' }).click();
      await expect(other.getByText('Não existe recuperação por e-mail nem por senha.')).toBeVisible();
      await openPassword(other, env, bia);
      await expect(other.getByText(/forgot|reset|recover/i)).toHaveCount(0);
    });
  });

  await test.step('RF-BKO-ACESSO-001 C02 Passkey sem verificação do usuário: o login não aceita', async () => {
    await elsewhere(async (other) => {
      await tryPasskey(other, env, bia);
      // Nothing on the page tells the refusal for sure, so the proof is staying out after the time a sign-in takes.
      await other.waitForTimeout(5000);
      await expect(other.getByRole('heading', { name: 'Sign in with a passkey' })).toBeVisible();
      await other.goto(env.adminUrl);
      await expect(entrance(other)).toBeVisible();
    }, { verifies: false });
  });

  await test.step('RF-BKO-ACESSO-001 C03 Sem passkey no aparelho: entra com a senha e o código', async () => {
    await elsewhere(async (other) => {
      await signInWithCode(other, env, bia);
      await expect(menu(other)).toContainText('Bia Teste');
    });
  });

  await test.step('RF-BKO-ACESSO-008 C01 Entrar com o método de reserva e trocar a passkey', async () => {
    await elsewhere(async (other) => {
      const device = await givePasskeyDevice(other);
      const table = other.getByRole('table', { name: 'As passkeys que abrem o backoffice com o seu login.' });
      const rows = table.getByRole('row').filter({ has: other.getByRole('cell') });
      const remove = other.getByRole('button', { name: /^Remover: / });

      await signInWithCode(other, env, bia);
      await other.getByRole('link', { name: /^Minha conta/ }).click();
      await expect(rows).toHaveCount(1);
      await expect(remove).toHaveCount(0);
      await expect(other.getByText('Esta é a sua única passkey.', { exact: false })).toBeVisible();

      await other.getByRole('button', { name: 'Cadastrar outra passkey' }).click();
      await other.waitForURL(/amazoncognito\.com/);
      await addPasskey(other, env);
      await expect(rows).toHaveCount(2);
      expect(await device.passkeys()).toBe(1);

      // Newest first: the last one is of the lost device.
      await remove.last().click();
      await other.getByRole('alertdialog').getByRole('button', { name: 'Remover' }).click();
      if (await other.waitForURL(/amazoncognito\.com/, { timeout: 10_000 }).then(() => true, () => false)) await answerWithPasskey(other, env, bia);
      await expect(rows).toHaveCount(1);
      await expect(remove).toHaveCount(0);

      // What is left is the new one: it still opens the dashboard.
      await other.getByRole('button', { name: 'Sair', exact: true }).click();
      await expect(entrance(other)).toBeVisible();
      await signInWithPasskey(other, env, bia);
    });
  });
});
