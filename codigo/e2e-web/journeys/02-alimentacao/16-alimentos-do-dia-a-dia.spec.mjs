// Journey 16 — The everyday foods (module 02, nutrition). Black box against the real dev environment (ADR-0066): an
// empty test account creates its family with the dependent Lia, sets a target, marks a food and a composite food as
// everyday foods, sees the menu take them off the target, approves the week and takes one of them out. Nothing is mocked
// or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-MACRO-013    · C01 Marcar um alimento do dia a dia; C02 O cardápio desconta da meta; C03 Membro sem meta;
//                         C04 Tirar um alimento
//   RF-ALI-ALIMENTO-018 · C04 Entra no cardápio como alimento do dia a dia
// Every food is of the family, so the values are the ones of the scenario whatever the base catalog says.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const WHEY = 'Whey protein';
const LATTE = 'Café com leite';
const MILK = 'Leite adoçado';
const DISH = 'Prato da casa';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const save = (page) => page.getByRole('button', { name: 'Salvar' });
const everyday = (page) => main(page).getByRole('region', { name: 'Alimentos do dia a dia' });
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });

const fillValues = async (page, values) => {
  for (const [label, amount] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
};

const saved = async (page) => {
  await save(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
};

const chooseAmount = async (page, name, quantity) => {
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('button', { name: new RegExp(`^${name} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(quantity));
};

const mark = async (page, name, quantity, unit) => {
  await main(page).getByRole('button', { name: 'Adicionar alimento' }).click();
  await chooseAmount(page, name, quantity);
  if (unit) await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: unit });
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(main(page).getByRole('button', { name: `Tirar ${name}` })).toHaveCount(1);
};

const openEveryday = async (page, env) => {
  await page.goto(`${env.appUrl}diary/targets`);
  await main(page).getByRole('link', { name: /^Alimentos do dia a dia/ }).click();
  await expect(everyday(page)).toBeVisible();
};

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
  await expect(main(page)).toContainText('· rascunho');
};

/** The portion of lunch that the menu calculated for the member, as the adjust screen shows it. */
const lunchPortion = async (page) => {
  await meal(page, 'Almoço').getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue(/\d/);
  const portion = Number((await page.getByRole('textbox', { name: 'Porção, em porções' }).inputValue()).replace(',', '.'));
  await page.getByRole('link', { name: 'Voltar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
  return portion;
};

test('[RF-ALI-MACRO-013][RF-ALI-ALIMENTO-018] 16 alimentos do dia a dia', async ({ page, env, accounts }) => {
  test.setTimeout(360_000);
  page.setDefaultTimeout(30_000);
  let whole;
  let discounted;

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

    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(WHEY);
    await fillValues(page, { Calorias: 393, Carboidrato: 10, Proteína: 80, Gordura: 3.7 });
    await saved(page);
    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(MILK);
    await page.getByRole('radio', { name: 'Líquido (mL)' }).check();
    await fillValues(page, { Calorias: 36.5, Carboidrato: 4, Proteína: 2, Gordura: 1.4 });
    await saved(page);
    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(LATTE);
    await page.getByRole('radio', { name: 'Pelos ingredientes' }).check();
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await chooseAmount(page, MILK, 200);
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
    await page.getByLabel('Nome da porção').fill('1 xícara');
    await saved(page);
    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(DISH);
    await page.getByRole('radio', { name: 'Por porção do rótulo' }).check();
    await page.getByLabel('Porção do rótulo').fill('200');
    await page.getByLabel('Nome da porção (opcional)').fill('prato');
    await fillValues(page, { Carboidrato: 38, Proteína: 15, Gordura: 10 });
    await saved(page);
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(DISH);
    await main(page).getByRole('link', { name: new RegExp(`^${DISH} `) }).first().click();
    await main(page).getByRole('button', { name: /Usar ao gerar o cardápio/ }).click();
    for (const group of ['Café da manhã', 'Almoço e jantar', 'Lanches']) await tick(page.getByRole('checkbox', { name: group }));
    await save(page).click();
    await expect(page.getByRole('status').filter({ hasText: 'Refeições do cardápio salvas.' })).toBeVisible();

    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('275');
    await page.getByLabel('Proteína').fill('110');
    await page.getByLabel('Gordura').fill('73');
    await save(page).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
  });

  await test.step('sem alimentos do dia a dia, o cardápio calcula o almoço pela meta inteira', async () => {
    await generate(page, true);
    whole = await lunchPortion(page);
  });

  await test.step('30 g de whey e uma xícara do composto: a meta mostra 2 alimentos e 191 kcal por dia (MACRO-013 C01, ALIMENTO-018 C04)', async () => {
    await openEveryday(page, env);
    await mark(page, WHEY, 30, 'gramas');
    await mark(page, LATTE, 1);
    await expect(main(page)).toContainText('30 g · 118 kcal');
    await expect(main(page)).toContainText('1 xícara (200 g) · 73 kcal · alimento composto');
    await expect(everyday(page)).toContainText(/191\s*kcal por dia/);
    await page.goto(`${env.appUrl}diary/targets`);
    await expect(main(page).getByRole('link', { name: /^Alimentos do dia a dia/ })).toContainText('2 alimentos · 191 kcal por dia');
  });

  await test.step('com mais whey, o cardápio gerado de novo desconta da meta: o almoço fica menor, sem o whey nem o café como refeição (MACRO-013 C02, ALIMENTO-018 C04)', async () => {
    await openEveryday(page, env);
    // Enough calories for the portion, which goes in steps, to change.
    await mark(page, WHEY, 200, 'gramas');
    await expect(everyday(page)).toContainText(/859\s*kcal por dia/);
    await generate(page, false);
    discounted = await lunchPortion(page);
    expect(discounted).toBeLessThan(whole);
    for (const name of [WHEY, LATTE]) await expect(main(page).getByRole('article').filter({ hasText: name })).toHaveCount(0);
  });

  await test.step('tirar o whey: o cardápio aprovado fica como estava, e o próximo gerado já não o desconta (MACRO-013 C04)', async () => {
    await main(page).getByRole('status').filter({ hasText: /^Rascunho\./ }).getByRole('button', { name: 'Aprovar' }).click();
    await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
    await expect(main(page)).toContainText('· aprovado');
    await openEveryday(page, env);
    await main(page).getByRole('button', { name: `Tirar ${WHEY}` }).click();
    await expect(everyday(page)).toContainText(/73\s*kcal por dia/);
    await expect(main(page).getByRole('button', { name: `Tirar ${WHEY}` })).toHaveCount(0);
    await openMenu(page);
    await expect(main(page)).toContainText('· aprovado');
    expect(await lunchPortion(page)).toBe(discounted);
    await generate(page, false);
    expect(await lunchPortion(page)).toBeGreaterThan(discounted);
  });

  await test.step('a Lia não tem meta: a tela dela não oferece alimentos do dia a dia (MACRO-013 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name: 'Lia' }).click();
    await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Definir meta' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Alterar a meta da Lia' })).toBeVisible();
    await expect(main(page)).not.toContainText('Alimentos do dia a dia');
  });
});
