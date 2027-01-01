// Journey 27 — The ingredients of a dish in the diary (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, a recipe with rice as a flexible ingredient, a composite food and
// a target, approves the menu and then logs, changes, copies and removes dishes with their ingredients. Nothing is mocked
// or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-DIARIO-006 · C06 Refeição que já tem registro
//   RF-ALI-DIARIO-018 · C01 Receita registrada mostra os ingredientes; C02 Abrir a lista inteira; C03 Alimento composto;
//                       C05 A receita muda depois; C07 Copiar e remover o prato
//   RF-ALI-DIARIO-019 · C01 Comi o planejado, com ajuste; C02 Registrar uma receita com flexíveis; C03 Mudar a porção depois
//                       do ajuste; C04 Não comeu o ingrediente; C06 Alterar depois de registrar; C08 Registro rápido;
//                       C09 Tirar um ingrediente que não usei; C10 Mudar a quantidade de um ingrediente não flexível;
//                       C11 Tirar um ingrediente do alimento composto; C12 Pôr de volta ao alterar
// Every food is of the family, so the values are the ones written here whatever the base catalog says.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const CURRY = 'Curry da casa';
const LATTE = 'Café com leite';
/** The recipe makes one serving; `grams` is what goes into it, and the calories are the ones of 100 g. */
const RICE = { name: 'Arroz da casa', grams: 50, values: { Calorias: 348, Carboidrato: 80, Proteína: 7, Gordura: 0 } };
const CHICKEN = { name: 'Frango da casa', grams: 120, values: { Calorias: 165, Carboidrato: 0, Proteína: 30, Gordura: 5 } };
const CREAM = { name: 'Creme da casa', grams: 50, values: { Calorias: 200, Carboidrato: 2, Proteína: 3, Gordura: 20 } };
const OIL = { name: 'Azeite da casa', grams: 5, values: { Calorias: 900, Carboidrato: 0, Proteína: 0, Gordura: 100 } };
const ONION = { name: 'Cebola da casa', grams: 20, values: { Calorias: 40, Carboidrato: 9, Proteína: 1, Gordura: 0 } };
const SALT = { name: 'Sal da casa', grams: 2, values: { Calorias: 0, Carboidrato: 0, Proteína: 0, Gordura: 0 } };
const DISH = [RICE, CHICKEN, CREAM, OIL, ONION, SALT];
const YOGURT = { name: 'Iogurte da casa', grams: 50, values: { Calorias: 60, Carboidrato: 5, Proteína: 4, Gordura: 3 } };
const COFFEE = { name: 'Café coado', liquid: true, grams: 150, values: { Calorias: 2, Carboidrato: 0, Proteína: 0.3, Gordura: 0 } };
const MILK = { name: 'Leite integral', liquid: true, grams: 50, values: { Calorias: 62, Carboidrato: 4.7, Proteína: 3.2, Gordura: 3.3 } };
const SUGAR = { name: 'Açúcar', grams: 10, values: { Calorias: 387, Carboidrato: 97, Proteína: 0, Gordura: 0 } };

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const meal = (page, name) => main(page).getByRole('article', { name });
const summary = (scope) => scope.getByRole('region', { name: 'Resumo do dia' });
const number = (text) => Number(text.replaceAll('.', '').replace(',', '.'));
const kcalOf = (food, grams) => (food.values.Calorias * grams) / 100;
/** The calories of the dish with these grams; what is not given stays as the recipe has it. */
const dishKcal = (grams = {}) => DISH.reduce((sum, food) => sum + kcalOf(food, grams[food.name] ?? food.grams), 0);

