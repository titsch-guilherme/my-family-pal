// Journey 30 — A meal of the menu with several foods, picked in the search of the diary (module 02, nutrition). Black box
// against the real dev environment (ADR-0066): an empty test account creates its family with the dependent Lia, the foods
// and three recipes; generates this week, adds foods to today's lunch, adjusts one of them, logs the lunch and checks the
// shopping list; then composes next Monday from the search. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-021 · C01 Compor o almoço com alimentos da busca; C02 Porção de partida; C03 Quantidades de cada
//                         pessoa; C04 Mudar um item só para uma pessoa; C05 Ver a refeição na semana; C06 Adicionar e
//                         tirar um item; C07 Aviso de restrição para quem come; C09 Registrar o planejado com vários
//                         itens; C10 Lista de compras com alimentos avulsos; C12 Alimento sem refeição marcada
import { expect, test } from '../../support/journey.mjs';
import { approveMenu, fillTargets, generateMenu, main, nav, newFood, newRecipe, openSection, openTargets, pickForMenu, startFamily } from '../../support/nutrition.mjs';

const NAME = 'Guilherme Teste';
const CHICKEN = 'Frango assado';
const RICE = 'Arroz da mesa';
const BEANS = 'Feijão da mesa';
const SALAD = 'Salada da mesa';
const EGG = 'Ovo da mesa';
const PEANUT = 'Pasta de amendoim, lisa, com sal (programa USDA)';
const PEANUT_BREAD = 'Pão com amendoim';
const RICE_PICKED = 150;
const SETTLED = { timeout: 60_000 };
const FOODS = {
  [RICE]: { Calorias: 130, Carboidrato: 28, Proteína: 2.5, Gordura: 0.9 },
  [BEANS]: { Calorias: 132, Carboidrato: 23.7, Proteína: 8.9, Gordura: 0.2 },
  [SALAD]: { Calorias: 20, Carboidrato: 3.4, Proteína: 1.2, Gordura: 0.2 },
  [EGG]: { Calorias: 150, Carboidrato: 1.2, Proteína: 12.6, Gordura: 10.5 },
  'Pão da casa': { Calorias: 299, Carboidrato: 60, Proteína: 8, Gordura: 3 },
  'Frango da casa': { Calorias: 165, Carboidrato: 0, Proteína: 30, Gordura: 5 },
};

const number = (text) => Number(text.replaceAll('.', '').replace(',', '.'));
const card = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const title = (page, name) => card(page, name).getByRole('heading', { level: 3 });
/** The items of a meal being composed, in the order they were picked. Each one is listed with what each person eats, once calculated. */
const expectItems = async (page, name, foods) => {
  const items = card(page, name).getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Tirar / }) });
  await expect(items).toHaveCount(foods.length);
  for (const [i, food] of foods.entries()) await expect(items.nth(i).getByText(food, { exact: true })).toBeVisible();
};
const bars = (page) => main(page).getByRole('region', { name: 'Quantidade' });
const field = (page, food) => bars(page).getByRole('textbox', { name: `${food}, em gramas` });
const amount = async (page, food) => number(await field(page, food).inputValue());
const dayChange = async (page) => {
  const [, before, now] = (await main(page).getByRole('region', { name: 'Impacto no dia' }).first().innerText()).match(/Antes ([\d.]+) kcal, agora ([\d.]+) kcal/);
  return number(now) - number(before);
};
const person = async (page, name) => {
  const chip = main(page).getByRole('group', { name: 'Ajustar para' }).getByRole('button', { name: new RegExp(`${name}$`) });
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
};
const adjustLunch = async (page) => {
  await card(page, 'Almoço').getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
  // The meal arrives in two reads (cached, then fresh).
  await page.waitForLoadState('networkidle');
};
const save = async (page) => {
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};
/** The screen of another area reads what the menu wrote a moment later: a person who comes back finds it. */
const settles = (page, check) =>
  expect(async () => {
    await page.reload();
    await check();
  }).toPass(SETTLED);

