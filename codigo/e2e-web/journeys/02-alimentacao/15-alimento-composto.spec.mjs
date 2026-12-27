// Journey 15 — The composite food (module 02, nutrition). Black box against the real dev environment (ADR-0066): an empty
// test account creates its family, registers coffee, milk and sugar, puts them together in a "Café com leite" whose
// serving is the sum of the ingredients, registers it in the diary, corrects the milk and generates a menu with it.
// Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-018 · C01 Valores pelos ingredientes; C02 Aparece na busca do diário; C03 Entra no cardápio no café da
//                         manhã e nos lanches; C05 Ingrediente editado; C06 Sem ingredientes
// The ingredients are foods of the family, so the values are the ones of the scenario whatever the base catalog says.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const LATTE = 'Café com leite';
const INGREDIENTS = [
  { name: 'Café coado', liquid: true, values: { Calorias: 2, Carboidrato: 0, Proteína: 0.3, Gordura: 0 }, amount: 150, line: '150 mL · 3 kcal' },
  { name: 'Leite integral', liquid: true, values: { Calorias: 62, Carboidrato: 4.7, Proteína: 3.2, Gordura: 3.3 }, amount: 50, line: '50 mL · 31 kcal' },
  { name: 'Açúcar', liquid: false, values: { Calorias: 387, Carboidrato: 97, Proteína: 0, Gordura: 0 }, amount: 10, line: '10 g · 39 kcal' },
];
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const save = (page) => page.getByRole('button', { name: 'Salvar' });
const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const breakfast = (page) => page.getByRole('article', { name: 'Café da manhã' });

const fillValues = async (page, values) => {
  for (const [label, amount] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
};

const openFood = async (page, name) => {
  await nav(page).getByRole('link', { name: 'Alimentos' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('link', { name: new RegExp(`^${name} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const addIngredient = async (page, { name, amount }) => {
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('button', { name: new RegExp(`^${name} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(amount));
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
};

test('[RF-ALI-ALIMENTO-018] 15 alimento composto', async ({ page, env, accounts }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e cadastra os três ingredientes', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    for (const food of INGREDIENTS) {
      await page.goto(`${env.appUrl}foods/new`);
      await page.getByLabel('Nome', { exact: true }).fill(food.name);
      if (food.liquid) await page.getByRole('radio', { name: 'Líquido (mL)' }).check();
      await fillValues(page, food.values);
      await save(page).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    }
  });

  await test.step('sem ingredientes, "Salvar" fica desativado (ALIMENTO-018 C06)', async () => {
    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(LATTE);
    await page.getByRole('radio', { name: 'Pelos ingredientes' }).check();
    await expect(save(page)).toBeDisabled();
  });

  await test.step('com os três ingredientes, a porção "1 xícara (210 g)" tem 73 kcal e vira a medida padrão (ALIMENTO-018 C01)', async () => {
    for (const ingredient of INGREDIENTS) {
      await addIngredient(page, ingredient);
      await expect(main(page)).toContainText(ingredient.line);
    }
    await page.getByLabel('Nome da porção').fill('1 xícara');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('1 xícara (210 g)');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('73');
    for (const group of ['Café da manhã', 'Lanches']) await tick(page.getByRole('checkbox', { name: group }));
    await save(page).click();
    // Saving goes back to the list by itself: a search typed before that is lost.
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await openFood(page, LATTE);
    await expect(main(page)).toContainText('1 xícara · 210 g');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('73');
  });

  await test.step('a busca do diário por "café" traz o composto, com a medida "1 xícara", e registra 73 kcal (ALIMENTO-018 C02)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await breakfast(page).getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill('café');
    const found = main(page).getByRole('button', { name: new RegExp(`^${LATTE} `) }).first();
    await expect(found).toContainText('1 xícara');
    await found.click();
    await page.getByLabel('Quanto?').fill('1');
    await page.getByRole('button', { name: 'Registrar' }).click();
    // After registering, the screen stays on Adicionar alimento with the snackbar.
    await expect(page.getByRole('status').filter({ hasText: `${LATTE} registrado no café da manhã.` })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(breakfast(page)).toContainText(LATTE);
    await expect(breakfast(page)).toContainText(/73\s*kcal/);
  });

  await test.step('leite corrigido para 100 kcal: o composto passa a 92 kcal e o registro do diário fica com 73 (ALIMENTO-018 C05)', async () => {
    await openFood(page, 'Leite integral');
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Editar alimento' })).toBeVisible();
    await fillValues(page, { Calorias: 100, Carboidrato: 10, Proteína: 6, Gordura: 4 });
    await save(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Leite integral' })).toBeVisible();
    // The service recalculates the composite after the correction: a person who comes back finds the new value.
    await expect(async () => {
      await page.reload();
      await openFood(page, LATTE);
      await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('92', { timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(breakfast(page)).toContainText(/73\s*kcal/);
  });

  await test.step('o cardápio da semana usa o composto no café da manhã e nos lanches, nunca no almoço nem no jantar (ALIMENTO-018 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho');
    await expect(days(page)).toHaveCount(7);
    for (let day = 0; day < 7; day += 1) {
      await days(page).nth(day).click();
      await expect(days(page).nth(day)).toBeChecked();
      for (const name of ['Café da manhã', 'Lanche da tarde']) await expect(meal(page, name).getByRole('heading', { level: 3 })).toHaveText(LATTE);
      for (const name of ['Almoço', 'Jantar']) await expect(meal(page, name).filter({ hasText: LATTE })).toHaveCount(0);
    }
  });
});
