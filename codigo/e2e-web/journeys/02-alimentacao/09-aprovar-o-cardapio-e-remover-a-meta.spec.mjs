// Journey 09 — Approving the weekly menu and removing a target (module 02, nutrition). Black box against the real dev
// environment (ADR-0066): an empty test account creates its family, registers three recipes, sets a protein target,
// generates the week, approves it, adjusts a meal of the approved week, removes the target, and finds the approved week
// as it was while a new week no longer counts on that target. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-005 · C01 Aprovação
//   RF-ALI-MACRO-005    · C01 Remoção
// Out of this list: CARDAPIO-005 C02, because nothing on the screen shows that the change to the approved week was
// registered; the time and the portions of each member on the menu card stay out as in journey 06 (DIV-204).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const NAME = 'Marina Teste';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const coverage = (page) => page.getByRole('region', { name: 'Cobertura das metas hoje' });
const notice = (page, title) => main(page).getByRole('status').filter({ hasText: title });
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const openMenu = async (page) => {
  await nav(page).getByRole('link', { name: 'Cardápio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};

const newRecipe = async (page, { name, category, query, food, grams }) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('checkbox', { name: category }).check();
  await page.getByLabel('Rende (porções)').fill('2');
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(query);
  await page.getByRole('button', { name: new RegExp(`^${escape(food)} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(grams));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Receita salva.' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const generate = async (page) => {
  await main(page).getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog', { name: 'Mais ações' }).getByRole('button', { name: 'Gerar cardápio' }).click();
  const dialog = page.getByRole('dialog', { name: /^Gerar cardápio/ });
  await expect(dialog.getByRole('checkbox', { name: /^Substituir o rascunho atual/ })).toBeChecked();
  await dialog.getByRole('button', { name: 'Gerar' }).click();
  await expect(dialog).toBeHidden();
  await expect(main(page)).toContainText('· rascunho');
};

const adjust = async (page, mealName) => {
  await meal(page, mealName).getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue(/\d/);
  // The portion arrives in two reads (cached, then fresh); typing before the second one is overwritten.
  await page.waitForLoadState('networkidle');
};

const SETTLED = { timeout: 20_000 };
const week = (page) => main(page).getByText(/^Esta semana|^Próxima semana/).filter({ hasText: ' · ' });
const proteinCoverage = async (page) => (await coverage(page).innerText()).match(/Prot\. (\d+)%/)?.[1];

test('[RF-ALI-CARDAPIO-005][RF-ALI-MACRO-005] 09 aprovar o cardápio e remover a meta', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; cria a família, três receitas e a meta de 120 g de proteína', async () => {
    const account = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await newRecipe(page, { name: 'Banana amassada', category: 'Café da manhã', query: 'banana', food: 'Bananas, cruas', grams: 240 });
    await newRecipe(page, { name: 'Frango grelhado', category: 'Almoço e jantar', query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', grams: 300 });
    await newRecipe(page, { name: 'Iogurte com aveia', category: 'Lanches', query: 'iogurte natural desnatado', food: 'Iogurte, natural, desnatado', grams: 300 });
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Definir meta' }).click();
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('120');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
  });

  await test.step('o rascunho da semana, com a cobertura de proteína dela', async () => {
    await openMenu(page);
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(week(page)).toContainText('· rascunho');
    await expect(main(page).getByRole('status').filter({ hasText: /^Rascunho\./ })).toContainText('aprove para a família ver como cardápio da semana');
    await expect(coverage(page)).toContainText(/Prot\. \d+%/);
  });

  await test.step('aprovar e confirmar: o cardápio passa a aprovado (CARDAPIO-005 C01)', async () => {
    await main(page).getByRole('status').filter({ hasText: /^Rascunho\./ }).getByRole('button', { name: 'Aprovar' }).click();
    const ask = page.getByRole('alertdialog', { name: /^Aprovar o cardápio de \d+(?: \S+)? a \d+ \S+\?$/ });
    await expect(ask).toContainText('A família passa a ver este cardápio. Depois de aprovado, você ainda pode ajustar: ele continua aprovado e a mudança fica registrada.');
    await ask.getByRole('button', { name: 'Aprovar' }).click();
    await expect(week(page)).toContainText('· aprovado', SETTLED);
    await expect(main(page).getByRole('status').filter({ hasText: /^Rascunho\./ })).toHaveCount(0);
  });

  let kept = '';
  await test.step('ajustar o jantar da semana aprovada: duas porções, e o cardápio continua aprovado', async () => {
    await adjust(page, 'Jantar');
    await page.getByRole('textbox', { name: 'Porção, em porções' }).fill('2');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect(week(page)).toContainText('· aprovado');
    // The coverage of the day is recalculated with the two portions; wait for it to settle before keeping it.
    await expect.poll(async () => proteinCoverage(page), SETTLED).not.toBe(undefined);
    await page.reload();
    await expect(coverage(page)).toContainText(/Prot\. \d+%/, SETTLED);
    kept = await proteinCoverage(page);
  });

  await test.step('remover a meta: a semana aprovada não muda, e um cardápio novo já não conta com ela (MACRO-005 C01, CARDAPIO-005 C01)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Ajustar meta' }).click();
    await main(page).getByRole('button', { name: 'Remover a meta' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: /Remover/ }).click();
    await expect(page.getByRole('heading', { name: 'Você ainda não tem meta' })).toBeVisible();
    await openMenu(page);
    await expect(week(page)).toContainText('· aprovado');
    await expect(coverage(page)).toContainText(`Prot. ${kept}%`, SETTLED);
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(week(page)).toContainText('· rascunho');
    await expect(notice(page, 'Ninguém da família tem meta')).toContainText('O cardápio usa 1 porção para cada um e não há cobertura a calcular.');
  });
});
