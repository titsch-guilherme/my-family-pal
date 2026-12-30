// Journey 28 — "Ajustar refeição" with the bars and "Montar passo a passo" (module 02, nutrition). Black box against the
// real dev environment (ADR-0066): an empty test account creates its family with the dependent Lia, seven recipes, a
// target and an allergy; generates this week directly, adjusts a dinner by the bars and makes next week's menu day by
// day. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-015 · C01 Ver o impacto enquanto arrasta; C02 Trocar de pessoa sem perder o ajuste; C03 Ajustar a
//                         porção pela barra; C04 Digitar o valor; C05 Pessoa sem meta; C06 Voltar ao calculado
//   RF-ALI-CARDAPIO-016 · C01 Começar pelo passo a passo; C02 Gerar direto, sem o passo a passo; C03 Escolher as refeições
//                         de um dia; C04 Proporções calculadas a cada escolha; C05 Sugestões respeitam as restrições;
//                         C06 Repetir em outros dias; C07 Completar com o app; C08 Criar o rascunho; C09 Semana que já tem
//                         cardápio; C10 Deixar uma refeição sem planejar; C11 Parar e continuar depois; C12 Receita
//                         excluída enquanto a montagem estava parada; C14 Copiar o jantar de ontem no almoço; C15 Copiar
//                         no primeiro dia; C16 Copiar o dia inteiro
//   RF-ALI-CARDAPIO-017 · C01 Receita com flexível fica em 1 porção; C04 Trocar por uma receita com flexível
//   RF-ALI-CARDAPIO-018 · C02 O cardápio fica pronto; C03 Pronto antes da terceira frase; C08 Completar com o app
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const NAME = 'Guilherme Teste';
const RICE = 'Arroz da casa';
const RICE_PER_SERVING = 50;
const CURRY = 'Frango com arroz';
const OMELETTE = 'Frango grelhado';
const SOUP = 'Sopa da casa';
const PEANUT = 'Pasta de amendoim com pão';
const BREAKFASTS = ['Pão com frango', 'Pão puro', 'Arroz doce'];
const SETTLED = { timeout: 60_000 };

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const save = (page) => page.getByRole('button', { name: 'Salvar', exact: true });
const number = (text) => Number(text.replaceAll('.', '').replace(',', '.'));

