// Journey 26 — The ingredient by its barcode (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, writes a recipe and a composite food and chooses their
// ingredients by typing the barcode, with products nobody has and with the ones just registered. Nothing is mocked or
// intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-RECEITA-013  · C02 Código digitado; C03 Código não encontrado; C05 Desistir do código
//   RF-ALI-ALIMENTO-022 · C02 Código digitado; C03 Código não encontrado; C04 Desistir do código
// The codes start with 2, the range of a shop's own labels, so no catalog has them.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

// 100 g: 200 kcal and 150 kcal. The label is per 50 g.
const GRANOLA = { name: 'Granola de pote', code: '2999990000013', label: { Calorias: 100, Carboidrato: 20, Proteína: 3, Gordura: 1 } };
const YOGURT = { name: 'Iogurte de pote', code: '2999990000020', label: { Calorias: 75, Carboidrato: 8, Proteína: 5, Gordura: 2 } };
const RECIPE = 'Tigela da manhã';
const COMPOSITE = 'Iogurte com granola';
const main = (page) => page.getByRole('main');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const title = (page, name) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
const nameField = (page) => page.getByLabel('Nome', { exact: true });

/** From the form to the answer of a typed code. */
const typeCode = async (page, code) => {
  await button(page, 'Código de barras').click();
  await title(page, 'Digitar o código');
  await page.getByLabel('Código de barras').fill(code);
  await button(page, 'Buscar').click();
};

const notFound = (page, code) => expect(page.getByRole('heading', { name: `Não encontramos o código ${code}` })).toBeVisible();

/** The label of the product nobody has; its code is already there. */
const registerByLabel = async (page, product) => {
  await button(page, 'Cadastrar com este código').click();
  await title(page, 'Cadastrar alimento');
  await expect(page.getByLabel(/^Código de barras/)).toHaveValue(product.code);
  await expect(page.getByRole('radio', { name: 'Por porção do rótulo' })).toBeChecked();
  await nameField(page).fill(product.name);
  await page.getByLabel(/^Porção do rótulo/).fill('50');
  for (const [label, amount] of Object.entries(product.label)) await page.getByLabel(label, { exact: true }).fill(String(amount));
  await button(page, 'Salvar').click();
};

/** The product on "Ingrediente", measured in grams, and back to the form. */
const measure = async (page, product, grams) => {
  await title(page, 'Ingrediente');
  await expect(main(page)).toContainText(product.name);
  await page.getByLabel('Medida').selectOption('gram');
  await page.getByLabel('Quanto?').fill(String(grams));
  await button(page, 'Adicionar').click();
};

/** A code of a product just registered: the search by code may take a moment to know it. */
const typeKnownCode = (page, product) =>
  expect(async () => {
    await typeCode(page, product.code);
    const known = page.getByRole('heading', { level: 1, name: 'Ingrediente' });
    const unknown = button(page, 'Buscar pelo nome');
    await expect(known.or(unknown)).toBeVisible();
    if (await unknown.isVisible()) await unknown.click();
    await expect(known).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 60_000 });

test('[RF-ALI-RECEITA-013] [RF-ALI-ALIMENTO-022] 26 ingrediente pelo código de barras', async ({ page, env, accounts }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
  });

  await test.step('receita: desistir do código volta à escolha do ingrediente, e a receita fica como estava (RECEITA-013 C05)', async () => {
    await page.goto(`${env.appUrl}recipes/new`);
    await nameField(page).fill(RECIPE);
    await button(page, 'Adicionar ingrediente').click();
    await button(page, 'Código de barras').click();
    await title(page, 'Digitar o código');
    await button(page, 'Voltar').click();
    await title(page, 'Escolha o ingrediente');
    await typeCode(page, GRANOLA.code);
    await notFound(page, GRANOLA.code);
    await button(page, 'Buscar pelo nome').click();
    await title(page, 'Escolha o ingrediente');
    await button(page, 'Voltar').click();
    await expect(nameField(page)).toHaveValue(RECIPE);
  });

  await test.step('receita: o produto que ninguém tem é cadastrado pelo rótulo e volta para ser medido (RECEITA-013 C03)', async () => {
    await button(page, 'Adicionar ingrediente').click();
    await typeCode(page, GRANOLA.code);
    await notFound(page, GRANOLA.code);
    await registerByLabel(page, GRANOLA);
    await measure(page, GRANOLA, 80);
    await expect(nameField(page)).toHaveValue(RECIPE);
    await expect(main(page).getByRole('button', { name: new RegExp(`^${GRANOLA.name}.*160 kcal`) })).toBeVisible();
  });

  await test.step('alimento por ingredientes: desistir do código e do cadastro volta à escolha, com o alimento como estava (ALIMENTO-022 C04)', async () => {
    await page.goto(`${env.appUrl}foods/new`);
    await nameField(page).fill(COMPOSITE);
    await page.getByRole('radio', { name: 'Pelos ingredientes' }).check();
    await page.getByLabel('Nome da porção').fill('1 tigela');
    await button(page, 'Adicionar ingrediente').click();
    await typeCode(page, YOGURT.code);
    await notFound(page, YOGURT.code);
    await button(page, 'Cadastrar com este código').click();
    await title(page, 'Cadastrar alimento');
    await button(page, 'Voltar').click();
    await title(page, 'Escolha o ingrediente');
    await button(page, 'Voltar').click();
    await expect(nameField(page)).toHaveValue(COMPOSITE);
    await expect(page.getByLabel('Nome da porção')).toHaveValue('1 tigela');
  });

  await test.step('alimento por ingredientes: o produto novo é cadastrado sem sair do alimento (ALIMENTO-022 C03)', async () => {
    await button(page, 'Adicionar ingrediente').click();
    await typeCode(page, YOGURT.code);
    await notFound(page, YOGURT.code);
    await registerByLabel(page, YOGURT);
    await measure(page, YOGURT, 100);
    await expect(nameField(page)).toHaveValue(COMPOSITE);
    await expect(main(page).getByRole('button', { name: new RegExp(YOGURT.name) })).toBeVisible();
  });

  await test.step('alimento por ingredientes: o código de um produto da família abre a quantidade (ALIMENTO-022 C02)', async () => {
    await button(page, 'Adicionar ingrediente').click();
    await typeKnownCode(page, GRANOLA);
    await measure(page, GRANOLA, 50);
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('250');
    await button(page, 'Salvar').click();
    await title(page, 'Alimentos');
  });

  await test.step('receita: o código digitado de um produto da família abre a quantidade e a receita é salva (RECEITA-013 C02)', async () => {
    await page.goto(`${env.appUrl}recipes/new`);
    // The recipe left open in this tab is still the draft.
    await expect(nameField(page)).toHaveValue(RECIPE);
    await button(page, 'Adicionar ingrediente').click();
    await typeKnownCode(page, YOGURT);
    await measure(page, YOGURT, 200);
    await expect(main(page).getByRole('button', { name: new RegExp(`^${YOGURT.name}.*300 kcal`) })).toBeVisible();
    await page.getByRole('checkbox', { name: 'Café da manhã' }).check();
    await page.getByLabel('Rende (porções)').fill('2');
    await button(page, 'Salvar receita').click();
    await title(page, RECIPE);
    await expect(main(page)).toContainText(GRANOLA.name);
    await expect(main(page)).toContainText(YOGURT.name);
    await expect(main(page)).toContainText('230');
  });
});
