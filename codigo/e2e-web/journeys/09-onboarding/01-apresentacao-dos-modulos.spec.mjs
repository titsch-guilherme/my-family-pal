// Journey 01 — The module tour (module 09, onboarding). Black box against the real dev environment (ADR-0066): an empty
// test account creates its family and goes through the tour; another one comes in by invite, on a clean browser, and
// skips it. Each browser context is a browser of its own, with its own record. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ONB-MODULOS-001 · C01 Primeira abertura depois de criar a família; C02 Quem entra por convite; C03 Antes de entrar na conta
//   RF-ONB-MODULOS-002 · C01 Avançar; C02 Voltar; C04 Terminar
//   RF-ONB-MODULOS-003 · C01 Pular na primeira página; C02 Pular não traz de volta
//   RF-ONB-MODULOS-005 · C04 Teclado no navegador
//   RF-ONB-NOVIDADE-001 · C03 Atualização sem novidade
//   RF-ONB-REGISTRO-001 · C01 Ver até o fim; C02 Sair da conta; C03 Outra pessoa no mesmo aparelho
//   RF-ONB-REGISTRO-002 · C02 Outro canal; C04 Dados do navegador apagados
// For the app, an update without news is a page load with the same revisions: that is how NOVIDADE-001 C03 runs here. The
// other channel of REGISTRO-002 C02 is another browser. Still to cover: RF-ONB-MODULOS-006 C01 ("Conhecer o app").
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

/** Pages in the order of the artifact, with the destination that has to be in the navigation for the page to exist. */
const WELCOME = 'A casa inteira num lugar só';
const MODULES = [
  ['Família', 'Cada um tem o seu lugar'],
  ['Alimentação', 'O jantar já está resolvido'],
  ['Saúde', 'Treine sem perder a conta'],
  ['Tarefas', 'A semana à vista de todos'],
  ['Assistente', 'É só pedir'],
];

const tour = (page) => page.getByRole('dialog', { name: 'Conheça o app' });
const action = (page, name) => tour(page).getByRole('button', { name, exact: true });
const shows = (page, title) => expect(tour(page).getByRole('heading', { level: 1, name: title })).toBeVisible();
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal', includeHidden: true });
const home = (page, name) => page.getByRole('heading', { level: 1, name: new RegExp(`, ${name}$`) });

/** On a small phone, the whole text is between the top bar and the progress, without scrolling (DEC-1376). */
const textFits = async (page, title) => {
  const heading = tour(page).getByRole('heading', { level: 1, name: title });
  const [text, progress] = await Promise.all([heading.locator('xpath=following-sibling::p').boundingBox(), tour(page).getByRole('progressbar').boundingBox()]);
  expect((await heading.boundingBox()).y).toBeGreaterThan(0);
  expect(text.y + text.height).toBeLessThanOrEqual(progress.y);
};

/** The Home is there for a while and the tour does not come up over it. */
const staysClosed = async (page, name) => {
  await expect(home(page, name)).toBeVisible();
  await page.waitForTimeout(5_000);
  await expect(tour(page)).toHaveCount(0);
};

/** Titles of the tour in this environment: the welcome page and the modules the navigation shows. */
const expectedPages = async (page) => {
  const links = await nav(page).getByRole('link', { includeHidden: true }).allTextContents();
  const launched = MODULES.filter(([label]) => links.some((text) => text.trim() === label));
  expect(launched.length).toBeGreaterThan(1);
  return [WELCOME, ...launched.map(([, title]) => title)];
};

