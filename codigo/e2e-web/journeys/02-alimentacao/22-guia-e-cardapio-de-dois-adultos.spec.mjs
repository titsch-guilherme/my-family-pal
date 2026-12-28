// Journey 22 — The first-use guide and the menu of two adults (module 02, nutrition). Black box against the real dev
// environment (ADR-0066): Guilherme creates the family and Marina joins with her own account. The guide leads each of
// them to the right screen, the first menu comes out with steps still to do, both see each other's coverage and the
// week goes from draft to approved, with a meal repeated on another day. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-001 · C01 Ver um dia
//   RF-ALI-CARDAPIO-003 · C01 Cobertura do dia; C02 Valores da meta não aparecem
//   RF-ALI-CARDAPIO-005 · C02 Edição de cardápio aprovado
//   RF-ALI-CARDAPIO-010 · C01 Replicar uma refeição; C02 Cópia independente
//   RF-ALI-CARDAPIO-011 · C01 Hoje; C02 Cardápio em rascunho
//   RF-ALI-CARDAPIO-013 · C02 Cada passo leva à tela certa; C03 Passo feito fica marcado; C04 Gerar sem terminar o guia;
//                         C06 Dispensar o guia
import { expect, test } from '../../support/journey.mjs';
import { approveMenu, fillTargets, generateMenu, inviteAdult, main, nav, newRecipe, notice, openSection, startFamily } from '../../support/nutrition.mjs';

const SETTLED = { timeout: 20_000 };
const GUIDE = 'Prepare o primeiro cardápio';
const CHICKEN = 'Frango grelhado';
const CURRY = 'Frango ao curry';
const guide = (page) => page.getByRole('region', { name: GUIDE });
const step = (page, name) => guide(page).getByRole('listitem').filter({ hasText: name });
const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');
const mealNamed = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const coverage = (page) => page.getByRole('region', { name: /^Cobertura das metas hoje$/ });

const adjust = async (page, name) => {
  await mealNamed(page, name).getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue(/\d/);
  // The portion arrives in two reads (cached, then fresh); typing before the second one is overwritten.
  await page.waitForLoadState('networkidle');
};

const swap = async (page, name, recipe) => {
  await adjust(page, name);
  await page.getByRole('button', { name: 'Trocar a receita' }).click();
  await page.getByRole('dialog', { name: 'Escolher a receita' }).getByRole('button', { name: new RegExp(`^${recipe} `) }).click();
  await expect(main(page).getByRole('heading', { level: 2, name: recipe })).toBeVisible();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};

