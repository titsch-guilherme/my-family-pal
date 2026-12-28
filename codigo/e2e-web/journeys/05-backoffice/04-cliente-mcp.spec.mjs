// Journey: an operator connects an MCP client with the sign-in of the dashboard, sees where that sign-in is open, cuts one
// client and then leaves them all.
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { firstAccess, signInWithCode } from '../../support/managed-login.mjs';
import { mcpClient, openIn } from '../../support/mcp-client.mjs';

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });

test('[RF-BKO-MCP-003][RF-BKO-MCP-007][RF-BKO-ACESSO-003][RF-BKO-ACESSO-007] 04 cliente MCP: conectar, desconectar e sair de todos', async ({ page, browser, env, operators }) => {
  const invited = await operators.create('Bia Teste', ['support']);
  await givePasskeyDevice(page);
  const bia = await firstAccess(page, env, invited);
  await expect(menu(page)).toContainText('Bia Teste');

  const claude = mcpClient(env);
  let connected;

  await test.step('RF-BKO-ACESSO-003 C01 MCP com a sessão já aberta: conecta sem digitar nada e age como a Bia', async () => {
    connected = await claude.signIn(openIn(page.context()));
    const { isError, structuredContent } = await connected.callTool({ name: 'get_my_operator', arguments: {} });
    expect(isError ?? false).toBe(false);
    expect(structuredContent.data).toMatchObject({ channel: 'mcp', operator: { operatorId: bia.operatorId, roles: ['support'] } });
  });

  await test.step('RF-BKO-ACESSO-007 C03, RF-BKO-MCP-003 C01: o cliente lista só as ferramentas do Suporte', async () => {
    const names = (await connected.listTools()).tools.map(({ name }) => name);
    expect(names).toContain('get_my_operator');
    expect(names.filter((name) => /batch|operators$|invite_operator/.test(name))).toEqual([]);
  });

  await test.step('RF-BKO-ACESSO-003 C02 API por um script, RF-BKO-ACESSO-007 C02: o token vale na API, que recusa o que o papel não permite', async () => {
    const query = (name) => fetch(`${env.adminUrl}/api/backoffice/v1/queries/${name}`, { headers: { authorization: `Bearer ${claude.token()}` } });
    expect((await query('AdminGetMyOperator')).status).toBe(200);
    const refused = await query('AdminListOperators');
    expect([refused.status, (await refused.json()).code]).toEqual([403, 'role_not_allowed']);
  });

  const rowOf = (client) => page.getByRole('table').getByRole('row').filter({ hasText: client });
  const openAccount = async () => {
    await menu(page).getByRole('link', { name: 'Minha conta, Bia Teste' }).click();
    await expect(page.getByRole('heading', { name: 'Clientes conectados' })).toBeVisible();
  };

  await test.step('RF-BKO-MCP-007 C01 Lista de clientes: o painel e o Claude Code, com data e último uso', async () => {
    await openAccount();
    await expect(rowOf('Painel')).toContainText('Esta sessão');
    await expect(rowOf('Claude Code').getByRole('cell', { name: /hoje|agora/i }).first()).toBeVisible();
  });

  /** The client asks for a new sign-in instead of answering. */
  const expectRefused = () => expect(connected.callTool({ name: 'get_my_operator', arguments: {} })).rejects.toThrow();

  await test.step('RF-BKO-MCP-007 C02 Desconectar: a chamada seguinte dele é recusada, e o painel continua', async () => {
    await page.getByRole('button', { name: 'Desconectar: Claude Code' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Desconectar', exact: true }).click();
    await expect(page.getByText('Claude Code foi desconectado.')).toBeVisible();
    await expect(rowOf('Claude Code')).toHaveCount(0);
    await expectRefused();
    // Another page and back, so the dashboard calls the API again. A reload would end its session, which lives in memory.
    await menu(page).getByRole('link', { name: 'Trilha' }).click();
    await expect(page.getByRole('heading', { name: 'Clientes conectados' })).toHaveCount(0);
    await openAccount();
    await expect(rowOf('Painel')).toContainText('Esta sessão');
  });

  const other = await (await browser.newContext()).newPage();

  await test.step('RF-BKO-ACESSO-003 C04 Sair de tudo: o cliente e o painel param, também o que ainda não tinha chamado a API', async () => {
    await signInWithCode(other, env, bia);
    connected = await mcpClient(env).signIn(openIn(other.context()));
    await page.getByRole('button', { name: 'Sair de todos os aparelhos e clientes' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Sair de todos', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Entrar com passkey' })).toBeVisible();
    await expectRefused();
  });

  await test.step('RF-BKO-ACESSO-003 C04: quem entra de novo volta a ter acesso, também no navegador onde o Cognito ainda conhece a Bia', async () => {
    connected = await mcpClient(env).signIn(openIn(other.context()));
    const { structuredContent } = await connected.callTool({ name: 'get_my_operator', arguments: {} });
    expect(structuredContent.data.operator.operatorId).toBe(bia.operatorId);
    await other.context().close();
  });
});
