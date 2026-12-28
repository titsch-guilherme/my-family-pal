// Journey 18 — The flexible ingredients (module 02, nutrition). Black box against the real dev environment (ADR-0066): an
// empty test account creates its family with the dependent Lia, two recipes and a target, marks an ingredient of each
// recipe as flexible, sees the menu adjust them for whoever has a target, changes an amount by hand, logs the planned
// lunch and takes the mark away. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-RECEITA-012  · C01 Marcar como flexível; C02 Ingrediente novo vem fixo; C03 Desmarcar;
//                         C04 Ingrediente sem calorias; C05 Cardápio que já existe
//   RF-ALI-CARDAPIO-014 · C01 Ajuste distribuído no dia; C07 Ver as próprias quantidades; C08 Ver as quantidades de
//                         todos e o total a preparar; C09 Mudar uma quantidade à mão; C10 Registrar o que estava no
//                         cardápio
// Every food is of the family, so the values are the ones of the scenario whatever the base catalog says.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const BREAD = 'Pão da casa';
const RICE = 'Arroz da casa';
const CHICKEN = 'Frango da casa';
const SALT = 'Sal da casa';
const BREAKFAST = 'Pão com frango';
const LUNCH = 'Frango com arroz';
/** Grams of bread and rice in one serving, and the calories of the foods in 100 g. */
const BREAD_PER_SERVING = 60;
const RICE_PER_SERVING = 50;
const CHICKEN_PER_SERVING = 120;
const RICE_KCAL = 348;
const CHICKEN_KCAL = 165;

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const save = (page) => page.getByRole('button', { name: 'Salvar', exact: true });
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
/** The bars of "Ajustar refeição": one for each flexible ingredient of the person chosen, and one for the serving. */
const bars = (page) => main(page).getByRole('region', { name: 'Quantidade' });
const servingField = (page) => bars(page).getByRole('textbox', { name: 'Porção, em porções' });
const mark = (page) => page.getByRole('checkbox', { name: 'Quantidade flexível' });
const coverage = (page) => page.getByRole('region', { name: 'Cobertura das metas hoje' });
const number = (text) => Number(text.replace('.', '').replace(',', '.'));