const newFood = async (page, env, food) => {
  await page.goto(`${env.appUrl}foods/new`);
  await page.getByLabel('Nome', { exact: true }).fill(food.name);
  if (food.liquid) await page.getByRole('radio', { name: 'Líquido (mL)' }).check();
  for (const [label, amount] of Object.entries(food.values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
};

const addIngredient = async (page, food, { flexible = false } = {}) => {
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(food.name);
  await page.getByRole('button', { name: new RegExp(`^${food.name} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(food.grams));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: food.liquid ? 'mililitros' : 'gramas' });
  if (flexible) await tick(page.getByRole('checkbox', { name: 'Quantidade flexível' }));
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(main(page)).toContainText(food.name);
};

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

/** The dish in the diary: the button with its name, portion and calories, and the list under it. */
const entry = (page, mealName, dish) => meal(page, mealName).getByRole('button', { name: new RegExp(`^${dish}, `) });
const ingredients = (page, mealName) => meal(page, mealName).getByRole('list', { name: 'Ingredientes' });
const line = (page, mealName, food) => ingredients(page, mealName).getByRole('listitem').filter({ hasText: food.name });
const entryKcal = async (page, mealName, dish) => {
  const button = entry(page, mealName, dish);
  await expect(button).toBeVisible();
  return number(((await button.getAttribute('aria-label')) ?? (await button.innerText())).match(/([\d.]+)\s*kcal/)[1]);
};
const near = (kcal, expected) => expect(Math.abs(kcal - expected), `${kcal} kcal, expected ${expected}`).toBeLessThanOrEqual(1);

const planned = async (page, mealName) => {
  await meal(page, mealName).getByRole('button', { name: 'Comi o planejado' }).click();
  const sheet = page.getByRole('dialog', { name: `Registrar ${mealName.toLowerCase()}` });
  await expect(sheet.getByRole('checkbox', { name: new RegExp(CURRY) })).toBeChecked();
  return sheet;
};
const amountField = (scope, food) => scope.getByRole('textbox', { name: `${food.name}, em gramas` });
const lower = (name) => `${name.charAt(0).toLowerCase()}${name.slice(1)}`;
const otherField = (scope, food) => scope.getByRole('textbox', { name: `Quantidade de ${lower(food.name)}` });
const otherBox = (scope, food) => scope.getByRole('checkbox', { name: new RegExp(`^${food.name}`) });
/** The box drawn by the design system covers the native input: the tap goes to its label, as a person's. */
const untick = async (box) => {
  await box.locator('xpath=ancestor::label').click();
  await expect(box).not.toBeChecked();
};
const openOthers = (scope, name = 'Outros ingredientes') => scope.getByRole('button', { name: new RegExp(`^${name}`) }).click();
const fromMenuKcal = async (sheet) => number((await sheet.innerText()).match(/Do cardápio · ([\d.]+) kcal/)[1]);
const left = async (sheet) => number((await summary(sheet).innerText()).match(/Restam\s*([\d.]+)\s*kcal/)[1]);

/** Opens the food or recipe in "Adicionar alimento" for the meal. */
const chooseFor = async (page, mealName, name) => {
  await openDiary(page);
  await meal(page, mealName).getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(name);
  await main(page).getByRole('button', { name: new RegExp(`^${name} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};
/** The notice of this meal: the one of the dish recorded just before may still be up, and leaving early records nothing. */
const register = async (page, name, mealName) => {
  await page.getByRole('button', { name: 'Registrar', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: new RegExp(`${name} registrad.* ${mealName.toLowerCase()}`) })).toBeVisible();
  await openDiary(page);
};

test('[RF-ALI-DIARIO-006][RF-ALI-DIARIO-018][RF-ALI-DIARIO-019] 27 ingredientes no diário', async ({ page, env, accounts }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  let inMenu;

  await test.step('pré-voo: conta de teste vazia; cria a família, os alimentos, o composto, a receita com arroz flexível e a meta; gera e aprova o cardápio', async () => {
    const account = await accounts.create('Guilherme Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    for (const food of [...DISH, YOGURT, COFFEE, MILK, SUGAR]) await newFood(page, env, food);

    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(LATTE);
    await page.getByRole('radio', { name: 'Pelos ingredientes' }).check();
    for (const food of [COFFEE, MILK, SUGAR]) await addIngredient(page, food);
    await page.getByLabel('Nome da porção').fill('1 xícara');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();

    await page.goto(`${env.appUrl}recipes`);
    await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
    await page.getByLabel('Nome', { exact: true }).fill(CURRY);
    await page.getByRole('checkbox', { name: 'Almoço e jantar' }).check();
    await page.getByLabel('Rende (porções)').fill('1');
    for (const food of DISH) await addIngredient(page, food, { flexible: food === RICE });
    await page.getByRole('button', { name: 'Salvar receita' }).click();
    await expect(page.getByRole('heading', { level: 1, name: CURRY })).toBeVisible();

    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('200');
    await page.getByLabel('Proteína').fill('120');
    await page.getByLabel('Gordura').fill('60');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('textbox', { name: 'Carboidrato' })).toBeHidden();

    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await page.getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho');
    await main(page).getByRole('status').filter({ hasText: /^Rascunho\./ }).getByRole('button', { name: 'Aprovar' }).click();
    await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
    await expect(main(page)).toContainText('· aprovado');
    await openDiary(page);
    await expect(async () => {
      if (!(await meal(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' }).isVisible())) await page.reload();
      await expect(meal(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' })).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
  });

  await test.step('comi o planejado sem mexer nas barras: o jantar entra em dois toques, com o arroz do cardápio, e mostra os ingredientes (DIARIO-019 C08, DIARIO-018 C01 e C02)', async () => {
    const sheet = await planned(page, 'Jantar');
    inMenu = number(await amountField(sheet, RICE).inputValue());
    expect(inMenu).toBeGreaterThan(RICE.grams);
    await expect(sheet).toContainText(`Na receita: ${RICE.grams} g`);
    await expect(sheet).toContainText(`No cardápio para você: ${inMenu} g`);
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    near(await entryKcal(page, 'Jantar', CURRY), dishKcal({ [RICE.name]: inMenu }));
    await expect(line(page, 'Jantar', RICE)).toContainText(`${inMenu} g`);
    await expect(line(page, 'Jantar', CHICKEN)).toContainText(`${CHICKEN.grams} g`);
    await expect(line(page, 'Jantar', ONION)).toHaveCount(0);
    await meal(page, 'Jantar').getByRole('button', { name: `${CURRY}: Mais 2 ingredientes` }).click();
    await expect(line(page, 'Jantar', ONION)).toContainText(`${ONION.grams} g`);
    await expect(line(page, 'Jantar', SALT)).toBeVisible();
    await meal(page, 'Jantar').getByRole('button', { name: `${CURRY}: Mostrar menos` }).click();
    await expect(line(page, 'Jantar', ONION)).toHaveCount(0);
  });

  await test.step('com o jantar registrado, só o almoço ainda oferece "Comi o planejado" (DIARIO-006 C06)', async () => {
    await expect(meal(page, 'Jantar')).not.toContainText('No cardápio');
    await expect(meal(page, 'Jantar').getByRole('button', { name: 'Comi o planejado' })).toHaveCount(0);
    await expect(meal(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' })).toBeVisible();
  });

  await test.step('no almoço, menos arroz, sem o creme, outra quantidade de frango e 1,5 porção: o prato e o "Restam" mudam antes de registrar (DIARIO-019 C01, C03, C09 e C10)', async () => {
    const sheet = await planned(page, 'Almoço');
    const before = { kcal: await fromMenuKcal(sheet), left: await left(sheet) };
    await amountField(sheet, RICE).fill('60');
    const grams = { [RICE.name]: 60 };
    near(await fromMenuKcal(sheet), dishKcal(grams));
    near((await left(sheet)) - before.left, before.kcal - dishKcal(grams));
    await openOthers(sheet);
    await expect(sheet).toContainText('Muda só este registro. O cardápio e a receita ficam como estão.');
    await untick(otherBox(sheet, CREAM));
    grams[CREAM.name] = 0;
    near(await fromMenuKcal(sheet), dishKcal(grams));
    await otherField(sheet, CHICKEN).fill('100');
    grams[CHICKEN.name] = 100;
    near(await fromMenuKcal(sheet), dishKcal(grams));
    await expect(otherField(sheet, ONION)).toHaveValue(String(ONION.grams));
    await sheet.getByLabel('Quantidade', { exact: true }).fill('1,5');
    await expect(amountField(sheet, RICE)).toHaveValue('90');
    await expect(otherField(sheet, ONION)).toHaveValue('30');
    await expect(otherBox(sheet, CREAM)).not.toBeChecked();
    near(await fromMenuKcal(sheet), 1.5 * dishKcal(grams));
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    near(await entryKcal(page, 'Almoço', CURRY), 1.5 * dishKcal(grams));
    await expect(line(page, 'Almoço', RICE)).toContainText('90 g');
    await expect(line(page, 'Almoço', CHICKEN)).toContainText('150 g');
    await expect(line(page, 'Almoço', CREAM)).toHaveCount(0);
  });

  await test.step('remover o almoço leva os ingredientes junto e traz de volta "Comi o planejado"; "Desfazer" traz o prato como estava (DIARIO-006 C06, DIARIO-018 C07)', async () => {
    await entry(page, 'Almoço', CURRY).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Remover' }).click();
    await expect(meal(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' })).toBeVisible();
    await expect(ingredients(page, 'Almoço')).toHaveCount(0);
    await page.getByRole('status').filter({ hasText: 'Item removido.' }).getByRole('button', { name: 'Desfazer' }).click();
    await expect(line(page, 'Almoço', RICE)).toContainText('90 g');
    await expect(line(page, 'Almoço', CREAM)).toHaveCount(0);
    await expect(meal(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' })).toHaveCount(0);
  });

  await test.step('alterar o almoço: as mesmas barras, e o creme volta com a quantidade da receita (DIARIO-019 C06 e C12)', async () => {
    await entry(page, 'Almoço', CURRY).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Alterar/ }).click();
    await expect(amountField(main(page), RICE)).toHaveValue('90');
    await amountField(main(page), RICE).fill('75');
    await openOthers(main(page));
    await expect(otherBox(main(page), CREAM)).not.toBeChecked();
    await tick(otherBox(main(page), CREAM));
    await expect(otherField(main(page), CREAM)).toHaveValue('75');
    await main(page).getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(line(page, 'Almoço', CREAM)).toContainText('75 g');
    await expect(line(page, 'Almoço', RICE)).toContainText('75 g');
    near(await entryKcal(page, 'Almoço', CURRY), 1.5 * dishKcal({ [CHICKEN.name]: 100 }));
  });

  await test.step('a receita fora do cardápio, com a barra na quantidade dela; em 0 o arroz não entra (DIARIO-019 C02 e C04)', async () => {
    await chooseFor(page, 'Lanche da tarde', CURRY);
    await expect(amountField(main(page), RICE)).toHaveValue(String(RICE.grams));
    await expect(main(page)).toContainText(`Na receita: ${RICE.grams} g`);
    await amountField(main(page), RICE).fill('0');
    await expect(main(page)).toContainText('Não entra');
    await register(page, CURRY, 'Lanche da tarde');
    near(await entryKcal(page, 'Lanche da tarde', CURRY), dishKcal({ [RICE.name]: 0 }));
    await expect(line(page, 'Lanche da tarde', CHICKEN)).toBeVisible();
    await expect(line(page, 'Lanche da tarde', RICE)).toHaveCount(0);
  });

  await test.step('o alimento composto mostra os três ingredientes; sem o açúcar, só o café e o leite, e da próxima vez ele volta (DIARIO-018 C03, DIARIO-019 C11)', async () => {
    await chooseFor(page, 'Lanche da noite', LATTE);
    await openOthers(main(page), 'Ingredientes');
    await untick(otherBox(main(page), SUGAR));
    await register(page, LATTE, 'Lanche da noite');
    near(await entryKcal(page, 'Lanche da noite', LATTE), 34);
    await expect(ingredients(page, 'Lanche da noite').getByRole('listitem')).toHaveCount(2);
    await expect(line(page, 'Lanche da noite', SUGAR)).toHaveCount(0);
    await chooseFor(page, 'Café da manhã', LATTE);
    await register(page, LATTE, 'Café da manhã');
    near(await entryKcal(page, 'Café da manhã', LATTE), 73);
    for (const [food, amount] of [[COFFEE, '150 mL'], [MILK, '50 mL'], [SUGAR, '10 g']]) await expect(line(page, 'Café da manhã', food)).toContainText(amount);
  });

  await test.step('a receita troca o creme por iogurte: o que já está no diário continua com o creme (DIARIO-018 C05)', async () => {
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await main(page).getByRole('link', { name: new RegExp(`^${CURRY} `) }).click();
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
    await main(page).getByRole('button', { name: new RegExp(`^${CREAM.name}`) }).click();
    await page.getByRole('button', { name: 'Tirar da receita' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Editar receita' })).toBeVisible();
    await addIngredient(page, YOGURT);
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: CURRY })).toBeVisible();
    await expect(main(page)).toContainText(YOGURT.name);
    await openDiary(page);
    await page.reload();
    await expect(line(page, 'Almoço', CREAM)).toContainText('75 g');
    await expect(line(page, 'Almoço', YOGURT)).toHaveCount(0);
  });

  await test.step('copiar o almoço de hoje para ontem leva os mesmos ingredientes e quantidades (DIARIO-018 C07)', async () => {
    const kcal = await entryKcal(page, 'Almoço', CURRY);
    const today = await main(page).getByRole('textbox', { name: 'Escolher outra data' }).inputValue();
    await main(page).getByRole('button', { name: 'Dia anterior' }).click();
    await expect(entry(page, 'Almoço', CURRY)).toHaveCount(0);
    await meal(page, 'Almoço').getByRole('button', { name: 'Copiar de outro dia' }).click();
    const copy = page.getByRole('dialog');
    await copy.getByRole('button', { name: 'Escolher outra data' }).click();
    await copy.getByLabel('Data', { exact: true }).fill(today);
    await copy.getByRole('button', { name: 'Copiar', exact: true }).click();
    await expect(copy).toBeHidden();
    expect(await entryKcal(page, 'Almoço', CURRY)).toBe(kcal);
    await expect(line(page, 'Almoço', RICE)).toContainText('75 g');
    await expect(line(page, 'Almoço', CREAM)).toContainText('75 g');
  });
});
