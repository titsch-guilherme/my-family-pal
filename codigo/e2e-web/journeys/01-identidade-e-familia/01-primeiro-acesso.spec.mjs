// Journey 01 — First access (module 01, identity and family). Black box against the real dev environment (ADR-0066):
// one empty test account, from the sign-in screen to the deleted account. Nothing is mocked or intercepted.
//
// Covers (requirement · scenario), as the coverage matrix of the module records:
//   RF-IDF-TESTE-001 · Conta criada pelo pré-voo; Conta nasce vazia; Chave ausente ou errada;
//                      Quem chama não escolhe o e-mail; Senha fraca
//   RF-IDF-TESTE-002 · Mesmo formulário do produto; Entrar com a conta de teste
//   RF-IDF-SENHA-003 · Entrar; Sessão igual à do login com Google; E-mail ou senha incorretos (senha errada e
//                      e-mail sem conta); Campos vazios
//   RF-IDF-TESTE-004 · Teste apaga a conta que criou; Apagar duas vezes; Só contas de teste
//   RF-IDF-AUTH-003  · Mesma conta em outro dispositivo
//   RF-IDF-AUTH-002  · Conteúdo da introdução
//   RF-IDF-AUTH-004  · Primeiro login de uma conta Google (no extra form, no family created)
//   RF-IDF-AUTH-005  · Usuário sem família e sem convite; Usuário que já participa de uma família
//   RF-IDF-AUTH-006  · Reabrir o app com sessão válida; Abrir um endereço do web-app com sessão válida
//   RF-IDF-AUTH-008  · Sair da conta; Sair da conta não é sair da família
//   RF-IDF-AUTH-009  · Introdução no web-app; Mesma regra de destino
//   RF-IDF-AUTH-010  · Itens no perfil; Único administrador ou único adulto ativo
//   RF-IDF-AUTH-011  · Primeiro acesso; Não aceita
//   RF-IDF-FAMILIA-001 · Tela de primeira família; Criar a família
//   RF-IDF-FAMILIA-008 · Único adulto ativo
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';
import { TEST_KEY_HEADER, randomPassword } from '../../support/test-accounts.mjs';

const NAME = 'Lia Teste';
const FAMILY = 'Família de Lia';
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const intro = (page) => page.getByRole('button', { name: 'Continuar com Google' });

