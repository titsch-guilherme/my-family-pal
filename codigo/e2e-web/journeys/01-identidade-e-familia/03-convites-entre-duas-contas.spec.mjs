// Journey 03 — Invites and roles between accounts (module 01, identity and family). Black box against the real dev
// environment (ADR-0066): every account starts empty, each one in its own browser context, as on separate devices.
// Nothing is mocked or intercepted.
//
// The Google button of the invite screen leaves the app for the Google sign-in, which the E2E does not drive
// (ADR-0066). A test account reaches the same place by the sign-in screen with the invite as the destination: the
// screen signs in and comes back to the invite, which is accepted without a second click.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IDF-AUTH-005 · C02 Login iniciado pelo aceite de convite
//   RF-IDF-AUTH-010 · C02 Excluir conta
//   RF-IDF-MEMBRO-001 · C03 Membro adulto adiciona dependente
//   RF-IDF-MEMBRO-006 · C01 Desvincular
//   RF-IDF-MEMBRO-007 · C01 Converter com conta vinculada
//   RF-IDF-MEMBRO-008 · C01 Administrador abre perfil de adulto
//   RF-IDF-MEMBRO-009 · C03 Administrador corrige nome de pendente
//   RF-IDF-MEMBRO-010 · C01 Interface esconde ações não permitidas; C02 Servidor recusa mesmo sem a interface
//   RF-IDF-CONVITE-001 · C01 Formulário de adicionar membro; C02 Botão principal para adulto; C03 Botão principal para dependente; C04 Aviso ao marcar "É dependente"; C05 Nome obrigatório; C06 Membro adiciona só dependente
//   RF-IDF-CONVITE-003 · C01 Membro pendente aparece na lista; C02 Folha de compartilhamento fechada sem enviar
//   RF-IDF-CONVITE-004 · C04 O link funciona em qualquer ambiente; C06 Continuar no navegador ou link aberto no computador
//   RF-IDF-CONVITE-006 · C01 Reenviar convite válido
//   RF-IDF-CONVITE-007 · C01 Cancelar convite; C02 Link cancelado aberto depois
//   RF-IDF-CONVITE-009 · C01 Convite válido; C02 Sem recusa explícita
//   RF-IDF-CONVITE-010 · C01 Aceite com login; C02 Aceite com sessão já aberta e sem família
//   RF-IDF-CONVITE-011 · C01 Convite expirado, usado, cancelado ou inexistente; C02 Token inexistente não revela nada
//   (RF-IDF-CONVITE-012 C01 não conta: a jornada passa pelo caso, mas o app mostra "Aceitar convite" antes da
//   mensagem, e o requisito pede a mensagem ao abrir o link. Defeito conhecido, a corrigir no próximo PR.)
//   RF-IDF-CONVITE-013 · C01 Conta participa de outra família; C02 Trocar de família; C03 Saída bloqueada
//   RF-IDF-CONVITE-015 · C02 Navegador sem compartilhamento do sistema; C03 Feedback visual ao copiar o link
//   RF-IDF-FAMILIA-001 · C03 Desistir e usar um convite
//   RF-IDF-FAMILIA-002 · C02 Lista vista por um membro sem papel de administrador
//   RF-IDF-FAMILIA-003 · C02 Sem permissão
//   RF-IDF-FAMILIA-004 · C01 Promover adulto ativo; C02 Alvo inválido
//   RF-IDF-FAMILIA-005 · C01 Rebaixar outro administrador; C02 Último administrador
//   RF-IDF-FAMILIA-006 · C01 Remover adulto ativo; C03 Remover administrador mantendo ao menos um; C04 Membro pendente
//   RF-IDF-FAMILIA-008 · C01 Membro sai; C02 Último administrador com outros adultos
// Still to cover on the web: RF-IDF-CONVITE-004 C02 (the store button needs a published app) and RF-IDF-MEMBRO-010 C03
// (the assistant).
import { devices } from '@playwright/test';
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const ADMIN = 'Ana Teste';
const GUEST = 'Rui Teste';
const THIRD = 'Eva Teste';
const FAMILY = 'Família de Ana';
const UNAVAILABLE = 'Este convite não está mais disponível';
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const familyTab = (page) => page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' });
/** Rows of the member list: each one is a link whose text carries the description of the member. */
const members = (page) => page.getByRole('link', { name: /Conta Google ·|Menor de idade|Convite/ });
const tokenOf = (url) => new URL(url).pathname.split('/').pop();
const member = (page, name) => members(page).filter({ hasText: name });