const newFood = async (page, env, name, values) => {
  await page.goto(`${env.appUrl}foods/new`);
  await page.getByLabel('Nome', { exact: true }).fill(name);
  for (const [label, amount] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
};

const newRecipe = async (page, { name, category, ingredients }) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('checkbox', { name: category }).check();
  await page.getByLabel('Rende (porções)').fill('1');
  for (const { food, grams, flexible = false, query = food } of ingredients) {
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(query);
    await page.getByRole('button', { name: new RegExp(`^${food} `) }).first().click();
    await page.getByLabel('Quanto?').fill(String(grams));
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    if (flexible) await tick(page.getByRole('checkbox', { name: 'Quantidade flexível' }));
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
    await expect(main(page).getByRole('listitem').filter({ hasText: food })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const openMenu = async (page) => {
  await nav(page).getByRole('link', { name: 'Cardápio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};
const nextWeek = async (page) => {
  await openMenu(page);
  await main(page).getByRole('button', { name: 'Próxima semana' }).click();
  await expect(main(page)).toContainText(/Próxima semana\s*\d+/);
};

// "Ajustar refeição".
const bars = (page) => main(page).getByRole('region', { name: 'Quantidade' });
const servingField = (page) => bars(page).getByRole('textbox', { name: 'Porção, em porções' });
const riceField = (page) => bars(page).getByRole('textbox', { name: `${RICE}, em gramas` });
const impact = (page) => main(page).getByRole('region', { name: 'Impacto no dia' }).first();
const kcalNow = async (page) => {
  const [, before, now] = (await impact(page).innerText()).match(/Antes ([\d.]+) kcal, agora ([\d.]+) kcal/);
  return { before: number(before), now: number(now) };
};
const choosePerson = async (page, member) => {
  const person = main(page).getByRole('group', { name: 'Ajustar para' }).getByRole('button', { name: new RegExp(`${member}$`) });
  await person.click();
  await expect(person).toHaveAttribute('aria-pressed', 'true');
};
const adjust = async (page, name) => {
  await meal(page, name).getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
  await expect(servingField(page)).toHaveValue(/\d/);
  // The meal arrives in two reads (cached, then fresh).
  await page.waitForLoadState('networkidle');
};
const swapFor = async (page, recipe) => {
  await page.getByRole('button', { name: 'Trocar a receita' }).click();
  await page.getByRole('dialog', { name: 'Escolher a receita' }).getByRole('button', { name: new RegExp(`^${recipe} `) }).click();
  await expect(main(page).getByRole('heading', { level: 2, name: recipe })).toBeVisible();
};
const saveMeal = async (page) => {
  await save(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};

// "Montar passo a passo".
const panel = (page, name) => main(page).getByRole('region', { name, exact: true });
const suggestions = (page, name) => panel(page, name).getByRole('list').getByRole('button');
const chosen = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const pick = async (page, name) => {
  const dish = await suggestions(page, name).first().locator('span', { hasText: /./ }).last().innerText();
  await suggestions(page, name).first().click();
  await expect(chosen(page, name)).toBeVisible();
  return dish;
};
const dishOf = async (page, name) => chosen(page, name).getByRole('heading', { level: 3 }).innerText();
const pickNamed = async (page, name, recipe) => {
  await panel(page, name).getByRole('button', { name: 'Ver todas' }).click();
  await page.getByRole('dialog', { name: `${name}: todas as receitas` }).getByRole('button', { name: new RegExp(`^${recipe}`) }).click();
  await expect(chosen(page, name).getByRole('heading', { level: 3 })).toHaveText(recipe);
};
const isDay = (page, n) => expect(main(page)).toContainText(`Dia ${n} de 7`);
const following = (page) => page.getByRole('button', { name: 'Próximo dia' }).click();
/** The scene stays for three phrases; "Ver agora" is offered as soon as the menu is there (RN-ALI-CARDAPIO-023). */
const waitForMenu = async (page, { skip = false } = {}) => {
  const scene = main(page).getByRole('region', { name: 'Gerando o cardápio' });
  await expect(scene).toBeVisible();
  // Without the button, the case is not proven: the journey fails, also when the service took longer than the three phrases.
  if (skip) await main(page).getByRole('button', { name: 'Ver agora' }).click({ timeout: 10_000 });
  await expect(scene).toBeHidden();
};

test('[RF-ALI-CARDAPIO-015][RF-ALI-CARDAPIO-016][RF-ALI-CARDAPIO-017][RF-ALI-CARDAPIO-018] 28 montar o cardápio passo a passo', async ({ page, env, accounts }) => {
  test.setTimeout(480_000);
  page.setDefaultTimeout(30_000);
  let monday;

  await test.step('pré-voo: conta de teste vazia; cria a família com a dependente Lia, os alimentos, as receitas, a meta e a alergia a amendoim', async () => {
    const account = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família' }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText('Perfil de Lia criado.')).toBeVisible();

    await newFood(page, env, 'Pão da casa', { Calorias: 299, Carboidrato: 60, Proteína: 8, Gordura: 3 });
    await newFood(page, env, RICE, { Calorias: 348, Carboidrato: 80, Proteína: 7, Gordura: 0 });
    await newFood(page, env, 'Frango da casa', { Calorias: 165, Carboidrato: 0, Proteína: 30, Gordura: 5 });
    await newFood(page, env, 'Iogurte da casa', { Calorias: 60, Carboidrato: 5, Proteína: 4, Gordura: 3 });

    const bread = { food: 'Pão da casa', grams: 60 };
    const chicken = { food: 'Frango da casa', grams: 120 };
    await page.goto(`${env.appUrl}recipes`);
    await newRecipe(page, { name: BREAKFASTS[0], category: 'Café da manhã', ingredients: [{ ...bread, flexible: true }, { ...chicken, grams: 50 }] });
    await newRecipe(page, { name: BREAKFASTS[1], category: 'Café da manhã', ingredients: [{ ...bread, grams: 100 }] });
    await newRecipe(page, { name: BREAKFASTS[2], category: 'Café da manhã', ingredients: [{ food: RICE, grams: 90 }] });
    await newRecipe(page, { name: CURRY, category: 'Almoço e jantar', ingredients: [{ food: RICE, grams: RICE_PER_SERVING, flexible: true }, chicken] });
    await newRecipe(page, { name: OMELETTE, category: 'Almoço e jantar', ingredients: [{ ...chicken, grams: 200 }] });
    await newRecipe(page, { name: SOUP, category: 'Almoço e jantar', ingredients: [{ ...chicken, grams: 100 }, { ...bread, grams: 30 }] });
    await newRecipe(page, { name: 'Iogurte', category: 'Lanches', ingredients: [{ food: 'Iogurte da casa', grams: 170 }] });
    await newRecipe(page, { name: PEANUT, category: 'Lanches', ingredients: [{ ...bread, grams: 30 }, { food: 'Pasta de amendoim, lisa, com sal', query: 'pasta de amendoim', grams: 20 }] });

    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('220');
    await page.getByLabel('Proteína').fill('140');
    await page.getByLabel('Gordura').fill('50');
    await save(page).click();
    await expect(page.getByRole('textbox', { name: 'Carboidrato' })).toBeHidden();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Dieta e alergias' }).click();
    await page.getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
    await page.getByRole('checkbox', { name: 'Amendoim' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('region', { name: 'Alergias e intolerâncias' })).toContainText('Alergia a amendoim');
  });

  await test.step('"Gerar cardápio" monta a semana inteira sem pedir nenhuma escolha; a cena espera a terceira frase ou "Ver agora" (CARDAPIO-016 C02, CARDAPIO-018 C02 e C03)', async () => {
    await openMenu(page);
    await expect(main(page).getByRole('link', { name: 'Montar passo a passo' })).toBeVisible();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await waitForMenu(page, { skip: true });
    await expect(main(page)).toContainText('· rascunho');
    await expect(main(page).getByRole('article')).toHaveCount(4);
  });

  await test.step('trocar o jantar pelo prato sem ingrediente flexível: só a barra da porção, que muda o dia de 0,25 em 0,25 (CARDAPIO-015 C03)', async () => {
    await adjust(page, 'Jantar');
    if ((await main(page).getByRole('heading', { level: 2 }).innerText()) !== OMELETTE) {
      await swapFor(page, OMELETTE);
      await saveMeal(page);
      await adjust(page, 'Jantar');
    }
    await expect(bars(page).getByRole('slider')).toHaveCount(1);
    await expect(impact(page)).toContainText('Arraste para ver o dia mudar.');
    const servings = number(await servingField(page).inputValue());
    await bars(page).getByRole('slider', { name: 'Porção' }).press('ArrowRight');
    await expect(servingField(page)).toHaveValue(String(servings + 0.25).replace('.', ','));
    const { before, now } = await kcalNow(page);
    expect(Math.abs(now - before - 0.25 * 330)).toBeLessThanOrEqual(1);
  });

  await test.step('trocar por um prato com arroz flexível: entra com 1 porção, para o Guilherme e para a Lia (CARDAPIO-017 C01 e C04)', async () => {
    await swapFor(page, CURRY);
    await expect(servingField(page)).toHaveValue('1');
    expect(number(await riceField(page).inputValue())).toBeGreaterThanOrEqual(RICE_PER_SERVING / 2);
    await choosePerson(page, 'Lia');
    await expect(servingField(page)).toHaveValue('1');
    await expect(riceField(page)).toHaveValue(String(RICE_PER_SERVING));
    await saveMeal(page);
    await expect(meal(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(CURRY);
  });

  let calculated;
  await test.step('arrastar a barra do arroz mostra o dia antes e depois; a Lia, sem meta, só o total; cada um guarda o seu ajuste (CARDAPIO-015 C01, C02 e C05)', async () => {
    await adjust(page, 'Jantar');
    calculated = await riceField(page).inputValue();
    const rice = bars(page).getByRole('slider', { name: RICE });
    const box = await rice.boundingBox();
    // The calculated amount depends on the other dishes of the day, and may already be at the end of the bar.
    const more = number(calculated) < 2 * RICE_PER_SERVING;
    await rice.click({ position: { x: box.width * (more ? 0.9 : 0.2), y: box.height / 2 } });
    const mine = await riceField(page).inputValue();
    if (more) expect(number(mine)).toBeGreaterThan(number(calculated));
    else expect(number(mine)).toBeLessThan(number(calculated));
    const { before, now } = await kcalNow(page);
    expect(Math.abs(now - before - (number(mine) - number(calculated)) * 3.48)).toBeLessThanOrEqual(1);
    await expect(impact(page)).toContainText(/Carb\. \d+%/);
    await choosePerson(page, 'Lia');
    await expect(impact(page)).toContainText('dia de Lia');
    await expect(impact(page)).toContainText('Sem meta: só o total do dia.');
    await expect(impact(page)).toContainText(/[\d.]+ kcal no dia/);
    await expect(impact(page)).not.toContainText('%');
    await riceField(page).fill('40');
    await expect(impact(page)).toContainText(/Antes [\d.]+ kcal, agora [\d.]+ kcal/);
    await expect(bars(page)).toContainText(new RegExp(`Preparar ${number(mine) + 40} g no total`));
    await saveMeal(page);
    await adjust(page, 'Jantar');
    await expect(riceField(page)).toHaveValue(mine);
    await choosePerson(page, 'Lia');
    await expect(riceField(page)).toHaveValue('40');
  });

  await test.step('digitar mais que o fim da barra vale; "Voltar ao calculado" desfaz o que foi mudado à mão (CARDAPIO-015 C04 e C06)', async () => {
    await choosePerson(page, 'Você');
    await riceField(page).fill('400');
    await riceField(page).blur();
    await expect(riceField(page)).toHaveValue('400');
    const rice = bars(page).getByRole('slider', { name: RICE });
    expect(await rice.inputValue()).toBe(await rice.getAttribute('max'));
    await bars(page).getByRole('button', { name: 'Voltar ao calculado' }).click();
    await expect(bars(page).getByRole('button', { name: 'Voltar ao calculado' })).toHaveCount(0);
    // Calculated for the whole day, and not to match the dish that was there before the swap.
    const again = await riceField(page).inputValue();
    expect(number(again)).toBeLessThanOrEqual(3 * RICE_PER_SERVING);
    await saveMeal(page);
    await adjust(page, 'Jantar');
    await expect(riceField(page)).toHaveValue(again);
    await expect(bars(page).getByRole('button', { name: 'Voltar ao calculado' })).toHaveCount(0);
  });

  await test.step('semana sem cardápio: "Montar passo a passo" é a ação principal, com as quatro primeiras refeições já marcadas (CARDAPIO-016 C01)', async () => {
    await nextWeek(page);
    await expect(main(page).getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible();
    await expect(main(page).getByRole('button', { name: 'Gerar cardápio' })).toBeVisible();
    await main(page).getByRole('link', { name: 'Montar passo a passo' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Montar cardápio' })).toBeVisible();
    for (const name of ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar']) await expect(page.getByRole('checkbox', { name })).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Lanche da noite' })).not.toBeChecked();
    await expect(main(page)).toContainText(`Metas de ${NAME}.`);
    await page.getByRole('button', { name: 'Começar' }).click();
    await isDay(page, 1);
  });

  await test.step('segunda: três sugestões no café da manhã; o almoço copia o domingo desta semana; o lanche avisa do amendoim; as quantidades de cada um e a cobertura vêm calculadas (CARDAPIO-016 C03, C04, C05 e C15)', async () => {
    await expect(suggestions(page, 'Café da manhã')).toHaveCount(3);
    await expect(main(page)).toContainText('As quantidades se ajustam conforme você escolhe o resto do dia.');
    await pick(page, 'Café da manhã');
    await panel(page, 'Almoço').getByRole('button', { name: /^Copiar de domingo, \d+$/ }).click();
    const sunday = page.getByRole('dialog', { name: /^Copiar de domingo, \d+$/ });
    await expect(sunday).toContainText('Do cardápio da semana anterior');
    await sunday.getByRole('list').getByRole('button', { name: /Jantar/ }).click();
    await expect(chosen(page, 'Almoço')).toBeVisible();
    await expect(suggestions(page, 'Lanche da tarde').first()).toBeVisible();
    await expect(panel(page, 'Lanche da tarde')).not.toContainText(PEANUT);
    await panel(page, 'Lanche da tarde').getByRole('button', { name: 'Ver todas' }).click();
    const all = page.getByRole('dialog', { name: 'Lanche da tarde: todas as receitas' });
    await expect(all.getByRole('button', { name: new RegExp(`^${PEANUT}`) })).toContainText(new RegExp(`Contém amendoim.*: ${NAME}`));
    await all.getByRole('button', { name: new RegExp(`^${PEANUT}`) }).click();
    await expect(chosen(page, 'Lanche da tarde').getByRole('heading', { level: 3 })).toHaveText(PEANUT);
    await pickNamed(page, 'Jantar', CURRY);
    const coverage = main(page).getByRole('region', { name: 'Cobertura do dia' });
    await expect(coverage).toContainText(/Você\s*\d+% da meta/);
    await expect(coverage).toContainText(/Prot\. \d+%/);
    await expect(chosen(page, 'Jantar').getByRole('listitem')).toHaveText([/Você: \d+ g de arroz da casa/, /Lia: 50 g de arroz da casa/]);
    monday = { breakfast: await dishOf(page, 'Café da manhã'), lunch: await dishOf(page, 'Almoço') };
  });

  await test.step('repetir o café da manhã na terça, na quarta e na quinta (CARDAPIO-016 C06)', async () => {
    await main(page).getByRole('button', { name: 'Repetir café da manhã em outros dias' }).click();
    const repeat = page.getByRole('dialog', { name: 'Repetir café da manhã de segunda em' });
    for (const day of [/^Terça/, /^Quarta/, /^Quinta/]) await tick(repeat.getByRole('checkbox', { name: day }));
    await repeat.getByRole('button', { name: 'Repetir em 3 dias' }).click();
    await expect(repeat).toBeHidden();
    await following(page);
    await isDay(page, 2);
    await expect(chosen(page, 'Café da manhã').getByRole('heading', { level: 3 })).toHaveText(monday.breakfast);
  });

  await test.step('terça: o almoço copia o jantar de segunda, e "Copiar o dia inteiro" preenche só o que falta (CARDAPIO-016 C14 e C16)', async () => {
    await panel(page, 'Almoço').getByRole('button', { name: 'Copiar de segunda' }).click();
    await page.getByRole('dialog', { name: 'Copiar de segunda' }).getByRole('list').getByRole('button', { name: /Jantar/ }).click();
    await expect(chosen(page, 'Almoço').getByRole('heading', { level: 3 })).toHaveText(CURRY);
    await panel(page, 'Lanche da tarde').getByRole('button', { name: 'Copiar de segunda' }).click();
    await page.getByRole('dialog', { name: 'Copiar de segunda' }).getByRole('button', { name: 'Copiar o dia inteiro' }).click();
    await expect(chosen(page, 'Lanche da tarde').getByRole('heading', { level: 3 })).toHaveText(PEANUT);
    await expect(chosen(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(CURRY);
    await expect(chosen(page, 'Almoço').getByRole('heading', { level: 3 })).toHaveText(CURRY);
    await main(page).getByRole('button', { name: 'Trocar jantar' }).click();
    await pickNamed(page, 'Jantar', SOUP);
  });

  await test.step('sair no meio e voltar: "2 de 7 dias prontos", e "Continuar" abre a quarta (CARDAPIO-016 C11)', async () => {
    await nextWeek(page);
    await page.reload();
    await expect(main(page)).toContainText('Você começou a montar esta semana. 2 de 7 dias prontos.');
    await main(page).getByRole('link', { name: 'Continuar' }).click();
    await isDay(page, 3);
    await expect(chosen(page, 'Café da manhã').getByRole('heading', { level: 3 })).toHaveText(monday.breakfast);
    await expect(suggestions(page, 'Almoço').first()).toBeVisible();
  });

  await test.step('a sopa é excluída com a montagem parada: a terça volta sem jantar e pede outra receita (CARDAPIO-016 C12)', async () => {
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await main(page).getByRole('link', { name: new RegExp(`^${SOUP} `) }).click();
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Excluir' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Receitas' })).toBeVisible();
    await nextWeek(page);
    await main(page).getByRole('link', { name: 'Continuar' }).click();
    await main(page).getByRole('button', { name: /^Terça, \d+/ }).click();
    await isDay(page, 2);
    await expect(suggestions(page, 'Jantar').first()).toBeVisible();
    await expect(main(page)).not.toContainText(SOUP);
    await pickNamed(page, 'Jantar', OMELETTE);
  });

  await test.step('sexta sem jantar: "Não planejar", e o resumo não o conta como falta (CARDAPIO-016 C10)', async () => {
    await main(page).getByRole('button', { name: /^Sexta, \d+/ }).click();
    await isDay(page, 5);
    await main(page).getByRole('button', { name: /^Jantar/ }).click();
    await panel(page, 'Jantar').getByRole('button', { name: 'Não planejar' }).click();
    await expect(main(page).getByRole('button', { name: /^Jantar\s*Sem planejar/ })).toBeVisible();
  });

  await test.step('completar com o app mantém o que foi escolhido, passa pela mesma cena e abre o resumo (CARDAPIO-016 C07, CARDAPIO-018 C08)', async () => {
    await main(page).getByRole('button', { name: 'Completar com o app' }).click();
    await waitForMenu(page);
    await expect(main(page).getByRole('heading', { name: 'Sua semana' })).toBeVisible();
    await expect(main(page)).not.toContainText(/sem escolha/i);
    const day = (name) => main(page).getByRole('link', { name: new RegExp(`^Mudar ${name}`) });
    await expect(day('segunda')).toContainText(monday.breakfast);
    await expect(day('segunda')).toContainText(CURRY);
    await expect(day('terça')).toContainText(OMELETTE);
    await expect(day('sexta')).toContainText('Sem planejar');
  });

  await test.step('criar o cardápio: a semana fica em rascunho, com o que foi escolhido (CARDAPIO-016 C08)', async () => {
    await page.getByRole('button', { name: 'Criar cardápio' }).click();
    await expect(page.getByRole('status').filter({ hasText: /^Cardápio de .* criado em rascunho\.$/ })).toBeVisible();
    await expect(main(page)).toContainText(/Próxima semana\s*\d+(?: de \S+)? a \d+ de \S+ · rascunho/);
    await main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio').first().click();
    await expect(meal(page, 'Café da manhã').getByRole('heading', { level: 3 })).toHaveText(monday.breakfast, SETTLED);
    await expect(meal(page, 'Almoço').getByRole('heading', { level: 3 })).toHaveText(monday.lunch);
    await expect(meal(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(CURRY);
    await main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio').nth(4).click();
    await expect(meal(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveCount(0);
  });

  await test.step('a semana que já tem cardápio pede confirmação, e até lá nada muda (CARDAPIO-016 C09)', async () => {
    // From the week after, the start of the plan goes back to the one that has a menu.
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await main(page).getByRole('link', { name: 'Montar passo a passo' }).click();
    await page.getByRole('button', { name: 'Semana anterior' }).click();
    await expect(main(page)).toContainText('Próxima semana');
    await page.getByRole('button', { name: 'Começar' }).click();
    await isDay(page, 1);
    await main(page).getByRole('button', { name: 'Completar com o app' }).click();
    await waitForMenu(page);
    await page.getByRole('button', { name: 'Criar cardápio' }).click();
    const confirm = page.getByRole('alertdialog', { name: 'Substituir o cardápio desta semana?' });
    await expect(confirm).toContainText('Criar este substitui o atual, que não volta.');
    await confirm.getByRole('button', { name: 'Cancelar' }).click();
    await expect(confirm).toBeHidden();
    await page.getByRole('button', { name: 'Criar cardápio' }).click();
    await confirm.getByRole('button', { name: 'Substituir' }).click();
    await expect(page.getByRole('status').filter({ hasText: /criado em rascunho\.$/ })).toBeVisible();
    // The new one has a dinner on Friday, which the first one left out.
    await main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio').nth(4).click();
    await expect(meal(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(/./, SETTLED);
  });
});
