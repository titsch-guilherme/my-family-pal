// Journey 05 — An AI app that is new to the person asks for permission (module 04). Black box against the real dev
// environment (ADR-0066): two AI clients register themselves and sign in as an empty test account, as any app the person
// brings does; the Home tells it, and on the screen of the app one is allowed and the other is refused. What the server
// answers to a client in every other case is in the journeys of `e2e-channels` (ADR-0085).
//
// Covers (requirement · case):
//   RF-IA-MCP-010 · C02 Aviso no Início; C04 Permitir; C05 Recusar
import { SdkHttpError, UnauthorizedError } from '@modelcontextprotocol/client';
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';
import { answerWith, mcpClient } from '../../support/mcp-client.mjs';
import { setMcpAccess } from '../../support/test-accounts.mjs';

const ALLOWED = 'Muse de Teste';
const REFUSED = 'Cliente Desconhecido';
/** Any address of the device: the clients register it with themselves. */
const RETURN = 'http://localhost:4181/callback'; // black-box-ok: return address of the AI client, not a target

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const request = (page, name) => page.getByRole('region', { name: `${name} quer se conectar` });
const connected = (page) => page.getByRole('region', { name: 'Apps conectados' });
const notice = (page) => main(page).getByRole('region', { name: /está usando a sua conta$/ });
const screenTitle = (page) => page.getByRole('heading', { level: 1, name: 'Conectar outra IA' });

const whoAmI = async (client) => {
  const { isError = false, content, structuredContent } = await client.callTool({ name: 'get_current_user_context', arguments: {} });
  return { isError, ...(structuredContent ?? JSON.parse(content[0].text)) };
};

test('[RF-IA-MCP-010] 05 permitir ou recusar uma IA nova', async ({ page, env, accounts, browser }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Marina Teste');
  const connect = (name) => mcpClient({ mcpUrl: `${env.baseUrl}/mcp`, mcpReturn: RETURN }, name).signIn(answerWith(browser, account));
  const openScreen = async (on) => {
    await on.goto(new URL('assistant/mcp', env.appUrl).href);
    await expect(screenTitle(on)).toBeVisible();
  };

  await test.step('pré-voo: conta vazia com família, liberada e com o aviso aceito', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await setMcpAccess(env, account.email, true);
    await openScreen(page);
    await page.getByRole('button', { name: 'Entendi e quero conectar' }).click();
    await expect(connected(page)).toContainText('Nenhum app conectado');
  });

  const allowed = await connect(ALLOWED);

  await test.step('o app novo já funciona, e o primeiro aviso do Início diz que ele usa a conta; "Ver pedido" abre o pedido (C02)', async () => {
    expect(await whoAmI(allowed)).toMatchObject({ isError: false });
    await expect(async () => {
      await page.goto(new URL('home', env.appUrl).href);
      await expect(notice(page)).toBeVisible({ timeout: 8_000 });
    }).toPass({ timeout: 60_000 });
    await expect(notice(page)).toContainText(`${ALLOWED} está usando a sua conta`);
    await notice(page).getByRole('link', { name: 'Ver pedido' }).click();
    await expect(screenTitle(page)).toBeVisible();
    await expect(request(page, ALLOWED)).toContainText(/Funciona sem permissão até (hoje|amanhã), \d\d:\d\d\./);
    await expect(connected(page)).toContainText('Nenhum app conectado');
  });

  const context = await browser.newContext({ locale: 'pt-BR' });
  const other = await context.newPage();
  other.setDefaultTimeout(30_000);
  await test.step('pré-voo: o mesmo pedido está aberto em outro navegador', async () => {
    await openSignIn(other, env);
    await signInWithPassword(other, account);
    await expect(nav(other)).toBeVisible();
    await openScreen(other);
    await expect(request(other, ALLOWED)).toBeVisible();
  });

  await test.step('permitir: o pedido vira app conectado, e o app segue funcionando sem outro login (C04)', async () => {
    await page.getByRole('button', { name: `Permitir ${ALLOWED}` }).click();
    await expect(page.getByText(`${ALLOWED} conectado`)).toBeVisible();
    await expect(request(page, ALLOWED)).toHaveCount(0);
    await expect(page.getByRole('button', { name: `Desconectar ${ALLOWED}` })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('button', { name: `Desconectar ${ALLOWED}` })).toBeVisible();
    await expect(request(page, ALLOWED)).toHaveCount(0);
    expect(await whoAmI(allowed)).toMatchObject({ isError: false });
  });

  await test.step('recusar, no outro navegador, o app que já foi permitido: a tela não diz que recusou, e ele continua conectado (DIV-2880)', async () => {
    await other.getByRole('button', { name: `Recusar ${ALLOWED}` }).click();
    await expect(other.getByText('Não consegui concluir. Nada foi alterado.')).toBeVisible();
    await expect(other.getByText('Pedido recusado')).toHaveCount(0);
    await expect(other.getByRole('button', { name: `Desconectar ${ALLOWED}` })).toBeVisible();
    await expect(request(other, ALLOWED)).toHaveCount(0);
    expect(await whoAmI(allowed)).toMatchObject({ isError: false });
  });

  await test.step('recusar: o pedido some, e a chamada seguinte do app é recusada, ainda dentro das 24 horas (C05)', async () => {
    const refused = await connect(REFUSED);
    expect(await whoAmI(refused)).toMatchObject({ isError: false });
    await expect(async () => {
      await page.reload();
      await expect(request(page, REFUSED)).toBeVisible({ timeout: 8_000 });
    }).toPass({ timeout: 60_000 });
    await page.getByRole('button', { name: `Recusar ${REFUSED}` }).click();
    await expect(page.getByText('Pedido recusado')).toBeVisible();
    await expect(request(page, REFUSED)).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('button', { name: `Desconectar ${ALLOWED}` })).toBeVisible();
    await expect(page.getByText(REFUSED)).toHaveCount(0);
    // The refusal of the server, and not any failure of the network.
    // A client whose renewal still went through says it was refused again, with the status; otherwise it asks to sign in.
    const refusal = await whoAmI(refused).then(() => undefined, (error) => error);
    expect(refusal instanceof UnauthorizedError || (refusal instanceof SdkHttpError && refusal.status === 401), String(refusal)).toBe(true);
  });
  await context.close();
});
