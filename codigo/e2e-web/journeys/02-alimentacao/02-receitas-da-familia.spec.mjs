// Journey 02 — The family recipes (module 02, nutrition). Black box against the real dev environment (ADR-0066): an
// empty test account creates its family, sees the empty recipe catalog, creates recipes with ingredients from the base
// catalog (USDA, in English), registers a missing ingredient without losing the recipe, reads the detail and the values
// per serving, filters and searches the list, changes an ingredient and deletes a recipe. Nothing is mocked.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-RECEITA-001 · C01 Lista com filtro; C02 Busca por nome
//   RF-ALI-RECEITA-002 · C01 Detalhe
//   RF-ALI-RECEITA-003 · C01 Receita válida
//   RF-ALI-RECEITA-004 · C01 Alterar ingrediente
//   RF-ALI-RECEITA-005 · C01 Exclusão confirmada
//   RF-ALI-RECEITA-008 · C02 Medida que o alimento não tem
//   RF-ALI-RECEITA-009 · C02 Nutrientes por porção
// What the published app does not do as the scenario says stays out of this list (the empty catalog button, the
// messages when saving without ingredients or meals, the tablespoon in mL, the fibers per ingredient, the food
// registered from the recipe usable in it; DIV-192 to DIV-198).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const list = (page) => page.getByRole('main');
const card = (page, name) => list(page).getByRole('link', { name: new RegExp(`^${name} `) });

const addIngredient = async (page, query, food, amount, unit = 'gramas') => {
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Escolha o ingrediente' })).toBeVisible();
  const option = page.getByRole('button', { name: new RegExp(`^${food} `) }).first();
  // A food saved a moment ago reaches the search a few seconds later.
  await expect(async () => {
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill('');
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(query);
    await expect(option).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 30000 });
  await option.click();
  await page.getByLabel('Quanto?').fill(String(amount));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: unit });
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: /receita|Editar/ })).toBeVisible();
};

const fillRecipe = async (page, { name, servings, minutes, meals }) => {
  await page.getByLabel('Nome', { exact: true }).fill(name);
  for (const meal of meals) await page.getByRole('checkbox', { name: meal }).check();
  await page.getByLabel('Rende (porções)').fill(String(servings));
  if (minutes) await page.getByLabel('Tempo de preparo (opcional)').fill(String(minutes));
};

// The detail opened right after saving says the recipe is no longer in the family until the read side catches up
// (DIV-192): reload until it shows.
const openSaved = async (page, name) => {
  await expect(page.getByRole('status').filter({ hasText: 'Receita salva.' })).toBeVisible();
  await expect(async () => {
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 30000 });
};

const newRecipe = async (page) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await list(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
};

