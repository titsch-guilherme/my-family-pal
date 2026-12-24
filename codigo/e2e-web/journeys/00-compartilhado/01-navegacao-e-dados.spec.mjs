// Journey 01 of module 00 — Main navigation, data and connection. Black box against the real dev environment
// (ADR-0066): one empty test account creates its family and walks the navigation of the web-app; a second account,
// linked to a dependent's profile, shows what a dependent sees and that the order of the navigation is of each member.
// Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-APP-NAV-003 · C01 Voltar a um destino retoma onde parou; C03 Tocar no destino atual volta à raiz
//   RF-APP-NAV-004 · C03 Teclado no navegador
//   RF-APP-NAV-005 · C01 Telas de entrada sem navegação; C02 Telas raiz com navegação; C03 Tela interna no celular
//   RF-APP-NAV-007 · C01 Seções de Saúde; C02 O membro escolhido acompanha a troca de seção; C03 Seção lembrada ao
//                    voltar ao destino; C07 Voltar do navegador leva à seção anterior
//   RF-APP-NAV-008 · C01 Mesmos destinos; C02 O conteúdo segue as permissões do módulo
//   RF-APP-NAV-009 · C01 Endereço de cada destino; C02 Recarregar mantém o lugar; C03 Voltar e avançar do navegador
//   RF-APP-NAV-010 · C01 Reordenar os destinos (the same order on the member's other device, ADR-0070); C04 Cinco destinos ou menos; C07 Restaurar a ordem padrão; C08 A ordem
//                    é de cada membro
//   RF-APP-DADOS-001 · C01 Abrir com o que está guardado
//   RF-APP-DADOS-002 · C04 Computador
//   RF-APP-DADOS-003 · C03 Com conexão, sem aviso de dado antigo
// The journey does not depend on "Assistente": its module is being hidden in the dev web-app (PR 174), so the
// journey neither opens it nor counts it in the order. The cases that need the five destinations, or a module that
// is not there, are not covered, with the reason in the matrix.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const ADMIN = 'Ana Teste';
const DEFAULT = ['Início', 'Alimentação', 'Saúde', 'Família'];
const NOT_DESTINATIONS = ['Treinos', 'Objetivos', 'Medidas', 'Cardápio', 'Diário', 'Receitas', 'Alimentos', 'Assistente'];
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const dest = (page, name) => nav(page).getByRole('link', { name, exact: true });
/** The destinations of the main navigation, in the order shown, without the sections of the open destination and without "Assistente" (see above). */
const destinations = async (page) => (await nav(page).getByRole('link').allInnerTexts()).map((t) => t.trim()).filter((t) => !NOT_DESTINATIONS.includes(t));
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const whose = (page) => page.getByRole('group', { name: /^De quem são/ });
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const members = (page) => page.getByRole('list', { name: 'Membros da família' }).getByRole('link');
const path = (page) => new URL(page.url()).pathname;