test('[RF-ALI-CARDAPIO-001][RF-ALI-CARDAPIO-003][RF-ALI-CARDAPIO-005][RF-ALI-CARDAPIO-010][RF-ALI-CARDAPIO-011][RF-ALI-CARDAPIO-013] 22 guia e cardápio de dois adultos', async ({ page, env, accounts, browser }) => {
  test.setTimeout(500_000);
  const other = await browser.newContext({ locale: 'pt-BR' });
  const marina = await other.newPage();

  await test.step('pré-voo: Guilherme cria a família e convida a Marina, que aceita; ele define a meta dele', async () => {
    await startFamily(page, env, await accounts.create('Guilherme Teste'));
    await inviteAdult(page, marina, env, await accounts.create('Marina Teste'), 'Marina');
    await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await openSection(page, 'Diário');
    await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Definir meta' }).click();
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await fillTargets(page, { carbs: 200, protein: 150, fat: 60 });
  });

  await test.step('"Calcular" abre a meta da Marina, o primeiro adulto sem meta; "Adicionar" abre Receitas no filtro da refeição (CARDAPIO-013 C02)', async () => {
    await openSection(page, 'Cardápio');
    await expect(step(page, 'Meta de cada adulto')).toContainText('1 de 2 adultos', SETTLED);
    await expect(guide(page)).toContainText('0 de 4 passos feitos');
    await guide(page).getByRole('button', { name: /^Adicionar receitas de lanche/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Receitas' })).toBeVisible();
    await expect(main(page).getByRole('radio', { name: 'Lanches' })).toBeChecked();
    await openSection(page, 'Cardápio');
    await guide(page).getByRole('button', { name: /^Calcular a meta de Marina/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
    await expect(main(page)).toContainText('Alimentação · Marina');
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await fillTargets(page, { carbs: 180, protein: 120, fat: 50 });
  });

  await test.step('com 2 receitas de lanche, o passo fica feito e o guia conta 2 de 4 (CARDAPIO-013 C03)', async () => {
    await newRecipe(page, { name: 'Iogurte com aveia', meals: ['Lanches'], ingredients: [{ query: 'iogurte natural desnatado', food: 'Iogurte, natural, desnatado', amount: 300 }] });
    await newRecipe(page, { name: 'Banana amassada', meals: ['Lanches', 'Café da manhã'], ingredients: [{ query: 'banana', food: 'Bananas, cruas', amount: 240 }] });
    await openSection(page, 'Cardápio');
    await expect(step(page, 'Receitas de lanche')).toContainText('2 de 2 receitas', SETTLED);
    await expect(step(page, 'Receitas de lanche').getByRole('button')).toHaveCount(0);
    await expect(guide(page)).toContainText('2 de 4 passos feitos');
  });

  await test.step('Marina dispensa o guia: some para ela, também depois de recarregar, e o Guilherme continua vendo (CARDAPIO-013 C06)', async () => {
    await nav(marina).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await openSection(marina, 'Cardápio');
    await guide(marina).getByRole('button', { name: 'Dispensar' }).click();
    await expect(marina.getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible(SETTLED);
    await marina.reload();
    await expect(marina.getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible(SETTLED);
    await expect(guide(marina)).toHaveCount(0);
    await page.reload();
    await expect(guide(page)).toBeVisible(SETTLED);
  });

  await test.step('gerar com passos por fazer: o cardápio sai mesmo assim, com o aviso do que faltou (CARDAPIO-013 C04)', async () => {
    await newRecipe(page, { name: CHICKEN, meals: ['Almoço e jantar'], ingredients: [{ query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', amount: 300 }] });
    await openSection(page, 'Cardápio');
    await expect(step(page, 'Receitas de almoço e jantar')).toContainText('1 de 3 receitas', SETTLED);
    await generateMenu(page);
    await expect(main(page).getByRole('article')).toHaveCount(4);
    await expect(main(page).getByRole('status').filter({ hasText: /receitas/ }).first()).toBeVisible();
  });

  await test.step('hoje, em rascunho: as refeições com o selo Rascunho (CARDAPIO-011 C02)', async () => {
    await page.goto(`${env.appUrl}menu/today`);
    await expect(page.getByRole('heading', { level: 1, name: 'Hoje' })).toBeVisible();
    await expect(main(page).getByText('Rascunho', { exact: true })).toBeVisible();
    await expect(mealNamed(page, 'Jantar').first().getByRole('heading', { level: 3, name: CHICKEN })).toBeVisible();
  });

  let portions = '';
  await test.step('um dia da semana: as quatro refeições pelo nome, a receita, as kcal e as porções de cada um, e o selo da semana (CARDAPIO-001 C01)', async () => {
    await openSection(page, 'Cardápio');
    await days(page).nth(2).click();
    await expect(days(page).nth(2)).toBeChecked();
    await expect(main(page)).toContainText('· rascunho');
    for (const name of ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar']) {
      const card = mealNamed(page, name);
      await expect(card.getByRole('heading', { level: 3 })).toHaveText(/.+/);
      await expect(card).toContainText(/\d+ kcal por porção/);
      for (const member of ['Guilherme Teste', 'Marina']) await expect(card.getByText(new RegExp(`^${member}, [\\d,]+ porç(ão|ões)$`)).or(card.getByLabel(new RegExp(`^${member}.*, [\\d,]+ porç(ão|ões)$`)))).not.toHaveCount(0);
    }
    portions = await mealNamed(page, 'Jantar').innerText();
    expect(portions).toContain(CHICKEN);
  });

  await test.step('a cobertura do dia é a proteína das porções da Marina sobre os 120 g dela, e cada adulto vê a do outro (CARDAPIO-003 C01 e C02)', async () => {
    // The weekday of the browser: the machine that runs the journey may already be on the next day.
    await days(page).nth(await page.evaluate(() => (new Date().getDay() + 6) % 7)).click();
    await expect(coverage(page)).toContainText(/Marina\s*\d+% da meta/);
    // The seal goes with the calories and every macro between 90% and 110% (DEC-1954). The screen rounds and the seal does not, so 90 and 110 prove nothing.
    for (const row of await coverage(page).locator('[data-met]').all()) {
      const percents = [...(await row.innerText()).matchAll(/(\d+)%/g)].map((m) => Number(m[1]));
      const out = percents.some((p) => p < 90 || p > 110);
      if (out || !percents.some((p) => p === 90 || p === 110)) await expect(row.getByText('Meta atendida')).toHaveCount(out ? 0 : 1);
    }
    const eaten = [];
    for (const meal of ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar']) {
      const card = mealNamed(page, meal);
      const label = await card.getByLabel(/^Marina, /).getAttribute('aria-label');
      eaten.push({ recipe: await card.getByRole('heading', { level: 3 }).innerText(), portions: Number(label.match(/([\d,]+) porç/)[1].replace(',', '.')) });
    }
    const shown = Number((await coverage(page).locator('[data-met]').filter({ hasText: 'Marina' }).innerText()).match(/Prot\. (\d+)%/)[1]);
    // Her screen still holds the week without a menu, read less than 30 s ago.
    await marina.reload();
    await expect(coverage(marina)).toContainText(/Prot\. \d+%.*Prot\. \d+%/s, SETTLED);
    // Both read the same percentages; who is signed in comes first.
    const percents = async (p) => [...(await coverage(p).innerText()).matchAll(/(?:Prot|Carb|Gord)\. (\d+)%/g)].map((m) => m[1]).sort();
    expect(await percents(marina)).toEqual(await percents(page));
    // The grams of Marina's target are open to the other adult (PQ-028).
    await openSection(page, 'Diário');
    await main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name: 'Marina' }).click();
    await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Ajustar meta' }).click();
    await expect(page.getByRole('region', { name: 'Meta diária' })).toContainText('120 g');
    // The protein of each recipe comes from its own page, one decimal per portion.
    const perPortion = {};
    for (const recipe of new Set(eaten.map((m) => m.recipe))) {
      await openSection(page, 'Receitas');
      await main(page).getByRole('link', { name: new RegExp(`^${recipe}`) }).first().click();
      await expect(page.getByRole('heading', { level: 1, name: recipe })).toBeVisible();
      const protein = main(page).getByRole('term').filter({ hasText: /^Proteína$/ }).locator('xpath=following-sibling::*[1]').last();
      perPortion[recipe] = Number((await protein.innerText()).match(/[\d,]+/)[0].replace(',', '.'));
    }
    const grams = eaten.reduce((sum, m) => sum + m.portions * perPortion[m.recipe], 0);
    expect(Math.abs(shown - (grams / 120) * 100)).toBeLessThanOrEqual(1);
  });

  await test.step('aprovado, hoje mostra o jantar e as porções sem o selo; trocar uma refeição mantém o cardápio aprovado (CARDAPIO-011 C01, CARDAPIO-005 C02)', async () => {
    await newRecipe(page, { name: CURRY, meals: ['Almoço e jantar'], ingredients: [{ query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', amount: 200 }] });
    await openSection(page, 'Cardápio');
    await approveMenu(page);
    await page.goto(`${env.appUrl}menu/today`);
    await expect(mealNamed(page, 'Jantar').first().getByRole('heading', { level: 3, name: CHICKEN })).toBeVisible();
    await expect(mealNamed(page, 'Jantar').first().getByLabel(/^Guilherme Teste.*, [\d,]+ porç(ão|ões)$/)).toBeVisible();
    await expect(main(page).getByText('Rascunho', { exact: true })).toHaveCount(0);
    await openSection(page, 'Cardápio');
    await days(page).nth(5).click();
    await swap(page, 'Almoço', CURRY);
    await expect(main(page)).toContainText('· aprovado');
    await expect(mealNamed(page, 'Almoço').getByRole('heading', { level: 3, name: CURRY })).toBeVisible();
    await page.reload();
    await expect(main(page)).toContainText('· aprovado', SETTLED);
    await expect(mealNamed(page, 'Almoço').getByRole('heading', { level: 3, name: CURRY })).toBeVisible(SETTLED);
  });

  await test.step('repetir o almoço de sábado no domingo e trocar o de sábado: a cópia não muda (CARDAPIO-010 C02)', async () => {
    await adjust(page, 'Almoço');
    await page.getByRole('button', { name: 'Repetir em outros dias' }).click();
    const repeat = page.getByRole('dialog', { name: 'Repetir o almoço de sábado em' });
    await repeat.getByRole('checkbox', { name: /^Domingo/i }).check();
    await repeat.getByRole('button', { name: 'Repetir em 1 dia' }).click();
    await expect(notice(page, 'Refeição repetida em 1 dia.')).toBeVisible();
    await page.getByRole('link', { name: 'Voltar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await days(page).nth(6).click();
    await expect(mealNamed(page, 'Almoço').getByRole('heading', { level: 3, name: CURRY })).toBeVisible(SETTLED);
    await days(page).nth(5).click();
    await swap(page, 'Almoço', CHICKEN);
    await expect(mealNamed(page, 'Almoço').getByRole('heading', { level: 3, name: CHICKEN })).toBeVisible(SETTLED);
    await days(page).nth(6).click();
    await expect(mealNamed(page, 'Almoço').getByRole('heading', { level: 3, name: CURRY })).toBeVisible();
    await page.reload();
    await expect(mealNamed(page, 'Almoço').getByRole('heading', { level: 3, name: CURRY })).toBeVisible(SETTLED);
  });

  await test.step('repetir o almoço de sábado no jantar de domingo: a mesma receita e a mesma porção, e a cobertura do domingo muda (CARDAPIO-010 C01)', async () => {
    await swap(page, 'Jantar', CURRY);
    await expect(mealNamed(page, 'Jantar').getByRole('heading', { level: 3, name: CURRY })).toBeVisible(SETTLED);
    const sunday = main(page).getByRole('region').filter({ hasText: 'da meta' }).first();
    // A swap keeps the calories of the dinner: with a small portion, the copy changes the coverage of the day.
    const swapped = await sunday.innerText();
    await adjust(page, 'Jantar');
    await page.getByRole('textbox', { name: 'Porção, em porções' }).fill('0,5');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect.poll(() => sunday.innerText(), SETTLED).not.toBe(swapped);
    const before = await sunday.innerText();
    await days(page).nth(5).click();
    await adjust(page, 'Almoço');
    const serving = await page.getByRole('textbox', { name: 'Porção, em porções' }).inputValue();
    await page.getByRole('button', { name: 'Repetir em outros dias' }).click();
    const repeat = page.getByRole('dialog', { name: 'Repetir o almoço de sábado em' });
    await repeat.getByRole('combobox', { name: 'Refeição' }).selectOption('Jantar');
    await repeat.getByRole('checkbox', { name: /^Domingo/i }).check();
    await repeat.getByRole('button', { name: 'Repetir em 1 dia' }).click();
    await expect(notice(page, 'Refeição repetida em 1 dia.')).toBeVisible();
    await page.getByRole('link', { name: 'Voltar' }).click();
    await days(page).nth(6).click();
    await expect(mealNamed(page, 'Jantar').getByRole('heading', { level: 3, name: CHICKEN })).toBeVisible(SETTLED);
    await expect.poll(() => sunday.innerText(), SETTLED).not.toBe(before);
    await adjust(page, 'Jantar');
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue(serving);
  });
  await other.close();
});