test('[RF-IDF-TESTE-001][RF-IDF-TESTE-002][RF-IDF-SENHA-003][RF-IDF-TESTE-004][RF-IDF-AUTH-002][RF-IDF-AUTH-003][RF-IDF-AUTH-004][RF-IDF-AUTH-005][RF-IDF-AUTH-006][RF-IDF-AUTH-008][RF-IDF-AUTH-009][RF-IDF-AUTH-010][RF-IDF-AUTH-011][RF-IDF-FAMILIA-001][RF-IDF-FAMILIA-008] 01 primeiro acesso', async ({ page, env, accounts, request, browser }) => {
  const command = (name) => `${env.baseUrl}/api/family/v1/commands/${name}`;
  const withKey = { [TEST_KEY_HEADER]: env.testKey };

  const account = await test.step('pré-voo: conta de teste vazia criada pela API', async () => {
    const created = await accounts.create(NAME);
    expect(created.email).toMatch(/^e2e-[a-z0-9]{10,40}@e2e\.my-family-pal\.test$/);
    return created;
  });

  await test.step('API de conta de teste: recusa sem a chave, e-mail escolhido por quem chama e senha fraca', async () => {
    const body = { password: randomPassword(), displayName: NAME };
    expect((await request.post(command('CreateTestAccount'), { data: body })).status()).toBe(401);
    expect((await request.post(command('CreateTestAccount'), { data: body, headers: { [TEST_KEY_HEADER]: 'chave-errada' } })).status()).toBe(401);
    expect((await request.post(command('CreateTestAccount'), { data: { ...body, email: 'alguem@example.com' }, headers: withKey })).status()).toBe(400);
    expect((await request.post(command('CreateTestAccount'), { data: { ...body, password: 'curta' }, headers: withKey })).status()).toBe(400);
    // Only the reserved test domain can be deleted through this API.
    expect((await request.post(command('DeleteTestAccount'), { data: { email: 'alguem@example.com' }, headers: withKey })).status()).toBe(400);
  });

  await test.step('introdução: Google, orientação de convite, aviso legal e o formulário de e-mail e senha', async () => {
    await openSignIn(page, env);
    await expect(page.getByText('Tem um convite? Abra o link recebido.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Termos de Uso' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Política de Privacidade', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Esqueci minha senha' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Criar conta com e-mail' })).toBeVisible();
    // Empty fields: the button stays disabled.
    await expect(page.getByRole('button', { name: 'Entrar com e-mail' })).toBeDisabled();
  });

  await test.step('senha errada: uma mensagem só, sem dizer qual parte errou', async () => {
    await signInWithPassword(page, account, 'senha-errada-de-proposito-1!');
    await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();
    await expect(intro(page)).toBeVisible();
    // An e-mail with no account gets the very same message: nothing tells which of the two was wrong.
    await signInWithPassword(page, { email: `ninguem-${Date.now()}@example.test`, password: account.password });
    await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();
    await expect(intro(page)).toBeVisible();
  });

  await test.step('entrar: a conta nasce vazia e para nos termos, sem formulário de cadastro', async () => {
    await signInWithPassword(page, account);
    await expect(page.getByRole('heading', { name: 'Antes de começar' })).toBeVisible();
    await expect(page.getByText('Olá, Lia')).toBeVisible();
    await expect(page.getByRole('link', { name: /Termos de Uso/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Política de Privacidade/ })).toBeVisible();
  });

  await test.step('não aceitar: a conta não é criada e a pessoa volta à entrada', async () => {
    await page.getByRole('button', { name: 'Não aceito' }).click();
    // The sign-out goes through Cognito and reloads the page; the refusal still shows after it.
    await expect(page.getByText('Conta não criada', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Voltar ao início' }).click();
    await expect(intro(page)).toBeVisible();
    await signInWithPassword(page, account);
    // Nothing was registered: the terms come again.
    await expect(page.getByRole('heading', { name: 'Antes de começar' })).toBeVisible();
  });

  await test.step('aceitar: conta criada, sem família; destino é "Criar sua família" com o nome sugerido', async () => {
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
    await expect(page.getByLabel('Nome da família')).toHaveValue(FAMILY);
    await expect(page.getByText('Tem um convite?')).toBeVisible();
    await expect(page.getByText('Abra o link recebido para entrar na família de quem convidou.')).toBeVisible();
  });

  await test.step('perfil sem família: sair da conta e excluir conta ao alcance; sair leva à entrada', async () => {
    await page.getByRole('link', { name: 'Seu perfil: Lia' }).click();
    await expect(page.getByText(`${NAME} (você)`)).toBeVisible();
    await expect(page.getByText(account.email)).toBeVisible();
    await expect(page.getByText('nenhuma ainda')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Excluir conta' })).toBeVisible();
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await expect(dialog(page).getByText('Sair da conta neste dispositivo?')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Sair da conta' }).click();
    await expect(intro(page)).toBeVisible();
  });

  await test.step('entrar de novo: a conta existe, os termos não voltam, destino segue sem família', async () => {
    await signInWithPassword(page, account);
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
  });

  await test.step('criar a família: único membro, ativo e administrador', async () => {
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' }).click();
    await expect(page.getByText(FAMILY).first()).toBeVisible();
    await expect(page.getByText(`${NAME} (você)`)).toBeVisible();
    await expect(page.getByText('Administrador').first()).toBeVisible();
    await expect(page.getByText('Adicionar membro').first()).toBeVisible();
  });

  await test.step('abrir um endereço direto (aba nova, recarga e o login com returnTo): a sessão continua', async () => {
    // The session lives in the HttpOnly cookie of the token handler (PQ-062, DEC-300): any full page load keeps it.
    const tab = await page.context().newPage();
    try {
      await tab.goto(`${env.appUrl}family`);
      await expect(tab.getByText(`${NAME} (você)`)).toBeVisible();
      await expect(intro(tab)).toBeHidden();
      await tab.reload();
      await expect(tab.getByText(`${NAME} (você)`)).toBeVisible();
      // The address of the bug report: the sign-in page with returnTo sends a signed-in person to the destination.
      await tab.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent('/family')}`);
      await expect(tab.getByText(`${NAME} (você)`)).toBeVisible();
      await expect(tab).toHaveURL(/\/app\/family$/);
    } finally {
      await tab.close();
    }
  });

  await test.step('mesma conta em outro navegador: mesma pessoa, mesma família', async () => {
    const other = await browser.newContext({ locale: 'pt-BR' });
    try {
      const second = await other.newPage();
      await openSignIn(second, env);
      await signInWithPassword(second, account);
      await second.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' }).click();
      await expect(second.getByText(FAMILY).first()).toBeVisible();
      await expect(second.getByText(`${NAME} (você)`)).toBeVisible();
    } finally {
      await other.close();
    }
  });

  await test.step('perfil próprio com família: sair da família, sair da conta e excluir conta', async () => {
    await page.getByRole('link', { name: `${NAME} (você)` }).click();
    await expect(page.getByText('Você é o único adulto da família. Se sair, a família é excluída.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sair da família' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sair da conta' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Excluir conta' })).toBeVisible();
  });

  await test.step('sair da conta não é sair da família: ao entrar de novo, mesma família e mesmo papel', async () => {
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await expect(dialog(page).getByText('Você continua na família e pode entrar de novo quando quiser.')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Sair da conta' }).click();
    await expect(intro(page)).toBeVisible();
    await signInWithPassword(page, account);
    // With a family, the destination is the main area, not "Criar sua família".
    const family = page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' });
    await expect(family).toBeVisible();
    await family.click();
    await expect(page.getByText(`${NAME} (você)`)).toBeVisible();
    await expect(page.getByText('Administrador').first()).toBeVisible();
  });

  await test.step('único adulto sai da família: a confirmação avisa que a família é excluída', async () => {
    await page.getByRole('link', { name: `${NAME} (você)` }).click();
    await page.getByRole('button', { name: 'Sair da família' }).click();
    await expect(dialog(page).getByText('Sair e excluir a família?')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Sair e excluir a família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
  });

  await test.step('excluir conta como único administrador: a confirmação diz que a família deixa de existir', async () => {
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' }).click();
    await page.getByRole('link', { name: `${NAME} (você)` }).click();
    await page.getByRole('button', { name: 'Excluir conta' }).click();
    await expect(dialog(page).getByText('Excluir sua conta e a família?')).toBeVisible();
    await expect(dialog(page).getByText(`a ${FAMILY} deixa de existir`, { exact: false })).toBeVisible();
    // The last sign-in was minutes ago, inside the reauthentication window of the server (RN-IDF-AUTH-003).
    await dialog(page).getByRole('button', { name: 'Excluir conta e família' }).click();
    await expect(intro(page)).toBeVisible();
  });
  await test.step('apagar a conta de teste pela API é idempotente', async () => {
    const first = await request.post(command('DeleteTestAccount'), { data: { email: account.email }, headers: withKey });
    expect(first.status()).toBe(200);
    const again = await request.post(command('DeleteTestAccount'), { data: { email: account.email }, headers: withKey });
    expect(again.status()).toBe(200);
    expect((await again.json()).result.deleted).toBe(false);
  });
  // Cleanup: the `accounts` fixture deletes the test account by the API, pass or fail (RF-IDF-TESTE-004).
});
