// Journey 03 — Connecting another AI, on the screen of the app (module 04). Black box against the real dev environment
// (ADR-0066): an empty test account sees nothing about it until the access is granted, reads the notice, accepts it,
// finds how to connect the first app and goes back on the acceptance. What the server answers to the AI client is in the
// journeys of `e2e-channels` (ADR-0085).
//
// Covers (requirement · case):
//   RF-IA-MCP-002 · C03 Quem não foi liberado não vê a opção
//   RF-IA-MCP-003 · C03 Aceite registrado; C04 Voltar atrás
//   RF-IA-MCP-007 · C03 Nenhum cliente
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';
import { setMcpAccess } from '../../support/test-accounts.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const entry = (page) => page.getByRole('link', { name: 'Conectar outra IA' });
const notice = (page) => page.getByRole('region', { name: 'Antes de conectar' });
const accept = (page) => page.getByRole('button', { name: 'Entendi e quero conectar' });
const accessRead = (page) => page.waitForResponse((r) => r.url().includes('/queries/GetMyMcpAccess') && r.ok());

/** Opens the conversations and waits for what the service says of the access: only then a missing entry means something. */
const openConversations = async (page) => {
  await nav(page).getByRole('link', { name: 'Assistente', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
  const read = accessRead(page);
  await page.getByRole('link', { name: 'Conversas', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Conversas' })).toBeVisible();
  return (await (await read).json()).access;
};

test('[RF-IA-MCP-002] [RF-IA-MCP-003] [RF-IA-MCP-007] 03 conectar outra IA', async ({ page, env, accounts }) => {
  let account;

  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('sem a liberação, a entrada não aparece em Conversas (MCP-002 C03)', async () => {
    expect(await openConversations(page)).toBe('not_granted');
    await expect(page.getByRole('link', { name: 'Ações do assistente' })).toBeVisible();
    await expect(entry(page)).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  await test.step('liberada, a entrada aparece e leva ao aviso, ainda sem o endereço', async () => {
    await setMcpAccess(env, account.email, true);
    // The access is granted outside the app: the person sees it the next time they open the screen.
    await expect(async () => {
      await page.reload();
      await expect(entry(page)).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
    await entry(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Conectar outra IA' })).toBeVisible();
    await expect(notice(page)).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Endereço do servidor (MCP)' })).toHaveCount(0);
  });

  await test.step('o aceite vai com o fuso do aparelho e continua registrado, com a data, ao abrir de novo (MCP-003 C03)', async () => {
    const sent = page.waitForRequest((r) => r.url().includes('/commands/AcceptMcpNotice'));
    await accept(page).click();
    expect((await sent).postDataJSON()).toMatchObject({ noticeVersion: expect.any(Number), timeZone: 'America/Sao_Paulo' });
    // The day of the person's time zone, which is the one of the browser.
    const today = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
    const accepted = page.getByText(`Você aceitou o aviso em ${today}`);
    await expect(accepted).toBeVisible();
    await page.reload();
    await expect(accepted).toBeVisible();
    await expect(accept(page)).toHaveCount(0);
  });

  await test.step('sem nenhum app conectado, a tela mostra como conectar o primeiro (MCP-007 C03)', async () => {
    await expect(page.getByRole('textbox', { name: 'Endereço do servidor (MCP)' })).toHaveValue(`${env.baseUrl}/mcp`);
    await expect(page.getByRole('region', { name: 'Como conectar' }).getByRole('listitem')).toHaveCount(4);
    const apps = page.getByRole('region', { name: 'Apps conectados' });
    await expect(apps).toContainText('Nenhum app conectado');
    await expect(apps).toContainText('Siga os passos acima para conectar o primeiro.');
  });

  await test.step('retirado o aceite, o aviso volta e o endereço some, também ao abrir de novo (MCP-003 C04)', async () => {
    await page.getByRole('button', { name: 'Retirar o aceite' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Retirar e desconectar' }).click();
    await expect(page.getByText('Aceite retirado. Apps desconectados.')).toBeVisible();
    await expect(notice(page)).toBeVisible();
    await page.reload();
    await expect(notice(page)).toBeVisible();
    await expect(accept(page)).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Endereço do servidor (MCP)' })).toHaveCount(0);
  });
});
