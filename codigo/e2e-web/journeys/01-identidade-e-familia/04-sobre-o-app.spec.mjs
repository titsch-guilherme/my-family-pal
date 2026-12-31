// Journey 04 — About the app (module 01, identity and family). Black box against the real dev environment (ADR-0066):
// one empty test account creates its family and reads everything the "Sobre o app" screen offers. Nothing is mocked
// or intercepted; the legal pages opened are the ones published in the same environment.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IDF-SOBRE-001 · C01 Link visto por qualquer membro; C02 Abrir a tela Sobre o app
//   RF-IDF-SOBRE-002 · C01 Conteúdo da tela; C02 Versão no web-app
//   RF-IDF-SOBRE-003 · C01 Versão aceita visível; C02 Abrir os Termos de Uso; C03 Abrir a Política de Privacidade no
//                      idioma primário; C04 Mesmo ambiente
//   RF-IDF-SOBRE-004 · C01 Lista de bibliotecas; C02 Fontes e ícones empacotados; C03 Texto completo da licença
//   RF-IDF-SOBRE-005 · C01 Seção de dados acima das bibliotecas; C02 Open Food Facts; C03 USDA FoodData Central
//   RF-IDF-SOBRE-006 · C01 Perguntas agrupadas por assunto; C02 Abrir uma resposta
// The dev web-app shows the Assistant (DEC-1651), so the FAQ has its five groups and "Pergunte ao assistente" opens it
// (RF-IDF-SOBRE-006 C05).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';
import { typeSecret } from '../../support/secret.mjs';

const NAME = 'Bia Teste';
const familyTab = (page) => page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Família' });
const aboutLink = (page) => page.getByRole('link', { name: 'Sobre o app Perguntas frequentes, termos e licenças' });
const aboutItems = (page) => page.getByRole('list', { name: 'Sobre o app' }).getByRole('link');
const libraries = (page) => page.getByRole('list', { name: 'Bibliotecas de código aberto' }).getByRole('link');