/** What another account did reaches this screen by "Atualizar": presses it until `check` holds. */
const seen = async (page, check) => {
  await expect(async () => {
    await page.getByRole('button', { name: 'Atualizar' }).click({ timeout: 5_000 });
    await check(3_000);
  }).toPass({ timeout: 60_000 });
};
const confirm = (page, name) => dialog(page).getByRole('button', { name, exact: true }).click();

/** Signs in on the sign-in screen with `path` (inside the app) as the destination after the sign-in. */
const signInTo = async (page, env, account, path) => {
  await page.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(path)}`);
  await signInWithPassword(page, account);
};

/** The admin invites an adult by name and gets the link of the invite from the share dialog. */
const invite = async (page, name) => {
  await page.getByRole('link', { name: 'Adicionar membro' }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'Compartilhar convite' }).click();
  const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
  await expect(link).toHaveValue(/\/invite\//);
  const url = await link.inputValue();
  await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
  await seen(page, async (timeout) => expect(member(page, name)).toBeVisible({ timeout }));
  return url;
};

test('[RF-IDF-AUTH-005][RF-IDF-AUTH-010][RF-IDF-MEMBRO-001][RF-IDF-MEMBRO-006][RF-IDF-MEMBRO-007][RF-IDF-MEMBRO-008][RF-IDF-MEMBRO-009][RF-IDF-MEMBRO-010][RF-IDF-CONVITE-001][RF-IDF-CONVITE-003][RF-IDF-CONVITE-004][RF-IDF-CONVITE-006][RF-IDF-CONVITE-007][RF-IDF-CONVITE-009][RF-IDF-CONVITE-010][RF-IDF-CONVITE-011][RF-IDF-CONVITE-013][RF-IDF-CONVITE-015][RF-IDF-FAMILIA-001][RF-IDF-FAMILIA-002][RF-IDF-FAMILIA-003][RF-IDF-FAMILIA-004][RF-IDF-FAMILIA-005][RF-IDF-FAMILIA-006][RF-IDF-FAMILIA-008] 03 convites e papéis entre contas', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  // Copying the link uses the clipboard of the browser, which the person allows once.
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const admin = await accounts.create(ADMIN);
  const guest = await accounts.create(GUEST);
  const guestContext = await browser.newContext();
  const guestPage = await guestContext.newPage();
  const third = await accounts.create(THIRD);
  const thirdContext = await browser.newContext();
  const thirdPage = await thirdContext.newPage();
  for (const p of [page, guestPage, thirdPage]) p.setDefaultTimeout(30_000);

  await test.step('pré-voo: a administradora entra, aceita os termos e cria a família', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await familyTab(page).click();
    await expect(members(page)).toHaveCount(1);
  });

  const first = await test.step('adicionar membro adulto: nome obrigatório, convite por link, link copiado e membro pendente na lista', async () => {
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await expect(page.getByRole('heading', { name: 'Adicionar membro' })).toBeVisible();
    await expect(page.getByPlaceholder('Como a família vai ver')).toBeVisible();
    await expect(page.getByText('Obrigatório. Até 60 caracteres.')).toBeVisible();
    await expect(page.getByRole('checkbox', { name: /É dependente/ })).not.toBeChecked();
    await expect(page.getByText('Convite por link')).toBeVisible();
    await expect(page.getByText('Você copia o link e envia pelo app que preferir', { exact: false })).toBeVisible();
    // Without a name there is nothing to send.
    await expect(page.getByRole('button', { name: 'Compartilhar convite' })).toBeDisabled();
    await page.getByLabel('Nome', { exact: true }).fill('Rui');
    // Marking "É dependente" swaps the invite for the dependent's notice and button; unmarking brings the invite back.
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await expect(page.getByText('Você é responsável pelo perfil e pelos dados deste dependente.', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Adicionar à família' })).toBeVisible();
    await page.getByRole('checkbox', { name: /É dependente/ }).uncheck();
    await page.getByRole('button', { name: 'Compartilhar convite' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Compartilhar convite' })).toBeVisible();
    await expect(dialog(page).getByText('Copie o link e envie para Rui pelo app que preferir. Vale por 7 dias e só pode ser usado uma vez.')).toBeVisible();
    const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(new RegExp(`^${env.baseUrl}/invite/[\\w-]{20,}$`));
    const url = await link.inputValue();
    await dialog(page).getByRole('button', { name: 'Copiar link' }).click();
    await expect(dialog(page).getByRole('button', { name: 'Link copiado' })).toBeVisible();
    await expect(page.getByText('Link copiado. Cole na conversa com Rui.')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await expect(page.getByText('Convite pronto para Rui. Aparece como Pendente até aceitar.')).toBeVisible();
    await expect(members(page)).toHaveCount(2);
    await expect(member(page, 'Rui')).toContainText('Convite compartilhado · aguardando');
    await expect(member(page, 'Rui')).toContainText('Pendente');
    return url;
  });

  await test.step('perfil do pendente: situação e validade, corrigir o nome, compartilhar de novo o mesmo link e cancelar', async () => {
    await member(page, 'Rui').click();
    await expect(page.getByText('Vale até', { exact: false })).toBeVisible();
    await expect(page.getByText('enviado no convite (por segurança, não fica guardado)')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tornar administrador' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Remover da família' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Corrigir nome' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Rui Lima');
    await expect(dialog(page).getByText('O convite passa a mostrar “Você aparecerá como Rui Lima”.')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Rui Lima', level: 2 })).toBeVisible();
    await expect(member(page, 'Rui Lima')).toBeVisible();
    await page.getByRole('button', { name: 'Compartilhar convite' }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Link do convite' })).toHaveValue(first);
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await page.getByRole('button', { name: 'Cancelar convite' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Cancelar o convite de Rui Lima?' })).toBeVisible();
    await expect(dialog(page).getByText('O link deixa de funcionar e Rui Lima sai da lista.')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Manter convite' }).click();
    await page.getByRole('button', { name: 'Cancelar convite' }).click();
    await dialog(page).getByRole('button', { name: 'Cancelar convite' }).click();
    await expect(page.getByText('Convite cancelado.')).toBeVisible();
    await expect(members(page)).toHaveCount(1);
  });

  const body = 'Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite.';
  await test.step('link cancelado e link que nunca existiu mostram a mesma tela, na página do link e no app, sem dizer o motivo', async () => {
    for (const url of [first, `${env.baseUrl}/invite/nunca-existiu-${Date.now()}`, `${env.appUrl}invite/${tokenOf(first)}`, `${env.appUrl}invite/nunca-existiu-${Date.now()}`]) {
      await guestPage.goto(url);
      await expect(guestPage.getByRole('heading', { name: UNAVAILABLE })).toBeVisible();
      await expect(guestPage.getByText(body)).toBeVisible();
    }
  });

  const second = await test.step('novo convite para a mesma pessoa', async () => invite(page, 'Rui'));

  await test.step('link válido aberto no computador: a página do link mostra o convite e deixa continuar no navegador', async () => {
    expect(second).not.toBe(first);
    await guestPage.goto(second);
    await expect(guestPage.getByText('Convite de Ana')).toBeVisible();
    await expect(guestPage.getByRole('heading', { name: 'Entre na família de Ana' })).toBeVisible();
    await expect(guestPage.getByText('Você aparecerá como Rui. Para aceitar, instale o app ou continue aqui no navegador.')).toBeVisible();
    await expect(guestPage.getByText('Para usar o app, abra este link no celular. Você também pode aceitar o convite aqui no navegador.')).toBeVisible();
    await guestPage.getByRole('link', { name: 'Continuar no navegador' }).click();
    await expect(guestPage).toHaveURL(`${env.appUrl}invite/${tokenOf(second)}`);
  });

  await test.step('convite válido no app, sem sessão: quem convida, como a pessoa aparece e só a ação de aceitar', async () => {
    await expect(guestPage.getByText('Convite de Ana')).toBeVisible();
    await expect(guestPage.getByRole('heading', { name: 'Entre na família de Ana' })).toBeVisible();
    await expect(guestPage.getByText('Você aparecerá como', { exact: false })).toContainText('Rui');
    await expect(guestPage.getByText('Ao continuar, você concorda com os', { exact: false })).toBeVisible();
    await expect(guestPage.getByRole('button', { name: 'Entrar com Google e aceitar' })).toBeVisible();
    // There is no way to refuse: who does not want the invite just leaves it.
    await expect(guestPage.getByRole('main').getByRole('button', { name: /Recusar|Rejeitar|Não aceitar/ })).toHaveCount(0);
  });

  await test.step('aceite com login: a conta entra, o convite é aceito sem segundo clique e a família abre', async () => {
    await signInTo(guestPage, env, guest, `/invite/${tokenOf(second)}?accept=1`);
    await familyTab(guestPage).click();
    await expect(members(guestPage)).toHaveCount(2);
    await expect(guestPage.getByText(FAMILY).first()).toBeVisible();
  });
  await test.step('a família vista por quem tem papel Membro: só adiciona dependente, não renomeia e não vê ações de papel', async () => {
    await expect(guestPage.getByText('Você gerencia os perfis dos dependentes. Dependentes não precisam de conta Google.')).toBeVisible();
    await expect(member(guestPage, 'Rui')).toContainText('Rui (você)');
    await expect(member(guestPage, 'Rui')).toContainText('Conta Google · Membro');
    await expect(member(guestPage, ADMIN)).toContainText('Conta Google · Administrador');
    await expect(guestPage.getByRole('button', { name: 'Renomear a família' })).toHaveCount(0);
    await expect(guestPage.getByRole('link', { name: 'Adicionar membro' })).toHaveCount(0);
    await member(guestPage, ADMIN).click();
    await expect(guestPage.getByRole('heading', { name: ADMIN, level: 2 })).toBeVisible();
    for (const action of ['Tornar administrador', 'Remover papel de administrador', 'Remover da família', 'Editar nome']) {
      await expect(guestPage.getByRole('button', { name: action })).toHaveCount(0);
    }
  });

  await test.step('membro adiciona só dependente: o formulário não oferece convite de adulto', async () => {
    await guestPage.getByRole('link', { name: 'Adicionar dependente' }).click();
    await expect(guestPage.getByRole('heading', { name: 'Adicionar dependente' })).toBeVisible();
    await expect(guestPage.getByText('Para convidar um adulto, peça a um administrador.')).toBeVisible();
    await expect(guestPage.getByRole('button', { name: 'Compartilhar convite' })).toHaveCount(0);
    await guestPage.getByLabel('Nome', { exact: true }).fill('Leo');
    await guestPage.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(guestPage.getByText('Perfil de Leo criado.')).toBeVisible();
    await expect(members(guestPage)).toHaveCount(3);
  });

  await test.step('a administradora vê o novo adulto ativo e o dependente; dependente não pode virar administrador', async () => {
    await seen(page, async (timeout) => expect(members(page)).toHaveCount(3, { timeout }));
    await expect(member(page, 'Rui')).toContainText('Conta Google · Membro');
    await expect(member(page, 'Rui')).toContainText('Ativo');
    await expect(member(page, 'Leo')).toContainText('Dependente');
    await member(page, 'Leo').click();
    await expect(page.getByRole('heading', { name: 'Leo', level: 2 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tornar administrador' })).toHaveCount(0);
  });

  await test.step('administradora abre o perfil do adulto, torna administrador e depois remove o papel', async () => {
    await member(page, 'Rui').click();
    await expect(page.getByRole('heading', { name: 'Rui', level: 2 })).toBeVisible();
    await expect(page.getByText('Os adultos da família veem e editam as informações uns dos outros, inclusive medidas. Perfis de dependentes ficam com os responsáveis.')).toBeVisible();
    await page.getByRole('button', { name: 'Tornar administrador' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Tornar Rui administrador?' })).toBeVisible();
    await expect(dialog(page).getByText('Rui poderá convidar e remover adultos, mudar papéis e renomear a família.')).toBeVisible();
    await confirm(page, 'Tornar administrador');
    await expect(member(page, 'Rui')).toContainText('Conta Google · Administrador');
    // The new administrator opens the profile of the other one and leaves the confirmation open. The screen may
    // refresh by itself afterwards; the confirmation that is already open is what the person would still tap.
    await seen(guestPage, async (timeout) => expect(member(guestPage, 'Rui')).toContainText('Conta Google · Administrador', { timeout }));
    await member(guestPage, ADMIN).click();
    await guestPage.getByRole('button', { name: 'Remover papel de administrador' }).click();
    await expect(dialog(guestPage).getByRole('button', { name: 'Remover papel', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Remover papel de administrador' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Remover o papel de administrador de Rui?' })).toBeVisible();
    await expect(dialog(page).getByText('Rui continua na família como Membro.')).toBeVisible();
    await confirm(page, 'Remover papel');
    await expect(member(page, 'Rui')).toContainText('Conta Google · Membro');
  });

  await test.step('o servidor recusa a ação de quem perdeu o papel, mesmo com a confirmação ainda aberta na tela', async () => {
    await confirm(guestPage, 'Remover papel');
    await expect(guestPage.getByRole('alert')).toBeVisible();
    await seen(page, async (timeout) => expect(member(page, ADMIN)).toContainText('Conta Google · Administrador', { timeout }));
    await expect(member(page, 'Rui')).toContainText('Conta Google · Membro');
    await guestPage.goto(`${env.appUrl}family`);
    await expect(member(guestPage, 'Rui')).toContainText('Conta Google · Membro');
  });

  await test.step('única administradora com outro adulto: não deixa o papel e não sai sem escolher outro administrador', async () => {
    await member(page, ADMIN).click();
    await expect(page.getByText('Você é o único administrador. A família precisa de pelo menos um; para deixar o papel ou sair, torne outro adulto administrador antes.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remover meu papel de administrador' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Sair da família' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Antes de sair, escolha outro administrador' })).toBeVisible();
    await expect(dialog(page).getByText('Você é o único administrador. Torne outro adulto administrador antes de sair.')).toBeVisible();
    await confirm(page, 'Agora não');
    await expect(dialog(page)).toBeHidden();
  });

  const forEva = await test.step('convite para uma terceira pessoa', async () => invite(page, 'Eva'));

  await test.step('link aberto no celular sem o app: a página mostra o convite e "Continuar no navegador"', async () => {
    const phone = await browser.newContext({ ...devices['Pixel 7'] });
    const phonePage = await phone.newPage();
    await phonePage.goto(forEva);
    await expect(phonePage.getByRole('heading', { name: 'Entre na família de Ana' })).toBeVisible();
    // The store button only shows once the app has a published listing (PQ-178): dev has none yet.
    await expect(phonePage.getByText('Para usar o app, abra este link no celular.', { exact: false })).toHaveCount(0);
    await expect(phonePage.getByRole('link', { name: 'Continuar no navegador' })).toBeVisible();
    await phone.close();
  });

  await test.step('quem já é da família abre um convite dela: nada muda', async () => {
    // The link this account already used is as unavailable as a cancelled one.
    await guestPage.goto(`${env.appUrl}invite/${tokenOf(second)}`);
    await expect(guestPage.getByRole('heading', { name: UNAVAILABLE })).toBeVisible();
    await guestPage.goto(`${env.appUrl}invite/${tokenOf(forEva)}`);
    await guestPage.getByRole('button', { name: 'Aceitar convite' }).click();
    await expect(guestPage.getByRole('heading', { name: 'Você já faz parte desta família' })).toBeVisible();
    await expect(guestPage.getByText('Nada mudou na sua conta. Continue de onde parou.')).toBeVisible();
    await guestPage.getByRole('link', { name: 'Ir para o início' }).click();
  });

  await test.step('terceira conta cria a própria família e abre o convite: já participa de outra e pode manter a dela', async () => {
    await openSignIn(thirdPage, env);
    await signInWithPassword(thirdPage, third);
    await thirdPage.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await thirdPage.getByRole('button', { name: 'Criar família' }).click();
    await expect(thirdPage.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await familyTab(thirdPage).click();
    await expect(member(thirdPage, THIRD)).toContainText('Conta Google · Administrador');
    await thirdPage.goto(`${env.appUrl}invite/${tokenOf(forEva)}`);
    await expect(thirdPage.getByText('Você já participa da Família de Eva')).toBeVisible();
    await expect(thirdPage.getByText('Para entrar nesta, é preciso sair da atual. Cada conta participa de uma família por vez.')).toBeVisible();
    await expect(thirdPage.getByRole('button', { name: 'Sair da família atual e aceitar' })).toBeVisible();
    await thirdPage.getByRole('link', { name: 'Manter minha família' }).click();
    await familyTab(thirdPage).click();
    await expect(members(thirdPage)).toHaveCount(1);
  });

  await test.step('única administradora com outro adulto abre convite de outra família: a saída fica bloqueada', async () => {
    const forAna = await invite(thirdPage, 'Ana');
    await page.goto(`${env.appUrl}invite/${tokenOf(forAna)}`);
    await expect(page.getByText('Antes de sair, escolha outro administrador')).toBeVisible();
    await expect(page.getByText(`Você é o único administrador da ${FAMILY}. Torne outro adulto administrador e abra este link de novo. O convite continua válido até expirar.`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sair da família atual e aceitar' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Abrir a lista de membros' }).click();
    await expect(members(page)).toHaveCount(4);
  });

  await test.step('trocar de família: a única adulta confirma que a família dela é excluída e entra na nova', async () => {
    await thirdPage.goto(`${env.appUrl}invite/${tokenOf(forEva)}`);
    await thirdPage.getByRole('button', { name: 'Sair da família atual e aceitar' }).click();
    await expect(dialog(thirdPage).getByRole('heading', { name: 'Você é o único adulto da Família de Eva' })).toBeVisible();
    await expect(dialog(thirdPage).getByText('Não dá para desfazer.')).toBeVisible();
    await confirm(thirdPage, 'Excluir a Família de Eva e aceitar');
    await familyTab(thirdPage).click();
    await expect(thirdPage.getByText(FAMILY).first()).toBeVisible();
    await expect(members(thirdPage)).toHaveCount(4);
    await expect(member(thirdPage, 'Eva')).toContainText('Eva (você)');
  });

  await test.step('remover adulto ativo: a pessoa perde o acesso, volta a "Criar sua família" e vê de qual família saiu', async () => {
    await seen(page, async (timeout) => expect(member(page, 'Eva')).toContainText('Ativo', { timeout }));
    await member(page, 'Eva').click();
    await page.getByRole('button', { name: 'Remover da família' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Remover Eva da família?' })).toBeVisible();
    await expect(dialog(page).getByText('Eva perde o acesso agora, em todos os dispositivos e no assistente.')).toBeVisible();
    await expect(dialog(page).getByText('Os dados pessoais de Eva (metas, objetivos, progresso, treinos) deixam a família.')).toBeVisible();
    await expect(dialog(page).getByText('As receitas que Eva criou continuam na família.')).toBeVisible();
    await confirm(page, 'Remover da família');
    await expect(members(page)).toHaveCount(3);
    await expect(async () => {
      await thirdPage.goto(env.appUrl);
      await expect(thirdPage.getByRole('heading', { name: 'Criar sua família' })).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    await expect(thirdPage.getByText(`Você não faz mais parte da família ${FAMILY}.`)).toBeVisible();
  });

  await test.step('desistir de criar a família e usar um convite: aceite com a sessão aberta, sem família', async () => {
    const again = await invite(page, 'Eva');
    await thirdPage.goto(again);
    await thirdPage.getByRole('link', { name: 'Continuar no navegador' }).click();
    await expect(thirdPage.getByRole('heading', { name: 'Entre na família de Ana' })).toBeVisible();
    await thirdPage.getByRole('button', { name: 'Aceitar convite' }).click();
    await familyTab(thirdPage).click();
    await expect(members(thirdPage)).toHaveCount(4);
  });

  await test.step('com duas administradoras, uma remove a outra', async () => {
    await seen(page, async (timeout) => expect(member(page, 'Eva')).toContainText('Ativo', { timeout }));
    await member(page, 'Eva').click();
    await page.getByRole('button', { name: 'Tornar administrador' }).click();
    await confirm(page, 'Tornar administrador');
    await expect(member(page, 'Eva')).toContainText('Conta Google · Administrador');
    await page.getByRole('button', { name: 'Remover da família' }).click();
    await confirm(page, 'Remover da família');
    await expect(members(page)).toHaveCount(3);
    await expect(member(page, 'Eva')).toHaveCount(0);
  });

  await test.step('membro sai da família: volta a "Criar sua família" e some da lista da administradora', async () => {
    await familyTab(guestPage).click();
    await member(guestPage, 'Rui').click();
    await guestPage.getByRole('button', { name: 'Sair da família' }).click();
    await expect(dialog(guestPage).getByRole('heading', { name: `Sair da ${FAMILY}?` })).toBeVisible();
    await expect(dialog(guestPage).getByText('Você perde o acesso ao cardápio, às metas e aos registros da família.')).toBeVisible();
    await confirm(guestPage, 'Sair da família');
    await expect(guestPage.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
    await expect(guestPage.getByText(`Você não faz mais parte da família ${FAMILY}.`)).toBeVisible();
    await seen(page, async (timeout) => expect(member(page, 'Rui')).toHaveCount(0, { timeout }));
    await expect(members(page)).toHaveCount(2);
  });

  /** The guardian shares the link invite of the dependent and the account without a family links itself to the profile. */
  const link = async () => {
    await member(page, 'Leo').click();
    await page.getByRole('button', { name: 'Compartilhar convite de vínculo' }).click();
    const field = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(field).toHaveValue(/\/invite\//);
    const url = await field.inputValue();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await expect(page.getByText('Vínculo pendente', { exact: true }).first()).toBeVisible();
    await guestPage.goto(`${env.appUrl}invite/${tokenOf(url)}`);
    await expect(guestPage.getByText('Convite de vínculo de Ana')).toBeVisible();
    await expect(guestPage.getByRole('heading', { name: 'Vincular sua conta Google ao perfil de Leo' })).toBeVisible();
    await guestPage.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(guestPage).not.toHaveURL(/\/invite\//);
    await familyTab(guestPage).click();
    await expect(guestPage.getByText('Os adultos da família cuidam do seu perfil. Você vê só os nomes dos membros.')).toBeVisible();
    await seen(page, async (timeout) => expect(page.getByText('Vinculada', { exact: true }).first()).toBeVisible({ timeout }));
  };

  await test.step('conta vinculada ao dependente e desvincular: a conta perde o acesso e o perfil volta a "Sem conta"', async () => {
    await link();
    await page.getByRole('button', { name: 'Desvincular' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Desvincular a conta de Leo?' })).toBeVisible();
    await expect(dialog(page).getByText('Leo deixa de entrar no app com a própria conta. O perfil e os dados continuam na família, gerenciados por você.')).toBeVisible();
    await confirm(page, 'Desvincular');
    await expect(page.getByText('Sem conta').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Compartilhar convite de vínculo' })).toBeVisible();
    await expect(member(page, 'Leo')).toBeVisible();
    await expect(async () => {
      await guestPage.goto(env.appUrl);
      await expect(guestPage.getByRole('heading', { name: 'Criar sua família' })).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
  });

  await test.step('converter o dependente com conta vinculada em perfil adulto: vira adulto ativo com papel Membro', async () => {
    await link();
    await page.getByRole('button', { name: 'Converter em perfil adulto' }).click();
    await expect(dialog(page).getByRole('heading', { name: 'Converter Leo em perfil adulto?' })).toBeVisible();
    await expect(dialog(page).getByText('Leo passa a ser membro adulto ativo, com papel Membro, e controla os próprios dados.')).toBeVisible();
    await confirm(page, 'Converter em adulto');
    await expect(member(page, 'Leo')).toContainText('Conta Google · Membro');
    await expect(member(page, 'Leo')).toContainText('Ativo');
  });

  await test.step('adulto exclui a própria conta: sai da família e o app volta à entrada', async () => {
    await expect(async () => {
      await guestPage.goto(`${env.appUrl}family`);
      await expect(member(guestPage, 'Leo')).toContainText('Conta Google · Membro', { timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    await member(guestPage, 'Leo').click();
    await guestPage.getByRole('button', { name: 'Excluir conta' }).click();
    await expect(dialog(guestPage).getByRole('heading', { name: 'Excluir sua conta?' })).toBeVisible();
    await confirm(guestPage, 'Excluir minha conta');
    await expect(guestPage.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
    await seen(page, async (timeout) => expect(members(page)).toHaveCount(1, { timeout }));
  });
  await thirdContext.close();
  await guestContext.close();
});