test('[RF-ALI-CARDAPIO-021] 30 refeição do cardápio com vários alimentos', async ({ page, env, accounts }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  const mine = {};

  await test.step('pré-voo: conta de teste vazia; cria a família com a dependente Lia, os alimentos, as receitas, a meta e a alergia a amendoim', async () => {
    await startFamily(page, env, await accounts.create(NAME));
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText('Perfil de Lia criado.')).toBeVisible();
    await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
    for (const [name, values] of Object.entries(FOODS)) await newFood(page, { name, values });
    await newRecipe(page, { name: 'Pão puro', meals: ['Café da manhã'], servings: 1, ingredients: [{ food: 'Pão da casa', amount: 100 }] });
    await newRecipe(page, { name: CHICKEN, meals: ['Almoço e jantar'], servings: 1, ingredients: [{ food: 'Frango da casa', amount: 120 }] });
    await newRecipe(page, { name: PEANUT_BREAD, meals: ['Lanches'], servings: 1, ingredients: [{ food: 'Pão da casa', amount: 50 }, { query: 'pasta de amendoim', food: PEANUT, amount: 20 }] });
    await newRecipe(page, { name: 'Torrada', meals: ['Lanches'], servings: 1, ingredients: [{ food: 'Pão da casa', amount: 40 }] });
    await openTargets(page);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await fillTargets(page, { carbs: 260, protein: 150, fat: 70 });
    await openSection(page, 'Diário');
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Dieta e alergias' }).click();
    await page.getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
    await page.getByRole('checkbox', { name: 'Amendoim' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('region', { name: 'Alergias e intolerâncias' })).toContainText('Alergia a amendoim');
  });

  await test.step('"Gerar cardápio" não usa os alimentos que ninguém marcou para uma refeição (CARDAPIO-021 C12)', async () => {
    await openSection(page, 'Cardápio');
    await generateMenu(page);
    await approveMenu(page);
    await expect(title(page, 'Almoço')).toHaveText(CHICKEN);
    for (const food of [RICE, BEANS, SALAD, EGG]) await expect(main(page)).not.toContainText(food);
  });

  await test.step('"Adicionar item" no almoço de hoje abre a busca do Diário; o ovo, sem refeição marcada, aparece e entra; "Tirar" volta a uma receita só (CARDAPIO-021 C06 e C12)', async () => {
    await adjustLunch(page);
    await main(page).getByRole('button', { name: 'Adicionar item' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Adicionar ao almoço' })).toBeVisible();
    await pickForMenu(page, EGG);
    await expect(field(page, EGG)).toHaveValue(/\d/);
    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText(`${CHICKEN} e ovo da mesa`);
    await main(page).getByRole('button', { name: 'Tirar ovo da mesa' }).click();
    await expect(field(page, EGG)).toHaveCount(0);
    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText(CHICKEN);
    await expect(main(page).getByRole('button', { name: /^Tirar / })).toHaveCount(0);
  });

  await test.step('arroz pelo detalhe, com 150 g em "Quanto?", junto com o feijão e a salada: a porção do prato (CARDAPIO-021 C02)', async () => {
    await main(page).getByRole('button', { name: 'Adicionar item' }).click();
    const search = page.getByRole('searchbox', { name: 'Buscar alimento ou receita' });
    for (const food of [BEANS, SALAD]) {
      await search.fill(food);
      await page.getByRole('button', { name: `Escolher ${food}`, exact: true }).click();
    }
    await search.fill(RICE);
    await main(page).getByText(RICE, { exact: true }).click();
    await expect(page.getByText('Esta é a porção de partida. O app calcula quanto cabe na meta de cada pessoa.')).toBeVisible();
    await page.getByLabel('Quanto?').fill(String(RICE_PICKED));
    await page.getByRole('button', { name: 'Adicionar ao almoço' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
    await expect(field(page, RICE)).toHaveValue(/\d/);
    await expect(bars(page)).toContainText(`Na porção: ${RICE_PICKED} g`);
  });

  await test.step('cada pessoa tem a sua quantidade, na mesma proporção em todos os itens; a Lia, sem meta, recebe a porção do prato (CARDAPIO-021 C03)', async () => {
    for (const food of [RICE, BEANS, SALAD]) mine[food] = await amount(page, food);
    const plate = mine[RICE] / RICE_PICKED;
    expect(plate).not.toBe(1);
    // The default of a food without measures is 100 g; amounts are rounded to 5 g.
    for (const food of [BEANS, SALAD]) expect(Math.abs(mine[food] - plate * 100)).toBeLessThanOrEqual(5);
    await person(page, 'Lia');
    await expect(field(page, RICE)).toHaveValue(String(RICE_PICKED));
    for (const food of [BEANS, SALAD]) await expect(field(page, food)).toHaveValue('100');
    await save(page);
  });

  await test.step('na semana, o almoço junta os nomes dos itens e diz as calorias da porção do prato, a porção de cada membro e a quantidade de cada item para mim (CARDAPIO-021 C05)', async () => {
    await expect(title(page, 'Almoço')).toHaveText(`${CHICKEN}, feijão da mesa e mais 2`, SETTLED);
    // The plate: 120 g of chicken, 150 g of rice, and 100 g of beans and of salad.
    await expect(card(page, 'Almoço')).toContainText('545 kcal por porção');
    await expect(card(page, 'Almoço').getByLabel('Lia, 1 porção', { exact: true })).toBeVisible();
    await expect(card(page, 'Almoço').getByLabel(new RegExp(`^${NAME}, [\\d,]+ porç`))).toBeVisible();
    await expect(card(page, 'Almoço')).toContainText(/Para você: /);
    await expect(card(page, 'Almoço')).toContainText(new RegExp(`${mine[RICE]} g de arroz da mesa`));
  });

  await test.step('mudar só o arroz de uma pessoa: o dia dela muda, e os outros itens e a Lia ficam iguais (CARDAPIO-021 C04)', async () => {
    await adjustLunch(page);
    mine[RICE] -= 50;
    await field(page, RICE).fill(String(mine[RICE]));
    await field(page, RICE).blur();
    // 50 g of rice less: 65 kcal.
    expect(Math.abs((await dayChange(page)) + 65)).toBeLessThanOrEqual(1);
    await save(page);
    await adjustLunch(page);
    for (const food of [RICE, BEANS, SALAD]) await expect(field(page, food)).toHaveValue(String(mine[food]));
    await expect(bars(page).getByRole('button', { name: 'Voltar ao calculado' })).toBeVisible();
    await person(page, 'Lia');
    await expect(field(page, RICE)).toHaveValue(String(RICE_PICKED));
    await expect(bars(page).getByRole('button', { name: 'Voltar ao calculado' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('"Comi o planejado" sem a salada registra os outros itens, cada um com a quantidade dele (CARDAPIO-021 C09)', async () => {
    await openSection(page, 'Diário');
    const lunch = main(page).getByRole('article', { name: 'Almoço' });
    await settles(page, () => expect(lunch.getByText(/e mais 2/)).toBeVisible({ timeout: 5_000 }));
    await lunch.getByRole('button', { name: 'Comi o planejado' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar almoço' });
    await expect(sheet.getByRole('checkbox')).toHaveCount(4);
    await sheet.getByRole('checkbox', { name: new RegExp(`^${SALAD}`) }).uncheck();
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    await expect(sheet).toBeHidden();
    for (const food of [CHICKEN, RICE, BEANS]) await expect(lunch).toContainText(food);
    await expect(lunch).toContainText(`${mine[RICE]} g`);
    await expect(lunch).not.toContainText(SALAD);
  });

  await test.step('a lista de compras soma os membros em cada alimento avulso (CARDAPIO-021 C10)', async () => {
    await openSection(page, 'Cardápio');
    await page.getByRole('link', { name: 'Lista de compras' }).click();
    await settles(page, async () => {
      const line = (food) => main(page).getByRole('list', { name: 'A comprar' }).getByRole('listitem').filter({ hasText: food });
      await expect(line(RICE)).toContainText(`${mine[RICE] + RICE_PICKED} g`, { timeout: 5_000 });
      await expect(line(SALAD)).toContainText(`${mine[SALAD] + 100} g`, { timeout: 5_000 });
    });
    await page.getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('montar a próxima semana: quatro alimentos da busca no almoço de segunda, e o lanche abre (CARDAPIO-021 C01)', async () => {
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await main(page).getByRole('link', { name: 'Montar passo a passo' }).click();
    await page.getByRole('button', { name: 'Começar' }).click();
    const panel = (name) => main(page).getByRole('region', { name, exact: true });
    await panel('Café da manhã').getByRole('list').getByRole('button').first().click();
    await panel('Almoço').getByRole('button', { name: 'Buscar alimento ou receita' }).click();
    await expect(page.getByText(/^Cardápio · Segunda, \d+$/)).toBeVisible();
    await pickForMenu(page, RICE, BEANS, EGG, SALAD);
    await expect(title(page, 'Almoço')).toHaveText('4 itens');
    await expectItems(page, 'Almoço', [RICE, BEANS, EGG, SALAD]);
    await expect(panel('Lanche da tarde')).toBeVisible();
  });

  await test.step('dois itens com amendoim: um aviso só, com o motivo e de quem é; "Usar mesmo assim" leva os três (CARDAPIO-021 C07)', async () => {
    await main(page).getByRole('region', { name: 'Lanche da tarde', exact: true }).getByRole('button', { name: 'Buscar alimento ou receita' }).click();
    await pickForMenu(page, { query: 'pasta de amendoim', name: PEANUT }, PEANUT_BREAD, SALAD);
    const warning = page.getByRole('alertdialog', { name: 'Atenção a 2 itens' });
    await expect(warning.getByRole('listitem')).toHaveCount(2);
    for (const item of [PEANUT, PEANUT_BREAD]) await expect(warning.getByRole('listitem').filter({ hasText: item })).toContainText(`atenção à alergia a amendoim de ${NAME}`);
    await warning.getByRole('button', { name: 'Usar mesmo assim' }).click();
    await expect(title(page, 'Lanche da tarde')).toHaveText('3 itens');
    await expectItems(page, 'Lanche da tarde', [PEANUT, PEANUT_BREAD, SALAD]);
  });
});
