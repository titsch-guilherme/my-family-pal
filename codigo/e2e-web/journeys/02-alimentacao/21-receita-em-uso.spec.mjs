// Journey 21 — A recipe and its food already in use (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, tries to save a recipe without what it needs, measures an
// ingredient in tablespoons, plans the week and then changes the food, changes the recipe and deletes both. The menu
// already planned keeps its values, and the diary logs from it after a warning. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-006  · C01 Edição propaga para receitas
//   RF-ALI-ALIMENTO-007  · C02 Alimento em uso
//   RF-ALI-DIARIO-006    · C08 Prato que saiu do catálogo
//   RF-ALI-RECEITA-003   · C02 Sem ingredientes; C03 Sem refeição marcada; C04 Receita em mais de uma refeição
//   RF-ALI-RECEITA-004   · C02 Cardápios existentes
//   RF-ALI-RECEITA-005   · C02 Receita em cardápio vigente
//   RF-ALI-RECEITA-008   · C01 Ingrediente em colher de sopa
import { expect, test } from '../../support/journey.mjs';
import { addIngredient, approveMenu, escape, generateMenu, main, newFood, newRecipe, notice, openNewRecipe, openSection, saveRecipe, startFamily } from '../../support/nutrition.mjs';

const BREAD = 'Pão da padaria';
const SAUCE = 'Molho inglês da casa';
const TOAST = 'Torrada da padaria';
const SANDWICH = 'Sanduíche da padaria';
const CURRY = 'Frango ao curry';

const card = (page, name) => main(page).getByRole('link', { name: new RegExp(`^${escape(name)} `) });
const calories = (page) => page.getByRole('region', { name: 'Calorias' });
const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');
const mealNamed = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const recipeOf = async (page, name) => (await mealNamed(page, name).getByRole('heading', { level: 3 }).allInnerTexts())[0];

const moreActions = async (page, action) => {
  await page.getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog').getByRole('button', { name: action, exact: true }).click();
};

