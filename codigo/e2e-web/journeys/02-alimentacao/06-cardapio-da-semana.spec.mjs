// Journey 06 — The family's weekly menu (module 02, nutrition). Black box against the real dev environment (ADR-0066):
// an empty test account creates its family, tries to generate a menu without recipes, registers a few recipes,
// generates without a target and then with one, adjusts meals, moves between weeks and finally generates again with
// a diet and an allergy. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-001  · C02 Semana sem cardápio
//   RF-ALI-CARDAPIO-013  · C01 Família sem cardápio vê o guia; C05 O guia some com o primeiro cardápio
//   RF-ALI-CARDAPIO-002  · C01 Geração; C03 Sem receitas
//   RF-ALI-CARDAPIO-003  · C03 Membro sem meta
//   RF-ALI-CARDAPIO-004  · C01 Trocar a receita; C02 Ajustar porção manualmente; C03 Receita de categoria incompatível
//   RF-ALI-CARDAPIO-006  · C01 Substituição com confirmação; C02 Cancelar
//   RF-ALI-CARDAPIO-008  · C01 Navegação
//   RF-ALI-CARDAPIO-009  · C01 Cobertura baixa; C02 Ninguém tem meta; C03 Poucas receitas
//   RF-ALI-CARDAPIO-012  · C01 Replicar a semana passada
//   RF-ALI-RESTRICAO-004 · C01 Receita com alérgeno fica de fora; C02 Dieta de um membro; C03 Poucas receitas compatíveis;
//                          C04 Troca manual de receita
// Out of this list: the time and the portions of each member on the menu card (DIV-204), replicating a meal into
// another meal (DIV-205); approval, past weeks and today stay for a later journey. Repeating a week copies this week's
// draft into the next one, the same rule as last week into this one.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';
import { pickForMenu } from '../../support/nutrition.mjs';

const NAME = 'Marina Teste';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const coverage = (page) => page.getByRole('region', { name: 'Cobertura das metas hoje' });
const notice = (page, title) => main(page).getByRole('status').filter({ hasText: title });
/** Two or more warnings are shown as one, collapsed every time the screen opens (RN-ALI-CARDAPIO-015). */
const openWarnings = async (page) => {
  await main(page).getByRole('button', { name: /^Mais \d+ avisos?$/ }).click();
  await expect(main(page).getByRole('button', { name: 'Mostrar menos' })).toBeVisible();
};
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

const pick = async (page, recipe) => {
  await main(page).getByRole('button', { name: 'Trocar', exact: true }).click();
  await pickForMenu(page, recipe);
};

const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');

// Walks the seven days of the week (calling check on each) and comes back to the day that was open.
const eachDay = async (page, check) => {
  await expect(days(page)).toHaveCount(7);
  const today = await days(page).evaluateAll((radios) => radios.findIndex((radio) => radio.checked || radio.getAttribute('aria-checked') === 'true'));
  for (let index = 0; index < 7; index += 1) {
    await days(page).nth(index).click();
    await expect(days(page).nth(index)).toBeChecked();
    await check();
  }
  await days(page).nth(today).click();
  await expect(days(page).nth(today)).toBeChecked();
};

const recipesOfTheWeek = async (page) => {
  const seen = [];
  await eachDay(page, async () => seen.push(...(await main(page).getByRole('article').getByRole('heading', { level: 3 }).allInnerTexts())));
  return seen;
};

