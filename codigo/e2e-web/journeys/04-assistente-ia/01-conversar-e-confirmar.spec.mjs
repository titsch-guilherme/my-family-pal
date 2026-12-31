// Journey 01 — Talking to the assistant and confirming what it does (module 04). Black box against the real dev
// environment (ADR-0066), with the real model: Ana, the administrator, creates the family with the dependent Theo,
// invites Bruno and asks the assistant for a change; Bruno, who is not an administrator, asks for one about Theo.
// What the model writes is never compared: only what the system draws (cards, statuses, lists) and what was changed.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IA-CONVERSA-001 · C01 Abrir o assistente
//   RF-IA-CONVERSA-005 · C02 Desfazer um registro simples
//   RF-IA-CONVERSA-006 · C01 Sugestões para administrador; C02 Sugestões para membro; C04 Tocar em uma sugestão
//   RF-IA-CONVERSA-009 · C01 Lista de conversas; C02 Histórico privado; C03 Retomar uma conversa; C04 Nova conversa;
//                        C05 Apagar uma conversa; C06 Apagar todas as conversas
//   RF-IA-CONVERSA-011 · C01 Pensando; C03 Texto chegando; C04 Parar a resposta; C06 Um pedido de cada vez
//   RF-IA-CONVERSA-012 · C05 Mensagem longa demais
//   RF-IA-LIMITES-005  · C01 Confirmação por botão; C05 Toque repetido
//   RF-IA-LIMITES-013  · C01 Minhas ações; C02 Resultado de cada ação; C03 Ações sobre os dependentes; C05 Sem valores de saúde;
//                        C06 Nenhuma ação
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const members = (page) => page.getByRole('link', { name: /Conta Google ·|Menor de idade|Convite/ });
const chat = (page) => page.getByRole('log', { name: 'Assistente' });
const field = (page) => page.getByRole('textbox', { name: 'Mensagem para o assistente' });
const send = (page) => page.getByRole('button', { name: 'Enviar', exact: true });
const stop = (page) => page.getByRole('button', { name: 'Parar', exact: true });
const greeting = (page) => page.getByText('Como posso ajudar hoje?');
const suggestion = (page, name) => page.getByRole('button', { name, exact: true });
const answers = (page) => chat(page).getByText('Assistente disse');
const renameCard = (page) => chat(page).getByRole('region', { name: 'Renomear a família' });
const conversations = (page) => main(page).getByRole('listitem').filter({ has: page.getByRole('button', { name: 'Apagar conversa' }) });
const actions = (page) => main(page).getByRole('listitem');
const tokenOf = (url) => new URL(url).pathname.split('/').pop();

/** A whole answer of the model: many times what a screen takes. */
const ANSWER = { timeout: 90_000 };
const SETTLED = { timeout: 20_000 };
const RENAME = 'Mude o nome da nossa família para Família Aurora';
const WEIGHT = 'Registra meu peso de hoje: 82 quilos';
const LONG_ANSWER = 'Explique em dez parágrafos longos como planejar as refeições de uma semana';

