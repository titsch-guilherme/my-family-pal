// Journey 19 — A branded product of Open Food Facts (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, types a barcode that only Open Food Facts has, reads where the
// data comes from, adds the product to the family and searches by a common word and by a brand. Nothing is mocked or
// intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-020 · C01 Fonte do produto no detalhe; C02 A cópia da família mantém a fonte; C03 Alérgenos que a
//                         fonte não informa; C04 Alimento genérico antes do produto de marca
// "Green Field" is the invented brand of the scenarios. Dev has the real load, so the journey uses a real package of it;
// a new version of the load may change its values.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const PRODUCT = { name: 'Vanilla Pumpkin Seed Granola', brand: "Nature's Path", barcode: '0058449172000', serving: '30 g', kcal: '433 kcal' };
const BRAND = 'Purely Elizabeth';
const SOURCE = 'Fonte: Open Food Facts (ODbL).';
const main = (page) => page.getByRole('main');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar alimento' });
const facts = (page) => page.getByRole('region', { name: 'Informação nutricional (por 100 g)' });
const branded = (page) => main(page).locator('a[href*="/foods/off-"]');
const openFoods = (page) => page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Alimentos' }).click();

/** Where each result of the catalog comes from, in the order of the screen. */
const sources = (page) =>
  main(page).locator('a[href*="/foods/usda-"], a[href*="/foods/off-"]').evaluateAll((links) => links.map((a) => (a.getAttribute('href').includes('/foods/off-') ? 'branded' : 'generic')));

test('[RF-ALI-ALIMENTO-020] 19 produto de marca', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
  });

  await test.step('o código digitado abre o produto com marca, código, porção, valores por 100 g e a fonte (ALIMENTO-020 C01)', async () => {
    await page.goto(`${env.appUrl}foods/barcode`);
    await page.getByLabel('Código de barras').fill(PRODUCT.barcode);
    await page.getByRole('button', { name: 'Buscar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: PRODUCT.name })).toBeVisible();
    await expect(main(page)).toContainText(PRODUCT.brand);
    await expect(main(page)).toContainText(`Código de barras ${PRODUCT.barcode}`);
    await expect(main(page)).toContainText(PRODUCT.serving);
    await expect(facts(page)).toContainText(PRODUCT.kcal);
    await expect(facts(page)).toContainText(SOURCE);
    await expect(main(page)).not.toContainText('USDA');
  });

  await test.step('sem alérgenos na fonte, a tela diz "Alérgenos não informados" (ALIMENTO-020 C03)', async () => {
    await expect(page.getByText('Alérgenos não informados')).toBeVisible();
  });

  await test.step('a cópia da família mantém a fonte (ALIMENTO-020 C02)', async () => {
    await page.getByRole('button', { name: 'Adicionar ao catálogo da família' }).click();
    await expect(page.getByRole('status').filter({ hasText: `${PRODUCT.name} agora é da família.` })).toBeVisible();
    await expect(page.getByText('Da família (1)')).toBeVisible();
    await main(page).getByRole('link', { name: new RegExp(`^${PRODUCT.name} `) }).first().click();
    await expect(page.getByRole('heading', { level: 1, name: PRODUCT.name })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mais ações' })).toBeVisible(); // only a food of the family has it
    await expect(facts(page)).toContainText(SOURCE);
  });

  await test.step('"granola" traz os genéricos antes dos produtos de marca; com a marca escrita, ela vem primeiro (ALIMENTO-020 C04)', async () => {
    await openFoods(page);
    await search(page).fill('granola');
    await expect(main(page).locator('a[href*="/foods/usda-"]').first()).toBeVisible();
    // The generic foods fill the first page alone: more pages, as a person asks for them, until a branded product shows.
    await expect(async () => {
      if ((await branded(page).count()) === 0) await main(page).getByRole('button', { name: 'Carregar mais' }).click();
      await expect(branded(page).first()).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    const order = await sources(page);
    expect(order).toContain('generic');
    expect(order).toEqual([...order].sort((a, b) => (a === b ? 0 : a === 'generic' ? -1 : 1)));
    await search(page).fill(`${BRAND} granola`);
    await expect(branded(page).first()).toBeVisible();
    await expect.poll(async () => (await sources(page))[0]).toBe('branded');
    await branded(page).first().click();
    await expect(main(page)).toContainText(new RegExp(BRAND, 'i'));
    await expect(facts(page)).toContainText(SOURCE);
  });
});