const signOut = async (page) => {
  await page.getByRole('main').getByRole('link', { name: 'Seu perfil' }).click();
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await page.locator('[role="dialog"], [role="alertdialog"]').getByRole('button', { name: 'Sair da conta' }).click();
  await expect(page.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
};

/** The tour waits for the choice about cookies, which a clean browser asks for over everything. */
const refuseCookies = (page) => page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

const signIn = (page, account) => signInWithPassword(page, account, account.password, { keepTour: true });

test('[RF-ONB-MODULOS-001][RF-ONB-MODULOS-002][RF-ONB-MODULOS-003][RF-ONB-MODULOS-005][RF-ONB-NOVIDADE-001][RF-ONB-REGISTRO-001][RF-ONB-REGISTRO-002] 01 apresentação dos módulos', async ({ page, browser, env, accounts }) => {
  test.setTimeout(300_000);
  const admin = await accounts.create('Nina Teste');
  const guest = await accounts.create('Davi Teste');

  await test.step('antes de entrar na conta, só a tela de entrada (MODULOS-001 C03)', async () => {
    await openSignIn(page, env);
    await refuseCookies(page);
    await page.waitForTimeout(3_000);
    await expect(tour(page)).toHaveCount(0);
  });

  const pages = await test.step('a família é criada, o app chega ao Início e a apresentação abre nas boas-vindas (MODULOS-001 C01)', async () => {
    await signIn(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await shows(page, WELCOME);
    const titles = await expectedPages(page);
    await expect(tour(page).getByText(`1 de ${titles.length}`, { exact: true })).toBeVisible();
    await expect(action(page, 'Voltar')).toHaveCount(0);
    return titles;
  });

  await test.step('Continuar avança e o progresso acompanha; voltar, pelo botão e pelo navegador, mostra a página anterior (MODULOS-002 C01 e C02)', async () => {
    await action(page, 'Continuar').click();
    await shows(page, pages[1]);
    await expect(tour(page).getByText(`2 de ${pages.length}`, { exact: true })).toBeVisible();
    await action(page, 'Continuar').click();
    await shows(page, pages[2]);
    await action(page, 'Voltar').click();
    await shows(page, pages[1]);
    await page.goBack();
    await shows(page, WELCOME);
  });

  await test.step('num celular de 360 × 560, uma página por módulo disponível, na ordem, com o texto inteiro à vista, e Começar fecha a apresentação sobre o Início (MODULOS-001 C01, MODULOS-002 C04)', async () => {
    const desktop = page.viewportSize();
    await page.setViewportSize({ width: 360, height: 560 });
    for (const [index, title] of pages.entries()) {
      await shows(page, title);
      await expect(tour(page).getByText(`${index + 1} de ${pages.length}`, { exact: true })).toBeVisible();
      await textFits(page, title);
      if (index < pages.length - 1) await action(page, 'Continuar').click();
    }
    await expect(action(page, 'Pular')).toHaveCount(0);
    await action(page, 'Começar').click();
    await page.setViewportSize(desktop);
    await expect(tour(page)).toHaveCount(0);
    await expect(home(page, 'Nina')).toBeVisible();
  });

  await test.step('ao abrir de novo, com as mesmas revisões, o app vai direto para o Início (REGISTRO-001 C01, NOVIDADE-001 C03)', async () => {
    await page.reload();
    await staysClosed(page, 'Nina');
  });

  await test.step('sair da conta e entrar de novo no mesmo navegador não traz a apresentação (REGISTRO-001 C02)', async () => {
    await signOut(page);
    await signIn(page, admin);
    await staysClosed(page, 'Nina');
  });

  const invite = await test.step('a administradora convida Davi', async () => {
    await nav(page).getByRole('link', { name: 'Família' }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Davi');
    await page.getByRole('button', { name: 'Compartilhar convite' }).click();
    const link = page.getByRole('dialog').getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(/\/invite\//);
    return new URL(await link.inputValue()).pathname.split('/').pop();
  });

  const guestContext = await browser.newContext({ locale: 'pt-BR' });
  try {
    const guestPage = await guestContext.newPage();
    await test.step('quem entra por convite vê a mesma apresentação, e nada entre o convite e a entrada na família; Pular na primeira página mostra o Início (MODULOS-001 C02, MODULOS-003 C01)', async () => {
      await guestPage.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${invite}?accept=1`)}`);
      await refuseCookies(guestPage);
      await signIn(guestPage, guest);
      await nav(guestPage).waitFor({ state: 'attached' });
      // The app may already be on its way to the Home, where the tour comes up over the navigation while the link is being
      // clicked: the click has its own limit, and the tour being there is what counts.
      await expect(async () => {
        if (!(await tour(guestPage).isVisible())) await nav(guestPage).getByRole('link', { name: 'Início' }).click({ timeout: 2_000 });
        await expect(tour(guestPage)).toBeVisible({ timeout: 2_000 });
      }).toPass({ timeout: 30_000 });
      await shows(guestPage, WELCOME);
      await expect(tour(guestPage).getByText(`1 de ${pages.length}`, { exact: true })).toBeVisible();
      await action(guestPage, 'Pular').click();
      await expect(tour(guestPage)).toHaveCount(0);
      await expect(home(guestPage, 'Davi')).toBeVisible();
    });

    await test.step('outra pessoa no mesmo navegador não vê a apresentação (REGISTRO-001 C03)', async () => {
      await signOut(guestPage);
      await signIn(guestPage, admin);
      await staysClosed(guestPage, 'Nina');
    });
  } finally {
    await guestContext.close();
  }

  const cleanContext = await browser.newContext({ locale: 'pt-BR' });
  try {
    const clean = await cleanContext.newPage();
    await test.step('num navegador sem registro, a mesma conta vê a apresentação inteira (REGISTRO-002 C02 e C04)', async () => {
      await openSignIn(clean, env);
      await refuseCookies(clean);
      await signIn(clean, admin);
      await shows(clean, WELCOME);
      await expect(tour(clean).getByText(`1 de ${pages.length}`, { exact: true })).toBeVisible();
    });

    await test.step('só com o teclado: o foco não sai da apresentação, avança, volta e pula (MODULOS-005 C04)', async () => {
      const focused = () => clean.evaluate(() => document.activeElement?.closest('[role="dialog"]')?.getAttribute('aria-label'));
      for (let i = 0; i < 5; i++) {
        await clean.keyboard.press('Tab');
        expect(await focused()).toBe('Conheça o app');
      }
      await action(clean, 'Continuar').focus();
      await clean.keyboard.press('Enter');
      await shows(clean, pages[1]);
      await action(clean, 'Voltar').focus();
      await clean.keyboard.press('Enter');
      await shows(clean, WELCOME);
      await action(clean, 'Continuar').focus();
      await clean.keyboard.press('Enter');
      await shows(clean, pages[1]);
      await action(clean, 'Pular').focus();
      await clean.keyboard.press('Enter');
      await expect(tour(clean)).toHaveCount(0);
    });

    await test.step('pular na segunda página não traz a apresentação de volta (MODULOS-003 C02)', async () => {
      await clean.reload();
      await staysClosed(clean, 'Nina');
    });
  } finally {
    await cleanContext.close();
  }
});