test('[RF-ALI-CARDAPIO-001][RF-ALI-CARDAPIO-002][RF-ALI-CARDAPIO-003][RF-ALI-CARDAPIO-004][RF-ALI-CARDAPIO-006][RF-ALI-CARDAPIO-008][RF-ALI-CARDAPIO-009][RF-ALI-CARDAPIO-012][RF-ALI-CARDAPIO-013][RF-ALI-RESTRICAO-004] 06 cardápio da semana', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e abre o Cardápio', async () => {
    const account = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await openMenu(page);
  });

  await test.step('família que nunca teve cardápio: o guia no lugar do aviso, com 0 de 4 passos, e Gerar cardápio para o adulto (CARDAPIO-013 C01)', async () => {
    const guide = main(page).getByRole('region', { name: 'Prepare o primeiro cardápio' });
    await expect(guide).toContainText('0 de 4 passos feitos');
    for (const step of ['Meta de cada adulto', 'Receitas de café da manhã', 'Receitas de almoço e jantar', 'Receitas de lanche']) {
      await expect(guide.getByText(step, { exact: true })).toBeVisible();
    }
    await expect(main(page).getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toHaveCount(0);
    await expect(main(page).getByRole('button', { name: 'Gerar cardápio' })).toBeVisible();
  });

  await test.step('sem receitas: explica que é preciso cadastrar e leva a Nova receita (CARDAPIO-002 C03)', async () => {
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    const alert = main(page).getByRole('alert').filter({ hasText: 'É preciso cadastrar receitas' });
    await expect(alert).toContainText('Cadastre pelo menos uma para gerar.');
    await alert.getByRole('link', { name: 'Nova receita' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
  });

  await test.step('a família cadastra cinco receitas', async () => {
    await newRecipe(page, { name: 'Banana amassada', category: 'Café da manhã', query: 'banana', food: 'Bananas, cruas', grams: 240 });
    await newRecipe(page, { name: 'Frango grelhado', category: 'Almoço e jantar', query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', grams: 300 });
    await newRecipe(page, { name: 'Arroz branco', category: 'Almoço e jantar', query: 'arroz branco cozido', food: 'Arroz, branco, grão longo, comum, enriquecido, cozido', grams: 300 });
    await newRecipe(page, { name: 'Iogurte com aveia', category: 'Lanches', query: 'iogurte natural desnatado', food: 'Iogurte, natural, desnatado', grams: 300 });
    await newRecipe(page, { name: 'Pasta de amendoim', category: 'Lanches', query: 'pasta de amendoim', food: 'Pasta de amendoim, lisa, com sal', grams: 64 });
  });

  await test.step('ninguém tem meta: gera com 1 porção, avisa que não há cobertura e leva às metas; poucas receitas repetem e avisam (CARDAPIO-009 C02 e C03, CARDAPIO-003 C03)', async () => {
    await openMenu(page);
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho');
    await expect(notice(page, 'Ninguém da família tem meta')).toContainText('O cardápio usa 1 porção para cada um e não há cobertura a calcular.');
    await openWarnings(page);
    await expect(notice(page, 'Poucas receitas')).toContainText('algumas se repetem mais de duas vezes na semana');
    const week = await recipesOfTheWeek(page);
    expect(week.length - new Set(week).size).toBeGreaterThan(0);
    await expect(coverage(page)).toContainText(/Você\s*sem meta/);
    await expect(coverage(page)).toContainText(`${NAME}: sem meta, sem cobertura.`);
    await expect(coverage(page).getByRole('progressbar')).toHaveCount(0);
    await adjust(page, 'Jantar');
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue('1');
    await page.getByRole('link', { name: 'Voltar' }).click();
    await notice(page, 'Ninguém da família tem meta').getByRole('link', { name: 'Metas diárias de macros' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
  });

  await test.step('com meta: gerar de novo avisa que substitui; fechar mantém; gerar cria um rascunho novo com porções e cobertura (CARDAPIO-006 C02 e C01, CARDAPIO-002 C01, CARDAPIO-009 C01)', async () => {
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('200');
    await page.getByLabel('Proteína').fill('120');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await openMenu(page);
    await expect(main(page)).toContainText('· rascunho');
    const before = await recipesOfTheWeek(page);
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog', { name: 'Mais ações' }).getByRole('button', { name: 'Gerar cardápio' }).click();
    const dialog = page.getByRole('dialog', { name: /^Gerar cardápio/ });
    await expect(dialog).toContainText('O rascunho de agora é descartado.');
    await dialog.getByRole('button', { name: 'Fechar' }).click();
    await expect(main(page)).toContainText('· rascunho');
    expect(await recipesOfTheWeek(page)).toEqual(before);
    await generate(page);
    await expect(notice(page, 'Ninguém da família tem meta')).toBeHidden();
    await expect(notice(page, `Meta de proteína de ${NAME} não atendida`)).toContainText('Cadastre mais receitas ou ajuste a meta.');
    await expect(coverage(page)).toContainText(/Prot\. \d+%/);
    await eachDay(page, async () => {
      await expect(meal(page, 'Café da manhã').getByRole('heading', { level: 3 })).toHaveText('Banana amassada');
      await expect(meal(page, 'Almoço').getByRole('heading', { level: 3 })).toHaveText(/^(Frango grelhado|Arroz branco)$/);
      await expect(meal(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(/^(Frango grelhado|Arroz branco)$/);
      await expect(meal(page, 'Lanche da tarde').getByRole('heading', { level: 3 })).toHaveText(/^(Iogurte com aveia|Pasta de amendoim)$/);
    });
    await adjust(page, 'Café da manhã');
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).not.toHaveValue('1');
    await expect(page.getByRole('region', { name: 'Quantidade' })).toContainText('Calculada pela meta de cada um.');
    await page.getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('trocar a receita do jantar recalcula a porção e a cobertura; a porção manual fica marcada e também recalcula a cobertura (CARDAPIO-004 C01 e C02)', async () => {
    const before = await coverage(page).innerText();
    const dinner = await meal(page, 'Jantar').getByRole('heading', { level: 3 }).innerText();
    const other = dinner === 'Arroz branco' ? 'Frango grelhado' : 'Arroz branco';
    await adjust(page, 'Jantar');
    const portion = await page.getByRole('textbox', { name: 'Porção, em porções' }).inputValue();
    await pick(page, other);
    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText(other);
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Refeição salva.' })).toBeVisible();
    await expect(meal(page, 'Jantar').getByRole('heading', { level: 3 })).toHaveText(other);
    await expect(coverage(page)).not.toHaveText(before);
    const swapped = await coverage(page).innerText();
    await adjust(page, 'Jantar');
    // The new recipe brings its own portion, calculated by the target.
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).not.toHaveValue(portion);
    await expect(page.getByRole('region', { name: 'Quantidade' })).toContainText('Calculada pela meta de cada um.');
    await page.getByRole('textbox', { name: 'Porção, em porções' }).fill('1,5');
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue('1,5');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Refeição salva.' })).toBeVisible();
    await expect(coverage(page)).not.toHaveText(swapped);
    await adjust(page, 'Jantar');
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue('1,5');
    await expect(page.getByRole('button', { name: 'Voltar ao calculado' })).toBeVisible();
    await page.getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('receita de lanche no almoço: avisa que a categoria não combina e deixa usar (CARDAPIO-004 C03)', async () => {
    await adjust(page, 'Almoço');
    await pick(page, 'Iogurte com aveia');
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toContainText('a categoria não combina com o almoço');
    await confirm.getByRole('button', { name: 'Usar mesmo assim' }).click();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(meal(page, 'Almoço').getByRole('heading', { level: 3 })).toHaveText('Iogurte com aveia');
  });

  await test.step('próxima semana sem cardápio, já sem o guia (CARDAPIO-008 C01, CARDAPIO-001 C02, CARDAPIO-013 C05)', async () => {
    await expect(main(page)).toContainText(/Esta semana\s*\d+(?: de \S+)? a \d+ de/);
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await expect(main(page)).toContainText(/Próxima semana\s*\d+(?: de \S+)? a \d+ de/);
    await expect(main(page).getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible();
    await expect(main(page).getByRole('region', { name: 'Prepare o primeiro cardápio' })).toHaveCount(0);
    await main(page).getByRole('button', { name: 'Semana anterior' }).click();
    await expect(main(page)).toContainText(/Esta semana\s*\d+(?: de \S+)? a \d+ de/);
  });

  await test.step('repetir esta semana na próxima: as refeições vêm copiadas, em rascunho, com a cobertura; repetir de novo pede confirmação (CARDAPIO-012 C01)', async () => {
    // This week's draft against next week's, read again each time: the copy lands a few seconds after the choice.
    const sameAsThisWeek = async () => {
      await main(page).getByRole('button', { name: 'Semana anterior' }).click();
      await expect(main(page)).toContainText(/Esta semana\s*\d+(?: de \S+)? a \d+ de/);
      const source = await recipesOfTheWeek(page);
      await main(page).getByRole('button', { name: 'Próxima semana' }).click();
      await expect(main(page)).toContainText(/Próxima semana\s*\d+(?: de \S+)? a \d+ de/);
      const copy = await recipesOfTheWeek(page);
      return source.length > 0 && JSON.stringify(copy) === JSON.stringify(source);
    };
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await expect(main(page).getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible();
    await main(page).getByRole('button', { name: 'Repetir uma semana' }).click();
    await page.getByRole('dialog', { name: 'Repetir qual semana?' }).getByRole('button', { name: /rascunho · \d+ refeições$/ }).first().click();
    await expect(main(page)).toContainText(/Próxima semana\s*\d+(?: de \S+)? a \d+ de \S+ · rascunho/);
    // The app goes to the target week when the copy is saved: leaving the week before that brings the person back to it.
    await expect(page.getByRole('status').filter({ hasText: 'Semana repetida em' })).toBeVisible();
    await expect.poll(sameAsThisWeek, { timeout: 60_000 }).toBe(true);
    // A future week shows the coverage of each day under the day's heading.
    await expect(main(page).getByText(/^Prot\. \d+% · Carb\. \d+%$/).first()).toBeVisible();
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog', { name: 'Mais ações' }).getByRole('button', { name: /^Repetir uma semana/ }).click();
    await page.getByRole('dialog', { name: 'Repetir qual semana?' }).getByRole('button', { name: /rascunho · \d+ refeições$/ }).first().click();
    const confirm = page.getByRole('alertdialog', { name: /^Substituir o cardápio de \d+(?: \S+)? a \d+ \S+\?$/ });
    await expect(confirm).toContainText('O cardápio de agora é descartado e a cópia nasce em rascunho.');
    await confirm.getByRole('button', { name: 'Substituir' }).click();
    await expect(confirm).toBeHidden();
    await expect(main(page)).toContainText(/Próxima semana\s*\d+(?: de \S+)? a \d+ de \S+ · rascunho/);
    await expect.poll(sameAsThisWeek, { timeout: 60_000 }).toBe(true);
    await main(page).getByRole('button', { name: 'Semana anterior' }).click();
    await expect(main(page)).toContainText(/Esta semana\s*\d+(?: de \S+)? a \d+ de/);
  });

  await test.step('vegetariana e alérgica a amendoim: o cardápio novo deixa de fora o frango e a pasta de amendoim e diz o que limitou; a troca manual avisa quem tem a alergia e pede confirmação (RESTRICAO-004 C01 a C04)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Dieta e alergias' }).click();
    await page.getByRole('link', { name: 'Alterar: Dieta' }).click();
    await page.getByRole('radio', { name: /^Vegetariana/ }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('region', { name: 'Dieta' })).toContainText('Vegetariana');
    await page.getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
    await page.getByRole('checkbox', { name: 'Amendoim' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('region', { name: 'Alergias e intolerâncias' })).toContainText('Alergia a amendoim');
    await openMenu(page);
    await generate(page);
    // The new menu replaces the old draft a few seconds after "Gerar"; the journey reads the week until it does.
    await expect.poll(async () => {
      const week = await recipesOfTheWeek(page);
      return { chicken: week.includes('Frango grelhado'), peanut: week.includes('Pasta de amendoim'), rice: week.includes('Arroz branco') };
    }, { timeout: 60_000 }).toEqual({ chicken: false, peanut: false, rice: true });
    await openWarnings(page);
    await expect(notice(page, 'Poucas receitas compatíveis com as restrições da família').filter({ hasText: 'Mais limitaram:' })).toContainText(/Mais limitaram: .*amendoim/);
    await adjust(page, 'Lanche da tarde');
    const dish = main(page).getByRole('heading', { level: 2 });
    const before = await dish.innerText();
    expect(before).not.toBe('Pasta de amendoim');
    await pick(page, 'Pasta de amendoim');
    const confirm = page.getByRole('alertdialog');
    // With one item picked, the warning says the reason and not the name of the item.
    await expect(confirm).toContainText(`Contém amendoim: atenção à alergia a amendoim de ${NAME}`);
    await expect(confirm.getByRole('button', { name: 'Usar mesmo assim' })).toBeVisible();
    await confirm.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Adicionar ao lanche da tarde' })).toBeVisible();
    // Cancelling leaves the search open; giving it up leaves the dish as it was.
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await page.getByRole('alertdialog', { name: 'Descartar 1 item escolhido?' }).getByRole('button', { name: 'Descartar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
    await expect(dish).toHaveText(before);
  });
});
