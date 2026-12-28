// Journey 29 — Clearing a day and discarding the week's menu (module 02, nutrition). Black box against the real dev
// environment (ADR-0066): an empty test account creates its family and three recipes, approves this week's menu, logs a
// breakfast, clears the day, chooses the dinner again and then discards the whole menu. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-019 · C01 Limpar o dia; C02 Cancelar; C03 Escolher de novo depois de limpar; C04 O diário não muda
//   RF-ALI-CARDAPIO-020 · C01 Descartar; C02 Cancelar; C03 O diário não muda; C04 A lista de compras acompanha;
//                         C05 Criar outro depois de descartar
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const BREAKFAST = 'Pão puro';
const LUNCH = 'Frango grelhado';
const SNACK = 'Iogurte';
const FOODS = {
  'Pão da casa': { Calorias: 299, Carboidrato: 60, Proteína: 8, Gordura: 3 },
  'Frango da casa': { Calorias: 165, Carboidrato: 0, Proteína: 30, Gordura: 5 },
  'Iogurte da casa': { Calorias: 60, Carboidrato: 5, Proteína: 4, Gordura: 3 },
};
const MEALS = ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar'];
const SETTLED = { timeout: 60_000 };

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const card = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const choose = (page, name) => main(page).getByRole('link', { name: `Escolher ${name.toLowerCase()}` });
const inDiary = (page, name) => main(page).getByRole('article', { name });
const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');
const toBuy = (page) => main(page).getByRole('list', { name: 'A comprar' });
const names = (list) => list.getByRole('checkbox').evaluateAll((boxes) => boxes.map((box) => box.getAttribute('aria-label')));

