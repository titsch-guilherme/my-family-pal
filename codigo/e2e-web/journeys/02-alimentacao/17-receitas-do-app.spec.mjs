// Journey 17 — The recipes of the app (module 02, nutrition). Black box against the real dev environment (ADR-0066): an
// empty test account creates its family, reaches the recipes the deploy loaded from the empty Recipes screen, filters
// them, reads one and adds it to the family. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-RECEITA-010 · C01 Ver as receitas do app; C02 Ver uma receita do app; C03 Adicionar à família
// The 36 recipes are the ones of the load (RF-ALI-RECEITA-011 C04, checked in dev by this journey).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const BEANS = 'Feijão caseiro';
const BREAKFAST = ['Cuscuz de milho com manteiga', 'Omelete', 'Omelete de queijo e tomate', 'Ovo mexido com tomate e ervas', 'Panquequinha de banana e aveia'];
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const titles = (page) => main(page).getByRole('heading', { level: 3 });
const card = (page, name) => main(page).getByRole('link').filter({ has: page.getByRole('heading', { level: 3, name, exact: true }) });
const fromApp = (page) => main(page).getByRole('button', { name: 'Do app', exact: true });

test('[RF-ALI-RECEITA-010] 17 receitas do app', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e abre Receitas vazia', async () => {
    const account = await accounts.create('Guilherme Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186).
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await expect(page.getByRole('heading', { name: 'Nenhuma receita ainda' })).toBeVisible();
  });

  await test.step('as 36 receitas do app, com rendimento, calorias por porção, refeições e macros; "Café da manhã" deixa só as dele (RECEITA-010 C01)', async () => {
    await main(page).getByRole('button', { name: 'Ver receitas do app' }).click();
    await expect(titles(page)).toHaveCount(36);
    await expect(card(page, BEANS)).toContainText(/7 porções · \d+ kcal por porção/);
    await expect(card(page, BEANS)).toContainText(/Para Almoço e jantar · P \d+ g · C \d+ g · G \d+ g/);
    await main(page).getByRole('radio', { name: 'Café da manhã' }).click();
    await expect(titles(page)).toHaveText(BREAKFAST);
    await expect(fromApp(page)).toHaveAttribute('aria-pressed', 'true');
  });

  await test.step('"Feijão caseiro": ingredientes com as quantidades e valores por porção, sem preparo, sem endereço e sem edição (RECEITA-010 C02)', async () => {
    await main(page).getByRole('radio', { name: 'Almoço e jantar' }).click();
    await card(page, BEANS).click();
    await expect(page.getByRole('heading', { level: 1, name: BEANS })).toBeVisible();
    await expect(main(page)).toContainText('7 porções · Para Almoço e jantar');
    await expect(main(page)).toContainText(/\d+\s*kcal por porção/);
    await expect(main(page).getByRole('listitem')).toHaveCount(6);
    await expect(main(page).getByRole('listitem').filter({ hasText: '360 g' })).toHaveCount(1);
    await expect(main(page)).not.toContainText(/Modo de preparo|https?:/);
    await expect(main(page).locator('a[href^="http"]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Mais ações' })).toHaveCount(0);
  });

  await test.step('"Adicionar à família": vira receita da família, que se pode editar, e a do app mostra "Na família" (RECEITA-010 C03)', async () => {
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Adicionada à família' })).toBeVisible();
    await page.getByRole('link', { name: 'Ver na família' }).click();
    await expect(page.getByRole('heading', { level: 1, name: BEANS })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mais ações' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await expect(titles(page)).toHaveText([BEANS]);
    await fromApp(page).click();
    await expect(titles(page)).toHaveCount(36);
    await expect(card(page, BEANS)).toContainText('Na família');
  });
});