test('[RF-APP-NAV-001][RF-APP-NAV-003][RF-APP-NAV-004][RF-APP-NAV-005][RF-APP-NAV-007][RF-APP-NAV-008][RF-APP-NAV-009][RF-APP-NAV-010][RF-APP-DADOS-001][RF-APP-DADOS-002][RF-APP-DADOS-003][RF-APP-DADOS-006] 01 navegação e dados', async ({ page, browser, env, accounts }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create(ADMIN);
  const guest = await accounts.create('Rui Teste');
  const app = new URL(env.appUrl).pathname;

  await test.step('telas de entrada (entrar, termos e criar família) não têm a navegação principal', async () => {
    await openSignIn(page, env);
    await expect(nav(page)).toHaveCount(0);
    await signInWithPassword(page, admin);
    await expect(page.getByRole('button', { name: 'Aceitar e criar conta' })).toBeVisible();
    await expect(nav(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeVisible();
    await expect(nav(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
  });

  await test.step('tela raiz: a navegação aparece com os destinos que existem, na ordem padrão, sem módulo não lançado e sem "Mais"', async () => {
    await expect(page).toHaveURL(`${env.appUrl}home`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(nav(page)).toBeVisible();
    expect(await destinations(page)).toEqual(DEFAULT);
    await expect(nav(page).getByText('Mais', { exact: true })).toHaveCount(0);
  });

  await test.step('cada destino tem o seu endereço', async () => {
    // The cookie banner sits over the foot of the rail, where "Família" goes when "Alimentação" opens its four
    // sections: the person answers it first.
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await expect(page.getByRole('region', { name: 'Consentimento de cookies' })).toHaveCount(0);
    for (const [name, url] of [['Alimentação', 'diary'], ['Saúde', 'workouts'], ['Família', 'family'], ['Início', 'home']]) {
      await dest(page, name).click();
      await expect(page).toHaveURL(new RegExp(`${app}${url}$`));
      await expect(nav(page)).toBeVisible();
    }
  });

  await test.step('Família: um dependente, para ter outro membro com dados de saúde', async () => {
    await dest(page, 'Família').click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Leo');
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    // The action ends with the new profile open beside the list.
    await expect(page).toHaveURL(/\/family\/members\//);
    await expect(members(page).filter({ hasText: 'Leo' })).toBeVisible();
  });

  await test.step('Saúde: seletor Treinos · Objetivos · Medidas, abre em Treinos; o membro escolhido acompanha a troca de seção', async () => {
    await dest(page, 'Saúde').click();
    await expect(page).toHaveURL(`${env.appUrl}workouts`);
    await expect(page.getByRole('heading', { name: 'Treinos', level: 1 })).toBeVisible();
    expect((await sections(page).getByRole('link').allInnerTexts()).map((t) => t.trim())).toEqual(['Treinos', 'Objetivos', 'Medidas']);
    await expect(sections(page).getByRole('link', { name: 'Treinos' })).toHaveAttribute('aria-current', 'page');
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await expect(whose(page).getByRole('link', { name: 'Leo' })).toHaveAttribute('aria-pressed', 'true');
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await expect(page.getByRole('heading', { name: 'Objetivos', level: 1 })).toBeVisible();
    await expect(whose(page).getByRole('link', { name: 'Leo' })).toHaveAttribute('aria-pressed', 'true');
  });

  await test.step('voltar do navegador leva à seção anterior; recarregar mantém a seção', async () => {
    await expect(page).toHaveURL(new RegExp(`${app}goals`));
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${app}workouts`));
    await expect(page.getByRole('heading', { name: 'Treinos', level: 1 })).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('heading', { name: 'Objetivos', level: 1 })).toBeVisible();
    await page.goto(`${env.appUrl}goals`);
    await page.reload();
    await expect(page).toHaveURL(`${env.appUrl}goals`);
    await expect(page.getByRole('heading', { name: 'Objetivos', level: 1 })).toBeVisible();
    await expect(sections(page).getByRole('link', { name: 'Objetivos' })).toHaveAttribute('aria-current', 'page');
  });

  await test.step('criar e voltar: o objetivo criado a partir da lista vazia está na lista na volta, sem atualizar (RF-APP-DADOS-006 C01)', async () => {
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await expect(page.getByRole('heading', { name: 'Nenhum objetivo ainda' })).toBeVisible();
    await page.getByRole('main').getByRole('button', { name: 'Criar o primeiro objetivo' }).click();
    await page.getByRole('dialog', { name: 'Antes de criar um objetivo para o Leo' }).getByRole('button', { name: 'Entendi' }).click();
    await expect(page.getByRole('heading', { name: 'Novo objetivo', level: 1 })).toBeVisible();
    await page.getByRole('main').getByRole('radio', { name: /^Desempenho/ }).check();
    await page.getByRole('main').getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('textbox', { name: 'Nome do desempenho' }).fill('Nadar');
    await page.getByRole('textbox', { name: 'Unidade' }).fill('m');
    await page.getByRole('textbox', { name: 'Valor de partida' }).fill('100');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('400');
    await page.getByRole('textbox', { name: 'Nome do objetivo' }).fill('Nadar 400 m');
    await page.getByRole('main').getByRole('button', { name: 'Criar objetivo' }).click();
    // Back on the list the goal is there at once: no refresh, no wait for the read model, and no empty state.
    await expect(page.getByRole('heading', { name: 'Objetivos', level: 1 })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /^Nadar 400 m/ })).toBeVisible({ timeout: 2_000 });
    await expect(page.getByRole('heading', { name: 'Nenhum objetivo ainda' })).toHaveCount(0);
  });

  await test.step('a seção é lembrada: de Medidas ao Início e de volta, Saúde abre em Medidas', async () => {
    await sections(page).getByRole('link', { name: 'Medidas' }).click();
    await expect(page.getByRole('heading', { name: 'Medidas', level: 1 })).toBeVisible();
    await dest(page, 'Início').click();
    await expect(page).toHaveURL(`${env.appUrl}home`);
    await dest(page, 'Saúde').click();
    await expect(page.getByRole('heading', { name: 'Medidas', level: 1 })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${app}measurements`));
  });

  await test.step('voltar e avançar do navegador entre destinos', async () => {
    await dest(page, 'Família').click();
    await expect(page).toHaveURL(`${env.appUrl}family`);
    await dest(page, 'Saúde').click();
    await expect(page).toHaveURL(new RegExp(`${app}measurements`));
    await page.goBack();
    await expect(page).toHaveURL(`${env.appUrl}family`);
    await expect(page.getByRole('heading', { name: 'Família', level: 1 })).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('heading', { name: 'Medidas', level: 1 })).toBeVisible();
  });

  await test.step('voltar a um destino retoma a tela e a rolagem; tocar no destino atual volta à raiz', async () => {
    await dest(page, 'Família').click();
    await page.getByRole('link', { name: 'Sobre o app Perguntas frequentes, termos e licenças' }).click();
    await page.getByRole('list', { name: 'Sobre o app' }).getByRole('link', { name: /Licenças e atribuições/ }).click();
    await expect(page).toHaveURL(/\/family\/about\/licenses$/);
    const lucide = page.getByRole('list', { name: 'Bibliotecas de código aberto' }).getByRole('link').filter({ hasText: 'Lucide' });
    await lucide.scrollIntoViewIfNeeded();
    await expect(lucide).toBeInViewport();
    await dest(page, 'Alimentação').click();
    await expect(page).toHaveURL(new RegExp(`${app}diary`));
    await dest(page, 'Família').click();
    await expect(page).toHaveURL(/\/family\/about\/licenses$/);
    await expect(lucide).toBeInViewport();
    await dest(page, 'Família').click();
    await expect(page).toHaveURL(`${env.appUrl}family`);
    await expect(page.getByRole('list', { name: 'Membros da família' })).toBeVisible();
    // The list of members is beside the licenses in a wide window, so it does not say the root was drawn: the licenses
    // leaving does. Going on before that would make "Família" resume the licenses in the next steps.
    await expect(lucide).toHaveCount(0);
  });

  await test.step('só com o teclado: cada destino recebe foco visível e abre com Enter', async () => {
    await dest(page, 'Início').focus();
    for (const [name, url] of [['Alimentação', 'diary'], ['Saúde', 'measurements'], ['Família', 'family']]) {
      // Tab goes to the next destination (the sections of the open destination come in between).
      await expect(async () => {
        await page.keyboard.press('Tab');
        await expect(dest(page, name)).toBeFocused({ timeout: 500 });
      }).toPass({ timeout: 10_000 });
      expect(await dest(page, name).evaluate((el) => el.matches(':focus-visible'))).toBe(true);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`${app}${url}`));
      // The address changes before the screen does: the destination is open when the navigation shows it as the current one.
      await expect(dest(page, name)).toHaveAttribute('aria-current', 'page');
      // The destination that opened keeps the focus, so Tab goes on from it.
      await expect(dest(page, name)).toBeFocused();
    }
  });

  const second = await browser.newContext();
  const other = await second.newPage();
  other.setDefaultTimeout(30_000);

  await test.step('Família no computador: "Atualizar" busca de novo o que mudou em outro aparelho, sem aviso de dado antigo', async () => {
    await expect(page.getByRole('button', { name: 'Atualizar' })).toBeVisible();
    await expect(members(page)).toHaveCount(2);
    // The same person on another device adds a dependent.
    await openSignIn(other, env);
    await signInWithPassword(other, admin);
    await dest(other, 'Família').click();
    await other.getByRole('link', { name: 'Adicionar membro' }).click();
    await other.getByLabel('Nome', { exact: true }).fill('Mel');
    await other.getByRole('checkbox', { name: /É dependente/ }).check();
    await other.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(other).toHaveURL(/\/family\/members\//);
    await expect(members(other).filter({ hasText: 'Mel' })).toBeVisible();
    await expect(members(page).filter({ hasText: 'Mel' })).toHaveCount(0);
    await expect(async () => {
      await page.getByRole('button', { name: 'Atualizar' }).click({ timeout: 5_000 });
      await expect(members(page).filter({ hasText: 'Mel' })).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
    // With a connection the screen never says the data is old or that there is no connection.
    await page.getByRole('button', { name: 'Atualizar' }).click();
    await expect(page.getByRole('main').getByText(/Sem conexão|Atualizado há|Dados de /)).toHaveCount(0);
    await expect(members(page)).toHaveCount(3);
  });

  await test.step('janela da largura de um celular: a tela interna não tem a barra e mostra "Voltar" no topo', async () => {
    const wide = page.viewportSize();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(nav(page)).toBeVisible();
    await members(page).filter({ hasText: 'Leo' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await expect(page.getByRole('heading', { name: 'Leo' })).toBeVisible();
    await expect(nav(page)).toBeHidden();
    const back = page.getByRole('link', { name: 'Voltar para Família', exact: true });
    await expect(back).toBeInViewport();
    expect((await back.boundingBox()).y).toBeLessThan(100);
    await back.click();
    await expect(page).toHaveURL(`${env.appUrl}family`);
    await expect(nav(page)).toBeVisible();
    await page.setViewportSize(wide);
  });

  await test.step('abrir Família de novo: a lista guardada aparece na hora', async () => {
    await dest(page, 'Início').click();
    await expect(page).toHaveURL(`${env.appUrl}home`);
    await dest(page, 'Família').click();
    await expect(members(page)).toHaveCount(3, { timeout: 1_000 });
    // The first load shows the skeleton of the list (role "status", RF-APP-DADOS-001); with the list kept it must not show.
    await expect(page.getByRole('main').getByRole('status', { name: 'Carregando membros' })).toHaveCount(0);
  });

  await test.step('abrir de novo Diário, Cardápio, Alimentos e Receitas: o conteúdo guardado aparece na hora, sem o esqueleto', async () => {
    // A family with no food data: each screen has a text that only shows once its data is there.
    const main = page.getByRole('main');
    const screens = [
      ['Diário', main.getByRole('article', { name: 'Café da manhã' })],
      ['Cardápio', main.getByRole('region', { name: 'Prepare o primeiro cardápio' })],
      ['Alimentos', main.getByRole('heading', { name: 'A família ainda não cadastrou alimentos' })],
      ['Receitas', main.getByRole('heading', { name: 'Nenhuma receita ainda' })],
    ];
    await dest(page, 'Alimentação').click();
    for (const [name, content] of screens) {
      await dest(page, name).click();
      await expect(content).toBeVisible();
    }
    for (const [name, content] of screens) {
      await dest(page, name).click();
      await expect(content).toBeVisible({ timeout: 1_000 });
      // The first load shows the skeleton (role "status"); with the data kept it must not show.
      await expect(main.getByRole('status', { name: /^Carregando / })).toHaveCount(0);
    }
    await dest(page, 'Família').click();
    await expect(members(page)).toHaveCount(3);
  });

  await test.step('personalizar a navegação: Saúde em segundo, salvar; a ordem fica ao recarregar e vale no outro aparelho da pessoa', async () => {
    await members(page).filter({ hasText: `${ADMIN} (você)` }).click();
    // The order of the navigation is one of the Preferences of the profile (RF-IDF-MEMBRO-011).
    await page.getByRole('link', { name: /^Preferências/ }).click();
    await page.getByRole('link', { name: /^Personalizar navegação/ }).click();
    await expect(page).toHaveURL(`${env.appUrl}settings/navigation`);
    await expect(page.getByText('Arraste para mudar a ordem. O Início fica sempre em primeiro.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Restaurar padrão' })).toBeDisabled();
    await page.getByRole('button', { name: 'Mover Saúde para cima' }).click();
    await page.getByRole('button', { name: 'Salvar' }).click();
    const custom = ['Início', 'Saúde', 'Alimentação', 'Família'];
    await expect.poll(() => destinations(page)).toEqual(custom);
    await page.reload();
    await expect(nav(page)).toBeVisible();
    await expect.poll(() => destinations(page)).toEqual(custom);
    // The order is kept with the account (ADR-0070): the other device where the same person is signed in shows it
    // when it opens the app again. This device shows the new order before the service has it and no screen says
    // when it arrived, so the other device opens the app again until the order is there.
    await expect(async () => {
      await other.reload();
      await expect(nav(other)).toBeVisible();
      await expect.poll(() => destinations(other), { timeout: 3_000 }).toEqual(custom);
    }).toPass({ timeout: 45_000 });
  });

  const linkUrl = await test.step('a responsável compartilha o convite de vínculo do dependente', async () => {
    await dest(page, 'Família').click();
    await members(page).filter({ hasText: 'Leo' }).click();
    await page.getByRole('button', { name: 'Compartilhar convite de vínculo' }).click();
    const field = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(field).toHaveValue(/\/invite\//);
    const url = await field.inputValue();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    return url;
  });

  await test.step('conta vinculada de dependente: os mesmos destinos, na ordem padrão dela, e Família só com os nomes', async () => {
    await second.clearCookies();
    const token = new URL(linkUrl).pathname.split('/').pop();
    await other.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}`)}`);
    await signInWithPassword(other, guest);
    await other.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(other).not.toHaveURL(/\/invite\//);
    await expect(nav(other)).toBeVisible();
    // The order the guardian chose is hers: the dependent keeps the default one.
    expect(await destinations(other)).toEqual(DEFAULT);
    await dest(other, 'Família').click();
    await expect(other.getByText('Os adultos da família cuidam do seu perfil. Você vê só os nomes dos membros.')).toBeVisible();
    await expect(other.getByRole('link', { name: 'Adicionar membro' })).toHaveCount(0);
    await expect(other.getByRole('button', { name: 'Renomear a família' })).toHaveCount(0);
    for (const name of [ADMIN, 'Leo', 'Mel']) await expect(other.getByRole('list', { name: 'Membros da família' }).getByText(name).first()).toBeVisible();
  });

  await test.step('restaurar a ordem padrão, com confirmação', async () => {
    await page.goto(`${env.appUrl}settings/navigation`);
    await page.getByRole('button', { name: 'Restaurar padrão' }).click();
    await dialog(page).getByRole('button', { name: /Restaurar/ }).click();
    await expect.poll(() => destinations(page)).toEqual(DEFAULT);
    await page.reload();
    await expect.poll(() => destinations(page)).toEqual(DEFAULT);
  });
  await second.close();
});