const newRecipe = async (page, { name, category, food, grams }) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('checkbox', { name: category }).check();
  await page.getByLabel('Rende (porções)').fill('1');
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(food);
  await page.getByRole('button', { name: new RegExp(`^${food} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(grams));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const openMenu = async (page) => {
  await nav(page).getByRole('link', { name: 'Cardápio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};
const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};
const openList = async (page) => {
  await openMenu(page);
  await page.getByRole('link', { name: 'Lista de compras' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lista de compras' })).toBeVisible();
};
const more = async (page, action) => {
  await main(page).getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog', { name: 'Mais ações' }).getByRole('button', { name: action }).click();
  return page.getByRole('alertdialog');
};
const generate = async (page) => {
  await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
  const dialog = page.getByRole('dialog', { name: /^Gerar cardápio/ });
  await expect(dialog.getByRole('checkbox', { name: /^Substituir/ })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Gerar' }).click();
  await expect(main(page)).toContainText('· rascunho');
};
/** The screen of another area reads what the menu wrote a moment later: a person who comes back finds it. */
const settles = (page, check) =>
  expect(async () => {
    await page.reload();
    await check();
  }).toPass(SETTLED);

test('[RF-ALI-CARDAPIO-019][RF-ALI-CARDAPIO-020] 29 limpar o dia e descartar o cardápio', async ({ page, env, accounts }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);

  await test.step('pré-voo: conta de teste vazia; cria a família, os alimentos, as receitas e o cardápio desta semana, aprovado', async () => {
    const account = await accounts.create('Guilherme Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    for (const [name, values] of Object.entries(FOODS)) {
      await page.goto(`${env.appUrl}foods/new`);
      await page.getByLabel('Nome', { exact: true }).fill(name);
      for (const [label, amount] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
      await page.getByRole('button', { name: 'Salvar' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    }
    await page.goto(`${env.appUrl}recipes`);
    await newRecipe(page, { name: BREAKFAST, category: 'Café da manhã', food: 'Pão da casa', grams: 100 });
    await newRecipe(page, { name: LUNCH, category: 'Almoço e jantar', food: 'Frango da casa', grams: 200 });
    await newRecipe(page, { name: SNACK, category: 'Lanches', food: 'Iogurte da casa', grams: 170 });
    await openMenu(page);
    await generate(page);
    await main(page).getByRole('status').filter({ hasText: /^Rascunho\./ }).getByRole('button', { name: 'Aprovar' }).click();
    await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
    await expect(main(page)).toContainText('· aprovado');
  });

  await test.step('registra o café da manhã de hoje pelo "Comi o planejado" e escreve "Papel-toalha" na lista', async () => {
    await openDiary(page);
    await settles(page, () => expect(inDiary(page, 'Café da manhã').getByRole('button', { name: 'Comi o planejado' })).toBeVisible({ timeout: 5_000 }));
    await inDiary(page, 'Café da manhã').getByRole('button', { name: 'Comi o planejado' }).click();
    await page.getByRole('dialog', { name: 'Registrar café da manhã' }).getByRole('button', { name: 'Registrar tudo' }).click();
    await expect(inDiary(page, 'Café da manhã').getByRole('button', { name: new RegExp(`^${BREAKFAST}, `) })).toBeVisible();
    await openList(page);
    await settles(page, () => expect(toBuy(page)).toContainText('Frango da casa', { timeout: 5_000 }));
    await main(page).getByRole('button', { name: 'Adicionar item' }).click();
    const item = main(page).getByRole('textbox', { name: 'Novo item' });
    await item.fill('Papel-toalha');
    await item.press('Enter');
    await expect(toBuy(page)).toContainText('Papel-toalha');
  });

  let other;
  await test.step('limpar o dia: cancelar mantém as quatro refeições; confirmar tira só as de hoje, e o cardápio continua aprovado (CARDAPIO-019 C01 e C02)', async () => {
    await openMenu(page);
    await expect(days(page)).toHaveCount(7);
    await expect(main(page).getByRole('article')).toHaveCount(4);
    const today = await days(page).evaluateAll((radios) => radios.findIndex((radio) => radio.checked || radio.getAttribute('aria-checked') === 'true'));
    expect(today).toBeGreaterThanOrEqual(0);
    other = today === 0 ? 1 : 0;
    await days(page).nth(other).click();
    await expect(main(page).getByRole('article')).toHaveCount(4);
    const dishes = await main(page).getByRole('article').getByRole('heading', { level: 3 }).allInnerTexts();
    await days(page).nth(today).click();
    const confirm = await more(page, /^Limpar .*, \d+/);
    await expect(confirm).toContainText('As 4 refeições desse dia saem do cardápio da família. O que já está no diário continua lá.');
    await confirm.getByRole('button', { name: 'Cancelar' }).click();
    await expect(confirm).toBeHidden();
    await expect(main(page).getByRole('article')).toHaveCount(4);
    await (await more(page, /^Limpar .*, \d+/)).getByRole('button', { name: 'Limpar o dia' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'ficou sem refeições.' })).toBeVisible();
    for (const name of MEALS) await expect(choose(page, name)).toBeVisible();
    await expect(main(page)).toContainText('· aprovado');
    await days(page).nth(other).click();
    await expect(main(page).getByRole('article').getByRole('heading', { level: 3 })).toHaveText(dishes);
    await days(page).nth(today).click();
  });

  await test.step('"Escolher" o jantar de novo, com a quantidade calculada; as outras refeições continuam vazias (CARDAPIO-019 C03)', async () => {
    await choose(page, 'Jantar').click();
    await page.getByRole('dialog', { name: 'Escolher a receita' }).getByRole('button', { name: new RegExp(`^${LUNCH} `) }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect(card(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(LUNCH);
    for (const name of MEALS.slice(0, 3)) await expect(choose(page, name)).toBeVisible();
  });

  await test.step('o café da manhã continua no diário; o almoço, sem cardápio, deixa de oferecer "Comi o planejado" (CARDAPIO-019 C04)', async () => {
    await openDiary(page);
    await settles(page, async () => {
      await expect(inDiary(page, 'Café da manhã').getByRole('button', { name: new RegExp(`^${BREAKFAST}, `) })).toBeVisible({ timeout: 5_000 });
      await expect(inDiary(page, 'Jantar').getByRole('button', { name: 'Comi o planejado' })).toBeVisible({ timeout: 5_000 });
      await expect(inDiary(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' })).toHaveCount(0, { timeout: 5_000 });
    });
  });

  await test.step('descartar o cardápio: cancelar o mantém; confirmar deixa a semana sem cardápio, com os três caminhos para fazer outro (CARDAPIO-020 C01 e C02)', async () => {
    await openMenu(page);
    const confirm = await more(page, /^Descartar o cardápio/);
    await expect(confirm).toContainText('Ele sai para toda a família e não dá para desfazer. O diário e o que já foi comprado continuam.');
    await confirm.getByRole('button', { name: 'Cancelar' }).click();
    await expect(confirm).toBeHidden();
    await expect(main(page)).toContainText('· aprovado');
    await (await more(page, /^Descartar o cardápio/)).getByRole('button', { name: 'Descartar' }).click();
    await expect(page.getByRole('status').filter({ hasText: /^Cardápio de .* descartado\.$/ })).toBeVisible();
    await settles(page, () => expect(main(page).getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible({ timeout: 5_000 }));
    await expect(main(page).getByRole('link', { name: 'Montar passo a passo' })).toBeVisible();
    await expect(main(page).getByRole('button', { name: 'Gerar cardápio' })).toBeVisible();
    await expect(main(page).getByRole('button', { name: 'Repetir uma semana' })).toBeVisible();
    await expect(main(page).getByRole('region', { name: 'Prepare o primeiro cardápio' })).toHaveCount(0);
  });

  await test.step('o diário guarda o café da manhã e já não oferece o jantar; da lista sai o que só o cardápio pedia e fica "Papel-toalha" (CARDAPIO-020 C03 e C04)', async () => {
    await openDiary(page);
    await settles(page, async () => {
      await expect(inDiary(page, 'Café da manhã').getByRole('button', { name: new RegExp(`^${BREAKFAST}, `) })).toBeVisible({ timeout: 5_000 });
      await expect(main(page).getByRole('button', { name: 'Comi o planejado' })).toHaveCount(0, { timeout: 5_000 });
    });
    await openList(page);
    await settles(page, async () => {
      await expect(toBuy(page)).toBeVisible({ timeout: 5_000 });
      expect(await names(toBuy(page))).toEqual(['Papel-toalha']);
    });
  });

  await test.step('gerar outro para a mesma semana: nasce em rascunho, sem pedir para substituir (CARDAPIO-020 C05)', async () => {
    await openMenu(page);
    await generate(page);
    await expect(main(page).getByRole('article')).toHaveCount(4);
  });
});