test('[RF-IDF-SOBRE-001][RF-IDF-SOBRE-002][RF-IDF-SOBRE-003][RF-IDF-SOBRE-004][RF-IDF-SOBRE-005][RF-IDF-SOBRE-006] 04 sobre o app', async ({ page, browser, env, accounts }) => {
  const host = new URL(env.appUrl).origin;

  const account = await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    const created = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, created);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    return created;
  });
  // The acceptance was a moment ago, on this browser's clock and in its language.
  const acceptedOn = await page.evaluate(() => new Date().toLocaleDateString('pt-BR'));

  await test.step('Família: depois da lista de membros, o item "Sobre o app" com a descrição', async () => {
    await familyTab(page).click();
    await expect(page.getByRole('list', { name: 'Membros da família' })).toBeVisible();
    await expect(aboutLink(page)).toBeVisible();
    const order = await page.evaluate(() => {
      const list = document.querySelector('[aria-label="Membros da família"][role="list"], ul[aria-label="Membros da família"]');
      const about = document.querySelector('a[href$="/family/about"]');
      return list && about ? Boolean(list.compareDocumentPosition(about) & Node.DOCUMENT_POSITION_FOLLOWING) : null;
    });
    expect(order).toBe(true);
  });

  await test.step('abrir Sobre o app: título, nome, versão do build publicado e os quatro itens na ordem; voltar leva à Família', async () => {
    await aboutLink(page).click();
    await expect(page).toHaveURL(/\/family\/about$/);
    await expect(page.getByRole('heading', { name: 'Sobre o app', level: 1 })).toBeVisible();
    await expect(page.getByRole('main').getByText('My Family Pal', { exact: false }).first()).toBeVisible();
    // The version of the web-app is the one of the published build: number and the commit it was built from.
    await expect(page.getByText(/Versão \d+\.\d+\.\d+ \([0-9a-f]{7,}\)/)).toBeVisible();
    await expect(aboutItems(page)).toHaveCount(4);
    const names = await aboutItems(page).allInnerTexts();
    expect(names.map((n) => n.split('\n')[0].trim())).toEqual(['Perguntas frequentes', 'Termos de Uso', 'Política de Privacidade', 'Licenças e atribuições']);
    await page.goBack();
    await expect(page).toHaveURL(/\/family$/);
    await expect(page.getByRole('heading', { name: 'Família', level: 1 })).toBeVisible();
    await aboutLink(page).click();
    await expect(page.getByRole('heading', { name: 'Sobre o app', level: 1 })).toBeVisible();
  });

  await test.step('termos e política: versão e data aceitas; cada um abre em nova aba a página do mesmo ambiente, em pt-BR', async () => {
    const terms = aboutItems(page).filter({ hasText: 'Termos de Uso' });
    const privacy = aboutItems(page).filter({ hasText: 'Política de Privacidade' });
    await expect(terms).toContainText(new RegExp(`Versão [\\d.]+ · aceita em ${acceptedOn}`));
    await expect(privacy).toContainText(new RegExp(`Versão [\\d.]+ · aceita em ${acceptedOn}`));

    const [termsTab] = await Promise.all([page.waitForEvent('popup'), terms.click()]);
    await termsTab.waitForLoadState('domcontentloaded');
    expect(termsTab.url()).toBe(`${host}/pt-br/terms/`);
    await expect(termsTab.getByRole('heading', { level: 1 })).toContainText(/Termos de uso/i);
    await termsTab.close();
    await expect(page.getByRole('heading', { name: 'Sobre o app', level: 1 })).toBeVisible();

    const [privacyTab] = await Promise.all([page.waitForEvent('popup'), privacy.click()]);
    await privacyTab.waitForLoadState('domcontentloaded');
    expect(privacyTab.url()).toBe(`${host}/pt-br/privacy/`);
    await expect(privacyTab.getByRole('heading', { level: 1 })).toContainText(/Política de privacidade/i);
    await privacyTab.close();
  });

  await test.step('perguntas frequentes: grupos por assunto, perguntas fechadas; abrir, abrir outra e fechar', async () => {
    await aboutItems(page).filter({ hasText: 'Perguntas frequentes' }).click();
    await expect(page.getByRole('heading', { name: 'Perguntas frequentes', level: 1 })).toBeVisible();
    const groups = await page.getByRole('main').getByRole('heading', { level: 2 }).allTextContents();
    expect(groups).toEqual(['Família e convites', 'Alimentação', 'Saúde e treinos', 'Assistente', 'Conta e privacidade']);

    const questions = page.locator('details');
    expect(await questions.count()).toBeGreaterThanOrEqual(8);
    expect(await questions.evaluateAll((all) => all.filter((d) => d.open).length)).toBe(0);
    const first = questions.filter({ hasText: 'Como convido alguém para a família?' });
    const second = questions.filter({ hasText: 'Quem vê os meus dados?' });
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await expect(first.locator(':scope > :not(summary)').first()).toBeVisible();
    await second.locator('summary').click();
    await expect(second).toHaveAttribute('open', '');
    await expect(first).toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).not.toHaveAttribute('open', '');
    await expect(second).toHaveAttribute('open', '');
  });

  await test.step('fim das perguntas: contato por e-mail; "Pergunte ao assistente" abre o Assistente', async () => {
    await expect(page.getByText('Não encontrou o que procurava?')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Escreva para support@my-family-pal.com' })).toHaveAttribute('href', 'mailto:support@my-family-pal.com');
    await page.getByRole('link', { name: 'Pergunte ao assistente' }).click();
    await expect(page).toHaveURL(/\/assistant$/);
    await expect(page.getByRole('heading', { name: 'Assistente', level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Perguntas frequentes', level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Sobre o app', level: 1 })).toBeVisible();
  });

  await test.step('licenças e atribuições: "Dados e conteúdo" antes das bibliotecas, com Open Food Facts e USDA e seus links', async () => {
    await aboutItems(page).filter({ hasText: 'Licenças e atribuições' }).click();
    await expect(page.getByRole('heading', { name: 'Licenças e atribuições', level: 1 })).toBeVisible();
    expect(await page.getByRole('main').getByRole('heading', { level: 2 }).allTextContents()).toEqual(['Dados e conteúdo', 'Bibliotecas de código aberto']);
    const data = page.getByRole('region', { name: 'Dados e conteúdo' });
    await expect(data.getByText('Open Food Facts', { exact: true })).toBeVisible();
    await expect(data.getByText('Parte do catálogo de alimentos vem do Open Food Facts, disponível sob a Open Database License (ODbL). Os conteúdos individuais estão sob a Database Contents License.')).toBeVisible();
    await expect(data.getByText('USDA FoodData Central', { exact: true })).toBeVisible();
    await expect(data.getByText('Alimentos genéricos e produtos de marca dos EUA vêm do USDA FoodData Central, de domínio público (CC0 1.0).')).toBeVisible();
    const sources = await data.getByRole('link', { name: 'Ver a fonte' }).evaluateAll((all) => all.map((a) => new URL(a.href).hostname));
    const licences = await data.getByRole('link', { name: 'Ver a licença' }).evaluateAll((all) => all.map((a) => new URL(a.href).hostname));
    expect(sources).toHaveLength(2);
    expect(sources[0]).toMatch(/openfoodfacts\.org$/);
    expect(sources[1]).toMatch(/usda\.gov$/);
    expect(licences[0]).toMatch(/opendatacommons\.org$/);
    expect(licences[1]).toMatch(/creativecommons\.org$/);
    // The open copy has one address, the one of prod, in every environment (RN-IDF-SOBRE-009).
    await expect(data.getByText('A cópia que usamos, com as nossas adaptações, está aberta para baixar, sob a mesma licença. É um arquivo grande.')).toBeVisible();
    await expect(data.getByRole('link', { name: 'Baixar os dados' })).toHaveAttribute('href', 'https://my-family-pal.com/api/nutrition/v1/open-data/open-food-facts');
  });

  await test.step('bibliotecas: nome, versão e licença de cada uma, em ordem alfabética, com as fontes e os ícones; o texto completo abre e volta', async () => {
    const libs = page.getByRole('region', { name: 'Bibliotecas de código aberto' });
    await expect(libs.getByText('Componentes de terceiros incluídos nesta versão do app, com a licença de cada um.')).toBeVisible();
    const rows = (await libraries(page).allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim());
    expect(rows.length).toBeGreaterThan(10);
    for (const row of rows) expect(row).toMatch(/^.+ \S+ · [A-Za-z0-9.+-]+( (AND|OR|WITH) [A-Za-z0-9.+-]+)*$/);
    const names = rows.map((r) => r.replace(/ \S+ · .+$/, ''));
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })));
    expect(rows).toEqual(expect.arrayContaining([expect.stringMatching(/^DM Sans \S+ · OFL-1\.1$/), expect.stringMatching(/^Fraunces \S+ · OFL-1\.1$/), expect.stringMatching(/^Lucide \S+ · ISC$/)]));

    await libraries(page).filter({ hasText: 'Lucide' }).click();
    await expect(page.getByRole('heading', { name: 'Licença', level: 1 })).toBeVisible();
    await expect(page.getByText('Lucide', { exact: true })).toBeVisible();
    await expect(page.getByText(/Permission to use, copy, modify, and\/or distribute this software/)).toBeVisible();
    await expect(page.getByText(/Copyright \(c\) for portions of Lucide/)).toBeVisible();
    await page.getByRole('link', { name: 'Voltar' }).click();
    await expect(page.getByRole('heading', { name: 'Licenças e atribuições', level: 1 })).toBeVisible();
    await expect(libraries(page).first()).toBeVisible();
  });

  await test.step('com o navegador em en-US, a Política de Privacidade abre no idioma primário, no mesmo ambiente', async () => {
    const context = await browser.newContext({ locale: 'en-US' });
    const english = await context.newPage();
    await english.goto(env.appUrl);
    await english.getByLabel('E-mail', { exact: true }).fill(account.email);
    await typeSecret(english.getByLabel('Password', { exact: true }), account.password);
    await english.getByRole('button', { name: 'Sign in with e-mail' }).click();
    await english.getByRole('navigation').getByRole('link', { name: 'Family' }).click();
    await english.getByRole('link', { name: /^About the app/ }).click();
    const privacy = english.getByRole('link', { name: /^Privacy Policy Version/ });
    const [tab] = await Promise.all([english.waitForEvent('popup'), privacy.click()]);
    await tab.waitForLoadState('domcontentloaded');
    expect(tab.url()).toBe(`${host}/privacy/`);
    const terms = english.getByRole('link', { name: /^Terms of Use Version/ });
    expect(await terms.evaluate((a) => a.href)).toBe(`${host}/terms/`);
    await context.close();
  });
});
