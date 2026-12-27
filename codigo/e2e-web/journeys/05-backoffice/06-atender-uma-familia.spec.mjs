// Journey: a person of the app asks for help, and Bia, of the support, finds the account, opens the records with a reason,
// reveals what is sensitive and reads what happened. Black box against the real dev environment: the family is made in
// the app, and what the dashboard shows comes from the three services.
//
// Covers (requirement · case):
//   RF-BKO-VISAO-001 · C01 Busca por e-mail; C02 Busca por nome; C03 Busca por identificador; C04 Nada encontrado;
//                      C05 Busca registrada sem o termo na telemetria
//   RF-BKO-VISAO-002 · C01 Ficha; C02 Motivo pedido uma vez por atendimento; C03 Papel sem acesso
//   RF-BKO-VISAO-003 · C01 Ficha; C02 Dependente sem dado sensível à vista
//   RF-BKO-VISAO-004 · C01 Alimentação da família; C02 Dados de saúde escondidos; C03 Saúde e exercícios; C04 Só leitura;
//                      C05 Conteúdo de conversa nunca aparece
//   RF-BKO-VISAO-005 · C01 Revelar; C02 Dependente; C03 Papel Leitura
//   RF-BKO-ACESSO-007 · C01 Frontend esconde o que o papel não permite
//   RF-BKO-VISAO-006 · C01 Eventos da família; C02 Ações da equipe; C03 Filtro; C04 Sem conteúdo sensível
// Stays out: RF-BKO-VISAO-003 C03 (needs the only administrator blocked, an action of RF-BKO-ACAO-001) and
// RF-BKO-VISAO-005 C04 (needs 30 minutes).
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { openSignIn, signInWithPassword, tick } from '../../support/journey.mjs';
import { firstAccess } from '../../support/managed-login.mjs';

const DEPENDENT = 'Theo';
const INVITED = 'Ana Lima';
const PROTEIN = '137';
const HIDDEN = 'Dado de saúde escondido';
const REASON = 'Jornada E2E: meta errada';
/** The events go from one service to the other. */
const ARRIVES = { timeout: 60_000 };
/** How long the revealed data can take to show (RF-BKO-VISAO-005): the services learn of the reveal by an event. */
const REVEAL_LIMIT_MS = 15_000;

const appMenu = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });
const dialog = (page) => page.getByRole('dialog');
const searchField = (page) => page.getByRole('searchbox', { name: 'Nome, e-mail, id da família ou do usuário' });
const search = async (page, term) => {
  await searchField(page).fill(term);
  await searchField(page).press('Enter');
};
/** Row of the data of the member that is open: module, data and value. */
const dataOf = (page, name) => page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) }).getByRole('cell').last();
/** The row starts with the name of the member; the row of a dependent also names who answers for them. */
const memberRow = (page, name) => page.getByRole('table', { name: /^Membros \(\d+\)$/ }).getByRole('row', { name: new RegExp(`^${name}`) });
const timeline = (page) => page.getByRole('region', { name: 'Linha do tempo' }).or(page.locator('section').filter({ has: page.getByRole('heading', { name: 'Linha do tempo' }) })).last();