const openAssistant = async (page) => {
  await nav(page).getByRole('link', { name: 'Assistente', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
};

const openConversations = async (page) => {
  await openAssistant(page);
  await page.getByRole('link', { name: 'Conversas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Conversas' })).toBeVisible();
};

const openActions = async (page) => {
  await openConversations(page);
  await page.getByRole('link', { name: 'Ações do assistente' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ações do assistente' })).toBeVisible();
};

/** Types and sends, without waiting for the answer. */
const ask = async (page, text) => {
  await field(page).fill(text);
  await send(page).click();
};

/** The answer ended: "Enviar" is back where "Parar" was. */
const answered = (page) => expect(stop(page)).toBeHidden(ANSWER);

const shareLink = async (page, button) => {
  await page.getByRole('button', { name: button }).click();
  const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
  await expect(link).toHaveValue(/\/invite\//);
  const url = await link.inputValue();
  await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
  return url;
};

test('[RF-IA-CONVERSA-001][RF-IA-CONVERSA-005][RF-IA-CONVERSA-006][RF-IA-CONVERSA-009][RF-IA-CONVERSA-011][RF-IA-CONVERSA-012][RF-IA-LIMITES-005][RF-IA-LIMITES-013] 01 conversar e confirmar', async ({ page, env, accounts, browser }) => {
  test.setTimeout(900_000);
  const admin = await accounts.create('Ana Teste');
  const adult = await accounts.create('Bruno Teste');
  const brunoContext = await browser.newContext({ locale: 'pt-BR' });
  const bruno = await brunoContext.newPage();
  for (const each of [page, bruno]) each.setDefaultTimeout(30_000);

  await test.step('pré-voo: Ana cria a família com o dependente Theo e convida o Bruno, que aceita', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Theo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Bruno');
    const invite = await shareLink(page, 'Compartilhar convite');
    await bruno.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${tokenOf(invite)}?accept=1`)}`);
    await signInWithPassword(bruno, adult);
    await nav(bruno).getByRole('link', { name: 'Família', exact: true }).click();
    await expect(members(bruno)).toHaveCount(3, SETTLED);
    await bruno.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('Ana abre o assistente: a pergunta, em nome de quem ele age e as sugestões de administrador (CONVERSA-001 C01, CONVERSA-006 C01)', async () => {
    await openAssistant(page);
    await expect(greeting(page)).toBeVisible();
    await expect(page.getByText('Em nome de Ana')).toBeVisible();
    await expect(field(page)).toBeEnabled();
    await expect(suggestion(page, 'Convidar alguém')).toBeVisible();
    await expect(suggestion(page, 'Montar o cardápio da semana')).toBeVisible();
  });

  await test.step('acima de 2.000 caracteres o campo mostra o contador e não deixa enviar (CONVERSA-012 C05)', async () => {
    await field(page).fill('a'.repeat(2_001));
    await expect(page.getByText('2.001 de 2.000 caracteres')).toBeVisible();
    await expect(send(page)).toBeDisabled();
    await field(page).fill('');
  });

  await test.step('sem nenhum pedido ainda, as listas de conversas e de ações estão vazias (LIMITES-013 C06)', async () => {
    await openConversations(page);
    await expect(page.getByText('Nenhuma conversa guardada')).toBeVisible();
    await openActions(page);
    await expect(page.getByText('O assistente ainda não fez nada em seu nome')).toBeVisible();
  });

  await test.step('tocar em uma sugestão envia o texto dela; "Pensando…" aparece até a resposta começar (CONVERSA-006 C04, CONVERSA-011 C01)', async () => {
    await openAssistant(page);
    // Watched from before the touch: the status goes away as soon as the answer begins.
    const thinking = chat(page).getByText('Pensando…').waitFor();
    await suggestion(page, 'Convidar alguém').click();
    await expect(chat(page).getByText('Convidar alguém', { exact: true })).toBeVisible();
    await thinking;
    await answered(page);
    await expect(answers(page).first()).toBeAttached();
  });

  await test.step('enquanto a resposta chega dá para escrever, mas não enviar; "Parar" a interrompe onde está (CONVERSA-011 C03, C04 e C06)', async () => {
    await page.getByRole('button', { name: 'Nova conversa' }).click();
    await expect(greeting(page)).toBeVisible();
    await ask(page, LONG_ANSWER);
    const arriving = chat(page).locator('[aria-busy="true"]');
    await expect(arriving).toBeVisible(ANSWER);
    const before = (await arriving.innerText()).length;
    await expect.poll(async () => (await arriving.innerText()).length, SETTLED).toBeGreaterThan(before);
    await field(page).fill('Outro pedido');
    await expect(send(page)).toHaveCount(0);
    await field(page).press('Enter');
    await expect(chat(page).getByText('Outro pedido')).toHaveCount(0);
    await stop(page).click();
    await expect(chat(page).getByText('Resposta interrompida')).toBeVisible();
    await expect(send(page)).toBeEnabled();
    await field(page).fill('');
  });

  await test.step('pedir para renomear a família traz o cartão do sistema; dois toques em "Confirmar" fazem a mudança uma vez (LIMITES-005 C01 e C05)', async () => {
    await page.getByRole('button', { name: 'Nova conversa' }).click();
    await ask(page, RENAME);
    await expect(renameCard(page)).toBeVisible(ANSWER);
    await expect(renameCard(page)).toContainText('Confirmação necessária');
    await expect(renameCard(page)).toContainText('→ Família Aurora');
    await answered(page);
    await renameCard(page).getByRole('button', { name: 'Confirmar' }).dblclick();
    await expect(renameCard(page).getByText('Confirmada', { exact: true })).toBeVisible(ANSWER);
    await expect(renameCard(page).getByRole('button')).toHaveCount(0);
    await answered(page);
  });

  await test.step('a mudança vale na tela Família e está uma vez em "Ações do assistente", feita e confirmada por ela (LIMITES-005 C05, LIMITES-013 C01 e C02)', async () => {
    await openActions(page);
    await expect(actions(page)).toHaveCount(1, SETTLED);
    await expect(actions(page).first()).toContainText('Renomear a família');
    await expect(actions(page).first()).toContainText('Feita');
    await expect(actions(page).first()).toContainText('Confirmada por você');
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.reload();
    await expect(main(page).getByText('Família Aurora').first()).toBeVisible(SETTLED);
  });

  await test.step('um peso registrado sem confirmação traz "Desfazer"; o toque o exclui e o cartão mostra "Desfeito" (CONVERSA-005 C02)', async () => {
    await openAssistant(page);
    await page.getByRole('button', { name: 'Nova conversa' }).click();
    await ask(page, WEIGHT);
    const undo = chat(page).getByRole('button', { name: 'Desfazer', exact: true });
    await expect(undo).toBeVisible(ANSWER);
    await answered(page);
    await undo.click();
    await expect(chat(page).getByText('Desfeito', { exact: true })).toBeVisible(SETTLED);
    await expect(undo).toHaveCount(0);
  });

  await test.step('em "Ações do assistente" o peso aparece como desfeito, sem o valor (LIMITES-013 C05)', async () => {
    await openActions(page);
    const weight = actions(page).filter({ hasText: /peso/i });
    await expect(weight).toHaveCount(1, SETTLED);
    await expect(weight).toContainText('Desfeita');
    await expect(weight).not.toContainText('82');
  });

  await test.step('as conversas vão da mais recente para a mais antiga; abrir uma traz as mensagens e o cartão encerrado (CONVERSA-009 C01 e C03)', async () => {
    await openConversations(page);
    await expect(conversations(page)).toHaveCount(4, SETTLED);
    await expect(conversations(page).nth(0)).toContainText(/Registra meu peso/);
    await expect(conversations(page).nth(1)).toContainText(/Mude o nome da nossa família/);
    await expect(conversations(page).nth(1)).toContainText('Hoje');
    await expect(conversations(page).nth(2)).toContainText(/Explique em dez parágrafos/);
    await expect(conversations(page).nth(3)).toContainText('Convidar alguém');
    // Opened after a reload: what is on the screen comes from the service, not from the memory of the page.
    await page.reload();
    await conversations(page).nth(1).getByRole('button', { name: /Mude o nome da nossa família/ }).click();
    await expect(chat(page).getByText(RENAME)).toBeVisible();
    await expect(renameCard(page).getByText('Confirmada', { exact: true })).toBeVisible();
    await expect(renameCard(page).getByRole('button')).toHaveCount(0);
  });

  await test.step('"Nova conversa" começa vazia, com as sugestões (CONVERSA-009 C04)', async () => {
    await page.getByRole('button', { name: 'Nova conversa' }).click();
    await expect(greeting(page)).toBeVisible();
    await expect(suggestion(page, 'Convidar alguém')).toBeVisible();
    await expect(chat(page)).toHaveCount(0);
  });

  await test.step('Bruno, sem papel de administrador, não vê "Convidar alguém" nem as conversas da Ana (CONVERSA-006 C02, CONVERSA-009 C02)', async () => {
    await openAssistant(bruno);
    await expect(bruno.getByText('Em nome de Bruno')).toBeVisible();
    await expect(suggestion(bruno, 'Registrar meu peso')).toBeVisible();
    await expect(suggestion(bruno, 'Convidar alguém')).toHaveCount(0);
    await openConversations(bruno);
    await expect(bruno.getByText('Nenhuma conversa guardada')).toBeVisible();
  });

  await test.step('Bruno muda o nome do Theo pelo assistente; a lista da Ana mostra a ação, para quem e quem pediu (LIMITES-013 C03)', async () => {
    await openAssistant(bruno);
    await ask(bruno, 'Mude o nome do Theo para Theo Luís');
    await expect(answers(bruno).first()).toBeAttached(ANSWER);
    await answered(bruno);
    await openActions(page);
    const about = actions(page).filter({ hasText: 'Pedido por Bruno' });
    await expect(about).toHaveCount(1, SETTLED);
    await expect(about).toContainText('Editar nome: Theo Luís');
    await expect(about).toContainText(/Para Theo/);
    await expect(about).toContainText('Feita');
    // The one that Bruno asked for was not confirmed by Ana.
    await expect(about).not.toContainText('Confirmada por você');
  });

  await test.step('apagar uma conversa: some da lista, e a ação dela continua registrada (CONVERSA-009 C05)', async () => {
    await openConversations(page);
    await conversations(page).filter({ hasText: /Mude o nome da nossa família/ }).getByRole('button', { name: 'Apagar conversa' }).click();
    await expect(dialog(page).getByText('Apagar esta conversa?')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Apagar', exact: true }).click();
    await expect(page.getByText('Conversa apagada')).toBeVisible();
    await expect(conversations(page)).toHaveCount(3);
    await openActions(page);
    await expect(actions(page).filter({ hasText: 'Renomear a família' })).toHaveCount(1);
  });

  await test.step('apagar todas: a lista fica vazia, também depois de recarregar (CONVERSA-009 C06)', async () => {
    await openConversations(page);
    await page.getByRole('button', { name: 'Apagar todas as conversas' }).click();
    await dialog(page).getByRole('button', { name: 'Apagar tudo' }).click();
    await expect(page.getByText('Nenhuma conversa guardada')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Nenhuma conversa guardada')).toBeVisible();
  });

  await brunoContext.close();
});