test('[RF-ALI-RECEITA-001][RF-ALI-RECEITA-002][RF-ALI-RECEITA-003][RF-ALI-RECEITA-004][RF-ALI-RECEITA-005][RF-ALI-RECEITA-008][RF-ALI-RECEITA-009] 02 receitas da família', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e abre Receitas vazia', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186).
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Receitas' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nenhuma receita ainda' })).toBeVisible();
  });

  await test.step('receita válida com ingredientes do catálogo base: calorias por porção calculadas (RECEITA-003 C01)', async () => {
    await newRecipe(page);
    await fillRecipe(page, { name: 'Panqueca de banana e aveia', servings: 4, minutes: 20, meals: ['Café da manhã', 'Lanches'] });
    await addIngredient(page, 'banana', 'Bananas, raw', 240);
    await addIngredient(page, 'oats', 'Oats, whole grain, steel cut', 80);
    const items = list(page).getByRole('listitem');
    await expect(items.nth(0)).toHaveText(/Bananas, raw\s*240 g\s*214 kcal/);
    await expect(items.nth(1)).toHaveText(/Oats, whole grain, steel cut\s*80 g\s*303 kcal/);
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('129kcal por porção');
    await page.getByLabel('Modo de preparo (opcional)').fill('Amasse a banana, misture com a aveia e doure.');
    await page.getByRole('button', { name: 'Salvar receita' }).click();
    await openSaved(page, 'Panqueca de banana e aveia');
  });

  await test.step('detalhe: refeições, tempo, porções, ingredientes, preparo e nutrientes por porção, parciais marcados (RECEITA-002 C01, RECEITA-009 C02)', async () => {
    await expect(page.getByText('4 porções · 20 min · Para Café da manhã e Lanches')).toBeVisible();
    await expect(page.getByRole('img', { name: 'Carboidrato 82%, proteína 9%, gordura 9% das calorias' })).toBeVisible();
    await expect(list(page).getByRole('button', { name: 'Bananas, raw 240 g 214 kcal' })).toBeVisible();
    await expect(list(page).getByRole('button', { name: 'Oats, whole grain, steel cut 80 g 303 kcal' })).toBeVisible();
    await expect(page.getByText('Amasse a banana, misture com a aveia e doure.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Nutrientes por porção' })).toBeVisible();
    const per = (term) => list(page).getByRole('term').filter({ hasText: new RegExp(`^${term}$`) }).locator('xpath=following-sibling::*[1]').last();
    await expect(per('Calorias')).toHaveText('129 kcal');
    await expect(per('Carboidrato')).toHaveText('27,6 g');
    await expect(per('Proteína')).toHaveText('3,2 g');
    await expect(per('Gordura')).toHaveText('1,3 g');
    await expect(per('Fibras \\*')).toHaveText('1,6 g');
    await expect(page.getByText('* Parcial: algum ingrediente não informa este dado.')).toBeVisible();
    await list(page).getByRole('button', { name: 'Bananas, raw 240 g 214 kcal' }).click();
    await expect(page.getByRole('dialog', { name: 'Bananas, raw' })).toContainText('Por porção: 60 g · 53 kcal · C 13,7 g · P 0,7 g · G 0,2 g');
    await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('ingrediente que não existe: oferece cadastrar o alimento e a receita em edição continua lá', async () => {
    const flour = 'Fubá da vó'; // the account is new: nothing of the family has this name yet
    await newRecipe(page);
    await fillRecipe(page, { name: 'Frango grelhado com fubá', servings: 2, minutes: 30, meals: ['Almoço e jantar'] });
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(flour);
    await expect(page.getByRole('heading', { name: `Nada encontrado para “${flour}”` })).toBeVisible();
    await page.getByRole('button', { name: 'Cadastrar alimento' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeVisible();
    await page.getByLabel('Nome', { exact: true }).fill(flour);
    for (const [label, amount] of [['Calorias', 360], ['Carboidrato', 75], ['Proteína', 10], ['Gordura', 1]]) await page.getByLabel(label, { exact: true }).fill(String(amount));
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Alimento salvo.' })).toBeVisible();
    await page.goBack();
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
    await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Frango grelhado com fubá');
    await expect(page.getByLabel('Rende (porções)')).toHaveValue('2');
    await expect(page.getByRole('checkbox', { name: 'Almoço e jantar' })).toBeChecked();
    // The food just registered does not show in this ingredient search until the page reloads (DIV-197).
    await addIngredient(page, 'chicken breast', 'Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw', 300);
    await page.getByRole('button', { name: 'Salvar receita' }).click();
    await openSaved(page, 'Frango grelhado com fubá');
  });

  await test.step('lista: filtro por refeição mostra refeições, tempo, porções e macros por porção; busca sem acento e maiúsculas (RECEITA-001 C01 e C02)', async () => {
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await expect(card(page, 'Panqueca de banana e aveia')).toBeVisible();
    await expect(card(page, 'Frango grelhado com fubá')).toBeVisible();
    await list(page).getByRole('radio', { name: 'Café da manhã' }).check();
    await expect(card(page, 'Frango grelhado com fubá')).toHaveCount(0);
    await expect(card(page, 'Panqueca de banana e aveia')).toContainText('4 porções · 20 min · 129 kcal por porção');
    await expect(card(page, 'Panqueca de banana e aveia')).toContainText('Para Café da manhã e Lanches · P 3 g · C 28 g · G 1 g');
    await list(page).getByRole('radio', { name: 'Todas' }).check();
    await page.getByRole('searchbox', { name: 'Buscar receita' }).fill('FUBA');
    await expect(card(page, 'Frango grelhado com fubá')).toBeVisible();
    await expect(card(page, 'Panqueca de banana e aveia')).toHaveCount(0);
    await page.getByRole('searchbox', { name: 'Buscar receita' }).fill('');
  });

  await test.step('um alimento sólido sem densidade não oferece colher de sopa (RECEITA-008 C02)', async () => {
    await card(page, 'Panqueca de banana e aveia').click();
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
    await list(page).getByRole('button', { name: /^Bananas, raw/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Bananas, raw' })).toBeVisible();
    const units = page.getByRole('combobox', { name: 'Medida' }).getByRole('option');
    await expect(units.filter({ hasText: 'gramas' })).toHaveCount(1);
    await expect(units.filter({ hasText: /colher de sopa|tbsp/i })).toHaveCount(0);
  });

  await test.step('alterar a quantidade de um ingrediente recalcula a porção (RECEITA-004 C01)', async () => {
    await page.getByLabel('Quanto?').fill('120');
    await expect(page.getByText('120 g = 107 kcal')).toBeVisible();
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Editar receita' })).toBeVisible();
    await expect(list(page).getByRole('listitem').filter({ hasText: 'Bananas, raw' })).toHaveText(/120 g\s*107 kcal/);
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('103kcal por porção');
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await openSaved(page, 'Panqueca de banana e aveia');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('103kcal por porção');
  });

  await test.step('excluir com confirmação tira a receita do catálogo (RECEITA-005 C01)', async () => {
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toContainText('Panqueca de banana e aveia');
    await confirm.getByRole('button', { name: 'Excluir' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Receitas' })).toBeVisible();
    await expect(async () => {
      await page.reload();
      await expect(card(page, 'Frango grelhado com fubá')).toBeVisible({ timeout: 3000 });
      await expect(card(page, 'Panqueca de banana e aveia')).toHaveCount(0);
    }).toPass({ timeout: 30000 });
  });
});