test('[RF-BKO-VISAO-001][RF-BKO-VISAO-002][RF-BKO-VISAO-003][RF-BKO-VISAO-004][RF-BKO-VISAO-005][RF-BKO-VISAO-006][RF-BKO-ACESSO-007] 06 atender uma família', async ({ page, browser, env, appEnv, operators, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  // A name of its own, so a search by name finds one person among the test accounts of other runs.
  const name = `Marina ${Date.now().toString(36)}`;
  const account = await accounts.create(name);

  await test.step('pré-voo no app: família com um dependente, um convite e a meta de macros', async () => {
    const context = await browser.newContext();
    const app = await context.newPage();
    app.setDefaultTimeout(30_000);
    await openSignIn(app, appEnv);
    await signInWithPassword(app, account);
    await app.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await app.getByRole('button', { name: 'Criar família' }).click();
    await expect(app).toHaveURL(/\/home$/);
    await app.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

    await appMenu(app).getByRole('link', { name: 'Família', exact: true }).click();
    await app.getByRole('link', { name: 'Adicionar membro' }).click();
    await app.getByLabel('Nome', { exact: true }).fill(DEPENDENT);
    await tick(app.getByRole('checkbox', { name: /É dependente/ }));
    await app.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(app.getByText(`Perfil de ${DEPENDENT} criado.`)).toBeVisible();

    await app.getByRole('link', { name: 'Adicionar membro' }).click();
    await app.getByLabel('Nome', { exact: true }).fill(INVITED);
    await app.getByRole('button', { name: 'Compartilhar convite' }).click();
    await expect(dialog(app).getByRole('textbox', { name: 'Link do convite' })).toHaveValue(/^https:/);

    await app.goto(appEnv.appUrl);
    await appMenu(app).getByRole('link', { name: 'Alimentação' }).click();
    await appMenu(app).getByRole('link', { name: 'Diário' }).click();
    await app.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Definir meta' }).click();
    await app.getByRole('main').getByRole('link', { name: 'Definir em gramas' }).click();
    await app.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('200');
    await app.getByRole('textbox', { name: 'Proteína', exact: true }).fill(PROTEIN);
    await app.getByRole('textbox', { name: 'Gordura', exact: true }).fill('60');
    await app.getByRole('button', { name: 'Salvar' }).click();
    await expect(app.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await context.close();
    // The first sign-in comes before there is an account to keep it in; the ones after it go to the timeline.
    const later = await browser.newContext();
    const again = await later.newPage();
    again.setDefaultTimeout(30_000);
    await openSignIn(again, appEnv);
    await signInWithPassword(again, account);
    await expect(again).toHaveURL(/\/home$/);
    await later.close();
  });

  // Every address the dashboard asks for, watched from outside: what the operator types goes in none of them.
  const addresses = [];
  page.on('request', (request) => addresses.push(decodeURIComponent(request.url())));
  const bia = await operators.create('Bia Teste', ['support']);
  await givePasskeyDevice(page);
  await firstAccess(page, env, bia);

  await test.step('RF-BKO-ACESSO-007 C01: o menu do suporte não tem Lotes nem Operadores', async () => {
    await expect(menu(page).getByRole('link', { name: 'Busca' })).toBeVisible();
    for (const area of ['Lotes', 'Operadores']) await expect(menu(page).getByRole('link', { name: area, exact: true })).toHaveCount(0);
  });
  await menu(page).getByRole('link', { name: 'Busca' }).click();

  await test.step('RF-BKO-VISAO-001 C04: um e-mail que não existe não encontra nada', async () => {
    await search(page, 'ninguem-aqui@example.com');
    await expect(page.getByText('Nada encontrado para "ninguem-aqui@example.com"')).toBeVisible();
  });

  await test.step('RF-BKO-VISAO-001 C02: pelo nome', async () => {
    await expect(async () => {
      await search(page, name);
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible({ timeout: 5_000 });
    }).toPass(ARRIVES);
  });

  await test.step('RF-BKO-VISAO-001 C01, RF-BKO-VISAO-002 C01: pelo e-mail; a ficha só abre com o motivo', async () => {
    await search(page, account.email);
    await page.getByRole('link', { name, exact: true }).click();
    const why = page.getByRole('dialog', { name: 'Por que abrir esta ficha?' });
    await expect(why).toBeVisible();
    await expect(page.getByText('Sessões ativas')).toHaveCount(0);
    await why.getByRole('button', { name: 'Abrir ficha' }).click();
    await expect(why.getByText('Informe o motivo.')).toBeVisible();
    await why.getByLabel('Motivo', { exact: true }).fill(REASON);
    await why.getByRole('button', { name: 'Abrir ficha' }).click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    for (const text of [account.email, account.userId, 'Sessões ativas', 'E-mail e senha']) await expect(page.getByText(text).first()).toBeVisible();
  });

  await test.step('RF-BKO-VISAO-006 C01, C03: a linha do tempo da conta tem o login', async () => {
    await page.getByRole('tab', { name: 'Linha do tempo' }).click();
    await expect(page.getByRole('row').filter({ hasText: 'Entrou na conta' }).first()).toBeVisible(ARRIVES);
    await page.getByRole('tab', { name: 'Ficha' }).click();
  });

  await test.step('RF-BKO-VISAO-002 C02, RF-BKO-VISAO-003 C01: a família abre sem pedir o motivo de novo', async () => {
    await page.getByRole('main').getByRole('link', { name: /^Família de / }).first().click();
    await expect(page.getByRole('table', { name: 'Membros (3)' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(memberRow(page, name)).toContainText('Administrador');
    await expect(memberRow(page, INVITED)).toContainText(/convite enviado em .*Convidado.*Pendente/);
    await expect(page.getByRole('main')).not.toContainText('/invite');
  });
  const familyId = new URL(page.url()).pathname.split('/').at(-1);

  await test.step('RF-BKO-VISAO-004 C01 a C05: o que é da família aparece; o que é de saúde fica escondido; nada se edita', async () => {
    await expect(dataOf(page, 'Cardápio da semana')).toHaveText('Sem cardápio nesta semana');
    await expect(dataOf(page, 'Alimentos próprios')).toHaveText('0');
    for (const data of ['Meta diária de proteína', 'Restrições', 'Diário de hoje', 'Plano de treino', 'Objetivo', 'Última medida']) await expect(dataOf(page, data)).toHaveText(HIDDEN);
    await expect(page.getByRole('main').getByRole('textbox')).toHaveCount(0);
    await expect(page.getByRole('table').filter({ hasText: 'Meta diária de proteína' })).not.toContainText(/conversa|mensage/i);
  });

  await test.step('RF-BKO-VISAO-005 C01: revela com o motivo já dado, e a meta chega em até 15 segundos', async () => {
    await page.getByRole('button', { name: 'Revelar dados sensíveis' }).click();
    const ask = page.getByRole('dialog', { name: `Revelar dados sensíveis de ${name}?` });
    await expect(ask.getByLabel('Motivo', { exact: true })).toHaveValue(REASON);
    await ask.getByRole('button', { name: 'Revelar por 30 min' }).click();
    await expect(page.getByText(/^Visível até \d{2}:\d{2} \(30 min\)$/)).toBeVisible();
    const from = Date.now();
    await expect(dataOf(page, 'Meta diária de proteína')).toHaveText(`${PROTEIN} g`, ARRIVES);
    await expect(dataOf(page, 'Plano de treino')).toHaveText('Sem plano ativo', ARRIVES);
    const took = Date.now() - from;
    test.info().annotations.push({ type: 'reveal', description: `${took} ms until both services showed the data` });
    expect(took).toBeLessThanOrEqual(REVEAL_LIMIT_MS);
    await page.getByRole('button', { name: 'Esconder agora' }).click();
    await expect(dataOf(page, 'Meta diária de proteína')).toHaveText(HIDDEN);
  });

  await test.step('RF-BKO-VISAO-003 C02, RF-BKO-VISAO-005 C02: o dependente mostra o responsável e pede o motivo', async () => {
    await expect(memberRow(page, DEPENDENT)).toContainText(`sem conta · responsáveis: ${name}`);
    await page.getByRole('button', { name: DEPENDENT, exact: true }).click();
    await expect(page.getByRole('heading', { name: `Dados de ${DEPENDENT}` })).toBeVisible();
    await expect(page.getByText('Dado de dependente', { exact: true })).toBeVisible();
    await expect(dataOf(page, 'Meta diária de proteína')).toHaveText(HIDDEN);
    await page.getByRole('button', { name: 'Revelar dados sensíveis' }).click();
    const ask = page.getByRole('dialog', { name: `Revelar dados sensíveis de ${DEPENDENT}?` });
    await expect(ask).toContainText('a marca "dado de dependente"');
    await ask.getByLabel('Motivo', { exact: true }).fill('');
    await ask.getByRole('button', { name: 'Revelar por 30 min' }).click();
    await expect(ask.getByText('Informe o motivo.')).toBeVisible();
    await ask.getByLabel('Motivo', { exact: true }).fill(REASON);
    await ask.getByRole('button', { name: 'Revelar por 30 min' }).click();
    await expect(page.getByText(/^Visível até/)).toBeVisible();
    await page.getByRole('button', { name: 'Esconder agora' }).click();
    await expect(page.getByText(/^Visível até/)).toHaveCount(0);
  });

  await test.step('RF-BKO-VISAO-006 C01, C02, C04: o que aconteceu na família, com a revelação da equipe e sem os valores', async () => {
    await expect(async () => {
      // The page reads the timeline when it opens.
      await menu(page).getByRole('link', { name: 'Busca' }).click();
      await search(page, familyId);
      await expect(timeline(page)).toContainText('Dados sensíveis revelados', { timeout: 5_000 });
    }).toPass(ARRIVES);
    for (const event of ['Família criada', `Dependente adicionado: ${DEPENDENT}`, 'Convite criado', 'Meta de macros alterada']) await expect(timeline(page)).toContainText(event);
    const revealed = timeline(page).getByRole('listitem').filter({ hasText: 'Dados sensíveis revelados' }).first();
    await expect(revealed).toContainText('Equipe My Family Pal');
    await expect(revealed).toContainText(`Motivo: ${REASON}`);
    await expect(timeline(page)).not.toContainText('Bia Teste');
    await expect(timeline(page)).not.toContainText(PROTEIN);
  });

  await test.step('RF-BKO-VISAO-006 C03: o filtro "Conta e acesso" deixa só logins e convites', async () => {
    await timeline(page).getByLabel('Mostrar').selectOption({ label: 'Conta e acesso' });
    await expect(timeline(page)).not.toContainText('Família criada');
    await expect(timeline(page)).not.toContainText('Meta de macros alterada');
    await expect(timeline(page)).toContainText('Convite criado');
  });

  await test.step('RF-BKO-VISAO-001 C03, C05: o id da família abriu a ficha direto, e nenhum endereço levou o termo nem o motivo', async () => {
    await expect(page).toHaveURL(new RegExp(`/families/${familyId}$`));
    const leaked = addresses.filter((url) => [name, account.email, 'ninguem-aqui', REASON].some((text) => url.includes(text)));
    expect(leaked).toEqual([]);
  });

  await test.step('RF-BKO-VISAO-001 C05, RF-BKO-VISAO-005 C01 e C02: a trilha guarda a busca e as revelações, e marca a do dependente', async () => {
    await menu(page).getByRole('link', { name: 'Trilha' }).click();
    const events = page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });
    await expect(events.filter({ hasText: 'Buscou contas' }).first()).toBeVisible();
    // The newest first: the dependent, and then the person who asked for help. The trail tells the member by the id.
    const reveals = events.filter({ hasText: 'Revelou dados sensíveis' });
    await expect(reveals).toHaveCount(2);
    for (const reveal of await reveals.all()) await expect(reveal).toContainText(REASON);
    const mark = page.getByText('dependentData: true', { exact: true });
    await reveals.last().getByRole('button', { name: 'Revelou dados sensíveis' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Revelou dados sensíveis' })).toBeVisible();
    await expect(mark).toHaveCount(0);
    await reveals.first().getByRole('button', { name: 'Revelou dados sensíveis' }).click();
    await expect(mark).toBeVisible();
  });

  /** Another operator, in another computer. */
  const as = async (operatorName, role, use) => {
    const context = await browser.newContext();
    const other = await context.newPage();
    other.setDefaultTimeout(30_000);
    await givePasskeyDevice(other);
    const operator = await operators.create(operatorName, [role]);
    await firstAccess(other, env, operator);
    await use(other, operator);
    await context.close();
  };

  await test.step('RF-BKO-VISAO-005 C03: quem só lê abre a ficha e não revela', async () => {
    await as('Leo Teste', 'read-only', async (other) => {
      await menu(other).getByRole('link', { name: 'Busca' }).click();
      await search(other, familyId);
      await dialog(other).getByLabel('Motivo', { exact: true }).fill(REASON);
      await dialog(other).getByRole('button', { name: 'Abrir ficha' }).click();
      await expect(other.getByText('Papel Leitura: sem ações e sem revelar dados sensíveis.')).toBeVisible();
      await expect(dataOf(other, 'Meta diária de proteína')).toHaveText(HIDDEN);
      await expect(other.getByRole('button', { name: 'Revelar dados sensíveis' })).toHaveCount(0);
    });
  });

  await test.step('RF-BKO-VISAO-002 C03: quem só cuida do catálogo não tem a busca nem as fichas', async () => {
    await as('Caio Teste', 'catalog-curator', async (other, caio) => {
      await expect(menu(other)).toContainText('Caio Teste');
      await expect(menu(other).getByRole('link', { name: 'Busca' })).toHaveCount(0);
      await other.goto(`${env.adminUrl}/families/${familyId}`);
      // An address typed by hand starts the panel again, and the sign-in still open at Cognito brings Caio back to it.
      await other.getByLabel('E-mail de trabalho').fill(caio.email);
      await other.getByRole('button', { name: 'Entrar com passkey' }).click();
      await expect(other).toHaveURL(`${env.adminUrl}/families/${familyId}`);
      await expect(other.getByText('Seu papel não permite esta ação.')).toBeVisible();
      await expect(other.getByText(name)).toHaveCount(0);
    });
  });
});
