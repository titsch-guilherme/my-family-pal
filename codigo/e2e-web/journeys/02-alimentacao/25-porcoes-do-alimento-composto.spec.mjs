// Journey 25 — The servings of a composite food (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, registers two ingredients, says that the pot makes 5 servings and
// registers one of them in the diary; then a food saved as a single serving is divided in 5 and the diary stays as it was.
// Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-021 · C01 Panela dividida em porções; C02 Registrar uma porção no diário; C04 Mudar as porções de um
//                         alimento que já existe; C05 Número de porções inválido
// The ingredients are foods of the family, so the values do not depend on the base catalog.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const POT = 'Carne moída refogada';
const SINGLE = 'Carne de panela';
// The pot: 613 g and 864 kcal. One of 5 servings: 122.6 g and 173 kcal.
const INGREDIENTS = [
  { name: 'Carne moída da feira', values: { Calorias: 176, Carboidrato: 0, Proteína: 20, Gordura: 10 }, amount: 454 },
  { name: 'Cebola da feira', values: { Calorias: 41, Carboidrato: 9, Proteína: 1, Gordura: 0 }, amount: 159 },
];
const INVALID = 'Informe de 1 a 50 porções.';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const save = (page) => page.getByRole('button', { name: 'Salvar' });
const servings = (page) => page.getByLabel('Rende (porções)');
const calories = (page) => page.getByRole('region', { name: 'Calorias' });
const meal = (page, name) => page.getByRole('article', { name });

const openFood = async (page, name) => {
  await nav(page).getByRole('link', { name: 'Alimentos' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('link', { name: new RegExp(`^${name} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const fillComposite = async (page, env, name) => {
  await page.goto(`${env.appUrl}foods/new`);
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('radio', { name: 'Pelos ingredientes' }).check();
  for (const ingredient of INGREDIENTS) {
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(ingredient.name);
    await main(page).getByRole('button', { name: new RegExp(`^${ingredient.name} `) }).first().click();
    await page.getByLabel('Quanto?').fill(String(ingredient.amount));
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  }
  await page.getByLabel('Nome da porção').fill('1 porção');
};

const register = async (page, name, mealName) => {
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await meal(page, mealName).getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(name);
  await main(page).getByRole('button', { name: new RegExp(`^${name} `) }).first().click();
  await page.getByLabel('Quanto?').fill('1');
  await page.getByRole('button', { name: 'Registrar' }).click();
  await expect(page.getByRole('status').filter({ hasText: `${name} registrado` })).toBeVisible();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(meal(page, mealName)).toContainText(name);
};

test('[RF-ALI-ALIMENTO-021] 25 porções do alimento composto', async ({ page, env, accounts }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e cadastra os dois ingredientes', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    for (const food of INGREDIENTS) {
      await page.goto(`${env.appUrl}foods/new`);
      await page.getByLabel('Nome', { exact: true }).fill(food.name);
      for (const [label, amount] of Object.entries(food.values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
      await save(page).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    }
  });

  await test.step('0, 51 ou 2,5 porções: o campo mostra o erro e o alimento não é salvo (ALIMENTO-021 C05)', async () => {
    await fillComposite(page, env, POT);
    await expect(servings(page)).toHaveValue('1');
    for (const wrong of ['0', '51', '2,5']) {
      await servings(page).fill(wrong);
      await save(page).click();
      await expect(main(page)).toContainText(INVALID);
      await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeVisible();
    }
  });

  await test.step('com 5 porções, "1 porção (122,6 g)" tem 173 kcal e vira a medida padrão (ALIMENTO-021 C01)', async () => {
    await servings(page).fill('5');
    await expect(main(page)).not.toContainText(INVALID);
    await expect(calories(page)).toContainText('1 porção (122,6 g)');
    await expect(calories(page)).toContainText('173');
    await save(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await openFood(page, POT);
    await expect(main(page)).toContainText(/1 porção · 12[23]/);
    await expect(calories(page)).toContainText('173');
  });

  await test.step('uma porção no diário soma 173 kcal, e não as 864 da panela (ALIMENTO-021 C02)', async () => {
    await register(page, POT, 'Almoço');
    await expect(meal(page, 'Almoço')).toContainText(/173\s*kcal/);
  });

  await test.step('um composto de 1 porção, já no diário, passa a render 5: a porção muda e o registro fica (ALIMENTO-021 C04)', async () => {
    await fillComposite(page, env, SINGLE);
    await save(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await register(page, SINGLE, 'Jantar');
    await expect(meal(page, 'Jantar')).toContainText(/864\s*kcal/);
    await openFood(page, SINGLE);
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
    await expect(servings(page)).toHaveValue('1');
    await servings(page).fill('5');
    await save(page).click();
    await expect(page.getByRole('heading', { level: 1, name: SINGLE })).toBeVisible();
    await expect(calories(page)).toContainText('173');
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await page.reload();
    await expect(meal(page, 'Jantar')).toContainText(/864\s*kcal/);
  });
});