const newFood = async (page, env, name, values) => {
  await page.goto(`${env.appUrl}foods/new`);
  await page.getByLabel('Nome', { exact: true }).fill(name);
  for (const [label, amount] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
};

/** Opens the ingredient to be added, with its amount in grams, and stops before "Adicionar". */
const chooseIngredient = async (page, food, grams) => {
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(food);
  await page.getByRole('button', { name: new RegExp(`^${food} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(grams));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
};

const newRecipe = async (page, { name, category, ingredients }) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('checkbox', { name: category }).check();
  await page.getByLabel('Rende (porções)').fill('1');
  for (const [food, grams] of ingredients) {
    await chooseIngredient(page, food, grams);
    // A new ingredient comes fixed, and one without calories does not offer the option (RECEITA-012 C02 and C04).
    if (food === SALT) await expect(mark(page)).toHaveCount(0);
    else await expect(mark(page)).not.toBeChecked();
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
    await expect(main(page).getByRole('listitem').filter({ hasText: food })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  // The form leaves only after the write; the notice is gone in a few seconds and cannot be relied on.
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

/** Opens the recipe, sets the mark of one ingredient and saves; returns to the detail. */
const setMark = async (page, recipe, food, on) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('link', { name: new RegExp(`^${recipe} `) }).click();
  const kcal = await page.getByRole('region', { name: 'Calorias' }).innerText();
  await page.getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
  await main(page).getByRole('button', { name: new RegExp(`^${food}`) }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ingrediente' })).toBeVisible();
  if (on) await tick(mark(page));
  else {
    await mark(page).locator('xpath=ancestor::label').click();
    await expect(mark(page)).not.toBeChecked();
  }
  await save(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Editar receita' })).toBeVisible();
  await save(page).click();
  await expect(page.getByRole('heading', { level: 1, name: recipe })).toBeVisible();
  // The calories and the macros of a serving stay the same (RECEITA-012 C01).
  await expect(page.getByRole('region', { name: 'Calorias' })).toHaveText(kcal, { useInnerText: true });
};

const ingredient = (page, food) => main(page).getByRole('button', { name: new RegExp(`^${food}`) });

const openMenu = async (page) => {
  await nav(page).getByRole('link', { name: 'Cardápio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};

const generate = async (page, first) => {
  await openMenu(page);
  if (!first) await main(page).getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('button', { name: 'Gerar cardápio' }).click();
  const dialog = page.getByRole('dialog', { name: /^Gerar cardápio/ });
  await dialog.getByRole('button', { name: 'Gerar' }).click();
  await expect(dialog).toBeHidden();
  // The scene stays for a few seconds, also when the menu is already there (RF-ALI-CARDAPIO-018).
  await expect(main(page).getByRole('region', { name: 'Gerando o cardápio' })).toBeHidden();
  await expect(main(page)).toContainText('· rascunho');
};

const adjust = async (page, name) => {
  await meal(page, name).getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
  await expect(servingField(page)).toHaveValue(/\d/);
  // The meal arrives in two reads (cached, then fresh).
  await page.waitForLoadState('networkidle');
};

const back = async (page) => {
  await page.getByRole('link', { name: 'Voltar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};

const choosePerson = async (page, member) => {
  const person = main(page).getByRole('group', { name: 'Ajustar para' }).getByRole('button', { name: new RegExp(`${member}$`) });
  await person.click();
  await expect(person).toHaveAttribute('aria-pressed', 'true');
};
const amountField = (page, food) => bars(page).getByRole('textbox', { name: `${food}, em gramas` });
const servingsOf = async (page, member) => {
  await choosePerson(page, member);
  return number(await servingField(page).inputValue());
};
const amountOf = async (page, food, member) => {
  await choosePerson(page, member);
  return number(await amountField(page, food).inputValue());
};
const setAmount = async (page, food, member, value) => {
  await choosePerson(page, member);
  await amountField(page, food).fill(value);
};
const totalToPrepare = async (page) => number((await bars(page).innerText()).match(/Preparar ([\d.,]+) g no total/)[1]);

test('[RF-ALI-RECEITA-012][RF-ALI-CARDAPIO-014] 18 ingrediente flexível', async ({ page, env, accounts }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  let rice;

  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família com a dependente Lia, os alimentos e a meta', async () => {
    const account = await accounts.create('Guilherme Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // The consent banner covers the last items of the navigation until it is answered.
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família' }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText('Perfil de Lia criado.')).toBeVisible();

    await newFood(page, env, BREAD, { Calorias: 299, Carboidrato: 60, Proteína: 8, Gordura: 3 });
    await newFood(page, env, RICE, { Calorias: RICE_KCAL, Carboidrato: 80, Proteína: 7, Gordura: 0 });
    await newFood(page, env, CHICKEN, { Calorias: CHICKEN_KCAL, Carboidrato: 0, Proteína: 30, Gordura: 5 });
    await newFood(page, env, SALT, { Calorias: 0, Carboidrato: 0, Proteína: 0, Gordura: 0 });

    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('280');
    await page.getByLabel('Proteína').fill('185');
    await page.getByLabel('Gordura').fill('36');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('textbox', { name: 'Carboidrato' })).toBeHidden();
  });

  await test.step('ingrediente novo vem sem a marca, e o sal, sem calorias, não a oferece (RECEITA-012 C02 e C04)', async () => {
    await page.goto(`${env.appUrl}recipes`);
    await newRecipe(page, { name: BREAKFAST, category: 'Café da manhã', ingredients: [[BREAD, BREAD_PER_SERVING], [CHICKEN, 50]] });
    await newRecipe(page, { name: LUNCH, category: 'Almoço e jantar', ingredients: [[RICE, RICE_PER_SERVING], [CHICKEN, CHICKEN_PER_SERVING], [SALT, 2]] });
    await expect(main(page)).not.toContainText('Flexível');
  });

  await test.step('com o cardápio pronto, marcar o pão e o arroz: as receitas mostram o selo com os mesmos valores, e o cardápio não muda (RECEITA-012 C01 e C05)', async () => {
    await generate(page, true);
    const before = await main(page).getByRole('article').allInnerTexts();
    await setMark(page, BREAKFAST, BREAD, true);
    await setMark(page, LUNCH, RICE, true);
    await expect(ingredient(page, RICE)).toContainText('Flexível');
    await expect(ingredient(page, CHICKEN)).not.toContainText('Flexível');
    await openMenu(page);
    expect(await main(page).getByRole('article').allInnerTexts()).toEqual(before);
    await adjust(page, 'Almoço');
    await expect(bars(page).getByRole('slider')).toHaveCount(1);
    await back(page);
  });

  await test.step('gerar de novo aumenta o pão e o arroz de quem tem meta, no dia inteiro, e o cartão mostra a quantidade dele (CARDAPIO-014 C01 e C07)', async () => {
    await generate(page, false);
    await expect(meal(page, 'Café da manhã')).toContainText(/Para você: \d+ g de pão da casa/);
    await expect(meal(page, 'Almoço')).toContainText(/Para você: \d+ g de arroz da casa/);
    await expect(meal(page, 'Jantar')).toContainText(/Para você: \d+ g de arroz da casa/);
    await expect(coverage(page)).toContainText(/Carb\. (9\d|10\d|110)%/);
    await adjust(page, 'Café da manhã');
    expect(await amountOf(page, BREAD, 'Você')).toBeGreaterThan(BREAD_PER_SERVING * (await servingsOf(page, 'Você')));
    await back(page);
  });

  await test.step('ajustar refeição mostra a quantidade da receita, a de cada um e o total; a Lia, sem meta, fica com a da receita (CARDAPIO-014 C08)', async () => {
    await adjust(page, 'Almoço');
    // A dish with a flexible ingredient stays at the serving of the recipe (RN-ALI-CARDAPIO-019).
    expect(await servingsOf(page, 'Você')).toBe(1);
    await expect(bars(page)).toContainText(`Na receita: ${RICE_PER_SERVING} g`);
    await expect(bars(page)).not.toContainText(CHICKEN);
    rice = await amountOf(page, RICE, 'Você');
    expect(rice).toBeGreaterThan(RICE_PER_SERVING);
    const lia = await amountOf(page, RICE, 'Lia');
    expect(lia).toBe(RICE_PER_SERVING * (await servingsOf(page, 'Lia')));
    expect(await totalToPrepare(page)).toBe(rice + lia);
  });

  await test.step('mudar o próprio arroz à mão: fica marcado, o total e a cobertura mudam (CARDAPIO-014 C09)', async () => {
    const lia = await amountOf(page, RICE, 'Lia');
    await setAmount(page, RICE, 'Você', '1.500'); // a thousand, not 1,5 g (DEC-2011)
    expect(await totalToPrepare(page)).toBe(1500 + lia);
    await setAmount(page, RICE, 'Você', String(rice + 40));
    expect(await totalToPrepare(page)).toBe(rice + 40 + lia);
    await back(page);
    const covered = await coverage(page).innerText();
    await adjust(page, 'Almoço');
    await setAmount(page, RICE, 'Você', String(rice + 40));
    await save(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect(meal(page, 'Almoço')).toContainText(`Para você: ${rice + 40} g de arroz da casa`);
    await expect(coverage(page)).not.toHaveText(covered, { useInnerText: true });
    await adjust(page, 'Almoço');
    await expect(amountField(page, RICE)).toHaveValue(String(rice + 40));
    await expect(bars(page).getByRole('button', { name: 'Voltar ao calculado' })).toBeVisible();
    await back(page);
  });

  await test.step('"Comi o planejado" registra o almoço com o arroz que estava no cardápio (CARDAPIO-014 C10)', async () => {
    await adjust(page, 'Almoço');
    const servings = await servingsOf(page, 'Você');
    await back(page);
    const planned = ((rice + 40) * RICE_KCAL + CHICKEN_PER_SERVING * servings * CHICKEN_KCAL) / 100;
    await main(page).getByRole('status').filter({ hasText: /^Rascunho\./ }).getByRole('button', { name: 'Aprovar' }).click();
    await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
    await expect(main(page)).toContainText('· aprovado');
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    const lunch = main(page).getByRole('article', { name: 'Almoço' });
    await lunch.getByRole('button', { name: 'Comi o planejado' }).click();
    await page.getByRole('dialog', { name: 'Registrar almoço' }).getByRole('button', { name: 'Registrar tudo' }).click();
    const logged = lunch.getByRole('button', { name: new RegExp(`^${LUNCH}, .* · do cardápio, [\\d.]+ kcal$`) });
    await expect(logged).toBeVisible();
    const kcal = number((await logged.getAttribute('aria-label') ?? (await logged.innerText())).match(/([\d.]+)\s*kcal/)[1]);
    expect(Math.abs(kcal - planned)).toBeLessThanOrEqual(2);
  });

  await test.step('gerar de novo descarta o que foi mudado à mão (CARDAPIO-014 C09)', async () => {
    await generate(page, false);
    await expect(meal(page, 'Almoço')).toContainText(`Para você: ${rice} g de arroz da casa`);
  });

  await test.step('desmarcar: o selo some e o próximo cardápio usa a quantidade da receita (RECEITA-012 C03)', async () => {
    await setMark(page, LUNCH, RICE, false);
    await expect(ingredient(page, RICE)).not.toContainText('Flexível');
    await generate(page, false);
    await expect(meal(page, 'Almoço')).not.toContainText('Para você:');
    await adjust(page, 'Almoço');
    await expect(bars(page).getByRole('slider')).toHaveCount(1);
  });
});