const openRecipe = async (page, name) => {
  await openSection(page, 'Receitas');
  await card(page, name).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const openFood = async (page, name) => {
  await openSection(page, 'Alimentos');
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('link', { name: new RegExp(`^${escape(name)} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

test('[RF-ALI-ALIMENTO-006][RF-ALI-ALIMENTO-007][RF-ALI-DIARIO-006][RF-ALI-RECEITA-003][RF-ALI-RECEITA-004][RF-ALI-RECEITA-005][RF-ALI-RECEITA-008] 21 receita em uso', async ({ page, env, accounts }) => {
  test.setTimeout(400_000);
  await test.step('pré-voo: conta de teste vazia; cria a família e cadastra o pão e o molho', async () => {
    await startFamily(page, env, await accounts.create('Marina Teste'));
    await newFood(page, { name: BREAD, values: { Carboidrato: 50, Proteína: 8, Gordura: 3 } });
    await newFood(page, { name: SAUCE, liquid: true, values: { Carboidrato: 20, Proteína: 0, Gordura: 0 } });
  });

  await test.step('salvar sem refeição e sem ingrediente é recusado, e cada falta tem a mensagem dela (RECEITA-003 C02 e C03)', async () => {
    await openNewRecipe(page);
    await page.getByLabel('Nome', { exact: true }).fill(TOAST);
    await page.getByLabel('Rende (porções)').fill('1');
    await page.getByRole('button', { name: 'Salvar receita' }).click();
    await expect(main(page).getByRole('alert').filter({ hasText: 'Marque ao menos uma refeição' })).toBeVisible();
    await expect(main(page).getByRole('alert').filter({ hasText: 'Adicione ao menos um ingrediente.' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
    for (const meal of ['Café da manhã', 'Lanches']) await page.getByRole('checkbox', { name: meal }).check();
    await expect(main(page).getByRole('alert').filter({ hasText: 'Marque ao menos uma refeição' })).toHaveCount(0);
    await addIngredient(page, { food: BREAD, amount: 100 });
    await expect(main(page).getByRole('alert')).toHaveCount(0);
    // 50 × 4 + 8 × 4 + 3 × 9
    await expect(calories(page)).toContainText(/259\s*kcal por porção/);
    await saveRecipe(page, TOAST);
  });

  await test.step('ingrediente em colher de sopa: 0,5 colher são 7,5 mL, e as calorias usam 7,5 mL (RECEITA-008 C01)', async () => {
    await openNewRecipe(page);
    await page.getByLabel('Nome', { exact: true }).fill(SANDWICH);
    await page.getByRole('checkbox', { name: 'Lanches' }).check();
    await page.getByLabel('Rende (porções)').fill('2');
    await addIngredient(page, { food: SAUCE, amount: '0,5', unit: 'colher de sopa (15 mL)' });
    await expect(main(page).getByRole('listitem').filter({ hasText: SAUCE })).toHaveText(new RegExp(`${SAUCE}\\s*0,5 colher de sopa · 7,5 mL\\s*6 kcal`));
    await addIngredient(page, { food: BREAD, amount: 200 });
    await saveRecipe(page, SANDWICH);
    await expect(calories(page)).toContainText(/262\s*kcal por porção/);
    await newRecipe(page, { name: CURRY, meals: ['Almoço e jantar'], servings: 2, ingredients: [{ query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', amount: 300 }] });
  });

  await test.step('o cardápio usa a torrada só no café e nos lanches, e o curry só no almoço e no jantar (RECEITA-003 C04)', async () => {
    await openSection(page, 'Cardápio');
    await generateMenu(page, { lateSnack: true });
    await expect(days(page)).toHaveCount(7);
    const toasts = new Set();
    for (let day = 0; day < 7; day += 1) {
      await days(page).nth(day).click();
      await expect(days(page).nth(day)).toBeChecked();
      expect(await recipeOf(page, 'Café da manhã')).toBe(TOAST);
      for (const name of ['Almoço', 'Jantar']) expect(await recipeOf(page, name)).toBe(CURRY);
      for (const name of ['Lanche da tarde', 'Lanche da noite']) {
        const snack = await recipeOf(page, name);
        expect([TOAST, SANDWICH]).toContain(snack);
        if (snack === TOAST) toasts.add(name);
      }
    }
    expect(toasts.size).toBeGreaterThan(0);
    await expect(mealNamed(page, 'Café da manhã')).toContainText('259 kcal por porção');
  });

  await test.step('mudar a gordura do pão de 3 g para 4 g recalcula as duas receitas, e o cardápio gerado não muda (ALIMENTO-006 C01)', async () => {
    await openFood(page, BREAD);
    await moreActions(page, 'Editar');
    await expect(page.getByRole('heading', { level: 1, name: 'Editar alimento' })).toBeVisible();
    await page.getByLabel('Calorias', { exact: true }).fill('');
    await page.getByLabel('Gordura', { exact: true }).fill('4');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(notice(page, 'Alimento salvo.')).toBeVisible();
    await page.reload();
    // The service recomputes the recipes after the food is saved; the screens read them again on every opening.
    await expect(async () => {
      await page.reload();
      await openSection(page, 'Receitas');
      await expect(card(page, TOAST)).toContainText('268 kcal por porção', { timeout: 3_000 });
      await expect(card(page, SANDWICH)).toContainText('271 kcal por porção', { timeout: 3_000 });
    }).toPass({ timeout: 45_000 });
    await openSection(page, 'Cardápio');
    await expect(mealNamed(page, 'Café da manhã')).toContainText('259 kcal por porção');
  });

  await test.step('editar a receita que está no cardápio: o aviso diz que ele mantém os valores e pode ser gerado de novo (RECEITA-004 C02)', async () => {
    await openRecipe(page, TOAST);
    await moreActions(page, 'Editar');
    await expect(main(page).getByRole('status').filter({ hasText: /^Esta receita está no cardápio de \d+ .+\. Esse cardápio mantém os valores de quando ela entrou; gere de novo para usar a versão nova\.$/ })).toBeVisible();
    await page.getByLabel('Rende (porções)').fill('2');
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: TOAST })).toBeVisible();
    await expect(calories(page)).toContainText(/134\s*kcal por porção/);
    await page.reload();
    await openSection(page, 'Cardápio');
    await expect(mealNamed(page, 'Café da manhã')).toContainText('259 kcal por porção');
  });

  await test.step('excluir o pão que está nas receitas é recusado e lista as duas (ALIMENTO-007 C02)', async () => {
    await openFood(page, BREAD);
    await moreActions(page, 'Excluir');
    const confirm = page.getByRole('alertdialog', { name: `Excluir “${BREAD}”?` });
    await confirm.getByRole('button', { name: 'Excluir' }).click();
    await expect(confirm.getByRole('alert')).toContainText('Tire-o delas antes de excluir.');
    for (const recipe of [TOAST, SANDWICH]) await expect(confirm.getByRole('alert')).toContainText(`“${recipe}”`);
    await confirm.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: BREAD })).toBeVisible();
  });

  await test.step('excluir a receita do cardápio: a confirmação cita a semana, e o cardápio continua mostrando a receita (RECEITA-005 C02)', async () => {
    await openRecipe(page, TOAST);
    await moreActions(page, 'Excluir');
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toContainText(/Esta receita está no cardápio de \d+ .+\. Os cardápios já planejados não mudam/);
    await confirm.getByRole('button', { name: 'Excluir' }).click();
    await expect(notice(page, 'Receita excluída.')).toBeVisible();
    await expect(card(page, CURRY)).toBeVisible();
    await expect(card(page, TOAST)).toHaveCount(0);
    await page.reload();
    await openSection(page, 'Cardápio');
    await expect(mealNamed(page, 'Café da manhã').getByRole('heading', { level: 3, name: TOAST })).toBeVisible();
    await expect(mealNamed(page, 'Café da manhã')).toContainText('259 kcal por porção');
  });

  await test.step('sem a receita e sem o pão no catálogo, com intolerância à lactose: "Registrar tudo" avisa que não deu para conferir, e "Registrar" registra com os valores do cardápio (DIARIO-006 C08)', async () => {
    await approveMenu(page);
    // The bread leaves the catalog only when no recipe uses it any more (RN-ALI-ALIMENTO-010).
    await openRecipe(page, SANDWICH);
    await moreActions(page, 'Excluir');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Excluir' }).click();
    await expect(card(page, CURRY)).toBeVisible();
    await expect(card(page, SANDWICH)).toHaveCount(0);
    await openFood(page, BREAD);
    await moreActions(page, 'Excluir');
    await page.getByRole('alertdialog', { name: `Excluir “${BREAD}”?` }).getByRole('button', { name: 'Excluir' }).click();
    await expect(notice(page, 'Alimento excluído.')).toBeVisible();
    await openSection(page, 'Diário');
    await moreActions(page, 'Dieta e alergias');
    await page.getByRole('region', { name: 'Alergias e intolerâncias' }).getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
    await page.getByRole('checkbox', { name: 'Intolerância à lactose' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(notice(page, 'Restrições salvas.')).toBeVisible();
    // Read again from the service, not from what the screens kept.
    await page.reload();
    await openSection(page, 'Diário');
    const breakfast = main(page).getByRole('article', { name: 'Café da manhã' });
    const logged = breakfast.getByRole('button', { name: new RegExp(`^${TOAST}, .*259 kcal$`) });
    await breakfast.getByRole('button', { name: 'Comi o planejado' }).click();
    await page.getByRole('dialog', { name: 'Registrar café da manhã' }).getByRole('button', { name: 'Registrar tudo' }).click();
    const warning = page.getByRole('alertdialog', { name: 'Não foi possível conferir as restrições de Marina Teste' });
    await expect(warning).toContainText(`${TOAST} não está mais no catálogo. O aviso não impede: registrar mesmo assim?`);
    await expect(logged).toHaveCount(0);
    await warning.getByRole('button', { name: 'Registrar' }).click();
    await expect(logged).toBeVisible();
  });
});
