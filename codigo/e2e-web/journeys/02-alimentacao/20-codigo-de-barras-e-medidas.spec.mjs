// Journey 20 — Barcode, measures and nutrients of a food (module 02, nutrition). Black box against the real dev
// environment (ADR-0066): an empty test account creates its family, types barcodes from the catalog and from the diary,
// registers the product that was not found, logs foods by their own measures and several at once, marks a favorite and
// allergens and changes the units. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-001  · C04 Favoritos primeiro no Adicionar alimento
//   RF-ALI-ALIMENTO-002  · C02 Código digitado; C04 Código inválido
//   RF-ALI-ALIMENTO-008  · C01 Código desconhecido
//   RF-ALI-ALIMENTO-010  · C01 Escolher a medida; C02 Medida de volume do catálogo
//   RF-ALI-ALIMENTO-011  · C02 Unidade imperial
//   RF-ALI-ALIMENTO-013  · C01 Detalhe com nutrientes
//   RF-ALI-ALIMENTO-014  · C02 Alimento sem calorias de macros
//   RF-ALI-DIARIO-003    · C01 Registro com a medida do alimento; C04 Cadastrar a partir da busca
//   RF-ALI-DIARIO-004    · C03 Digitar o código; C04 Produto não encontrado
//   RF-ALI-DIARIO-012    · C02 Nutriente com dado parcial
//   RF-ALI-DIARIO-015    · C02 Lanche da noite desligado
//   RF-ALI-DIARIO-017    · C01 Juntar e registrar; C02 Desistir
import { expect, test, tick, watchCommands } from '../../support/journey.mjs';
import { escape, fillFood, main, nav, newFood, notice, openSection, startFamily } from '../../support/nutrition.mjs';

const BREAD = 'Pão italiano da casa';
const BUTTER = 'Manteiga da casa';
const SAUCE = 'Molho de tomate da casa';
const SOUP = 'Sopa de legumes do jantar';
const WATER = 'Água com gás';
const YOGURT = 'Granola da casa';
// Codes only this family knows; the family's own foods come before any catalog.
const YOGURT_CODE = '7890000000024';
const UNKNOWN_CODE = '7890000000017';

const code = (page) => page.getByLabel('Código de barras');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar alimento ou receita' });
const meal = (page, name) => main(page).getByRole('article', { name });
const calories = (page) => page.getByRole('region', { name: 'Calorias' });
const measure = (page) => page.getByRole('combobox', { name: 'Medida' });
const value = (region, term) => region.getByRole('term').filter({ hasText: new RegExp(`^${term}$`) }).locator('xpath=following-sibling::*[1]');

const typeCode = async (page, digits) => {
  await code(page).fill(digits);
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
};

const openAdd = async (page, mealName) => {
  await openSection(page, 'Diário');
  await meal(page, mealName).getByRole('link', { name: 'Adicionar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Adicionar alimento' })).toBeVisible();
};

/** Opens "Quanto?" of a food found by its name. */
const howMuch = async (page, name) => {
  await search(page).fill(name);
  await main(page).getByRole('button', { name: new RegExp(`^${escape(name)} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const openFood = async (page, name) => {
  await openSection(page, 'Alimentos');
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('link', { name: new RegExp(`^${escape(name)} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

test('[RF-ALI-ALIMENTO-001][RF-ALI-ALIMENTO-002][RF-ALI-ALIMENTO-008][RF-ALI-ALIMENTO-010][RF-ALI-ALIMENTO-011][RF-ALI-ALIMENTO-013][RF-ALI-ALIMENTO-014][RF-ALI-DIARIO-003][RF-ALI-DIARIO-004][RF-ALI-DIARIO-012][RF-ALI-DIARIO-015][RF-ALI-DIARIO-017] 20 código de barras e medidas', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; cria a família e cadastra os alimentos da casa', async () => {
    await startFamily(page, env, await accounts.create('Marina Teste'));
    await newFood(page, { name: BREAD, serving: { amount: 32, name: 'fatia' }, values: { Calorias: 80, Carboidrato: 16, Proteína: 3, Gordura: 1 } });
    await newFood(page, { name: BUTTER, values: { Carboidrato: 0, Proteína: 1, Gordura: 80, 'Sódio (opcional)': 600 } });
    await newFood(page, { name: SAUCE, liquid: true, values: { Carboidrato: 8, Proteína: 1, Gordura: 0 } });
    await newFood(page, { name: WATER, liquid: true, values: { Calorias: 0, Carboidrato: 0, Proteína: 0, Gordura: 0 } });
  });

  await test.step('código com letras ou fora de 8 a 14 dígitos: a mensagem, e nada é buscado (ALIMENTO-002 C04)', async () => {
    await openSection(page, 'Alimentos');
    await main(page).getByRole('button', { name: 'Ler código de barras' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Digitar o código' })).toBeVisible();
    const lookups = [];
    page.on('request', (r) => { if (/LookupFoodByBarcode/.test(r.url())) lookups.push(r.url()); });
    for (const wrong of ['7890ABC00017', '1234567', '123456789012345']) {
      await typeCode(page, wrong);
      await expect(main(page).getByText('O código de barras tem de 8 a 14 números.')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1, name: 'Digitar o código' })).toBeVisible();
    }
    expect(lookups).toEqual([]);
  });

  await test.step('código desconhecido: "Não encontramos o código", e o cadastro abre com ele preenchido (ALIMENTO-008 C01)', async () => {
    await typeCode(page, YOGURT_CODE);
    await expect(page.getByRole('heading', { name: `Não encontramos o código ${YOGURT_CODE}` })).toBeVisible();
    await main(page).getByRole('button', { name: 'Cadastrar com este código' }).click();
    await expect(code(page)).toHaveValue(YOGURT_CODE);
    await fillFood(page, { name: YOGURT, values: { Carboidrato: 60, Proteína: 10, Gordura: 8, 'Fibras (opcional)': 7, 'Açúcares (opcional)': 12 } });
  });

  await test.step('o mesmo código digitado agora abre o alimento (ALIMENTO-002 C02)', async () => {
    await openSection(page, 'Alimentos');
    await main(page).getByRole('button', { name: 'Ler código de barras' }).click();
    await typeCode(page, YOGURT_CODE);
    await expect(page.getByRole('heading', { level: 1, name: YOGURT })).toBeVisible();
    await expect(main(page)).toContainText(YOGURT_CODE);
  });

  await test.step('detalhe com nutrientes: fibras e açúcares logo abaixo do carboidrato; sem macros, sem distribuição (ALIMENTO-013 C01, ALIMENTO-014 C02)', async () => {
    const facts = page.getByRole('region', { name: 'Informação nutricional (por 100 g)' });
    await expect(value(facts, 'Fibras')).toHaveText('7 g');
    await expect(value(facts, 'Açúcares')).toHaveText('12 g');
    await expect(facts.getByRole('term')).toContainText(['Calorias', 'Carboidrato', 'Fibras', 'Açúcares', 'Proteína', 'Gordura']);
    // The unsaturated and saturated fat come from the base catalog: the form of the family has no such fields.
    await openSection(page, 'Alimentos');
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill('pão italiano');
    await main(page).getByRole('link', { name: /^Pão, italiano / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Pão, italiano' })).toBeVisible();
    await expect(facts.getByRole('term')).toContainText(['Carboidrato', 'Fibras', 'Açúcares', 'Proteína', 'Gordura', 'Saturada', 'Insaturada', 'Sódio']);
    await openFood(page, WATER);
    await expect(calories(page)).toContainText(/0\s*kcal/);
    await expect(page.getByRole('img', { name: /das calorias$/ })).toHaveCount(0);
  });

  await test.step('registrar pelo código: digitar abre "Quanto?" do produto na refeição escolhida (DIARIO-004 C03)', async () => {
    await openAdd(page, 'Lanche da tarde');
    await main(page).getByRole('button', { name: 'Código de barras' }).click();
    await typeCode(page, YOGURT_CODE);
    await expect(page.getByRole('heading', { level: 1, name: YOGURT })).toBeVisible();
    await expect(main(page)).toContainText('Lanche da tarde');
    await page.getByLabel('Quanto?').fill('50');
    await page.getByRole('button', { name: 'Registrar' }).click();
    await expect(notice(page, `${YOGURT} registrado no lanche da tarde.`)).toBeVisible();
  });

  await test.step('produto que não existe: cadastrar com o código e voltar para registrar na mesma refeição (DIARIO-004 C04)', async () => {
    await main(page).getByRole('button', { name: 'Código de barras' }).click();
    await typeCode(page, UNKNOWN_CODE);
    await expect(page.getByRole('heading', { name: `Não encontramos o código ${UNKNOWN_CODE}` })).toBeVisible();
    await main(page).getByRole('button', { name: 'Cadastrar com este código' }).click();
    await expect(code(page)).toHaveValue(UNKNOWN_CODE);
    await fillFood(page, { name: 'Suco de caixinha', liquid: true, values: { Carboidrato: 11, Proteína: 0, Gordura: 0 } });
    await expect(page.getByRole('heading', { level: 1, name: 'Suco de caixinha' })).toBeVisible();
    await page.getByLabel('Quanto?').fill('200');
    await page.getByRole('button', { name: 'Registrar' }).click();
    await expect(notice(page, 'Suco de caixinha registrado no lanche da tarde.')).toBeVisible();
    await openSection(page, 'Diário');
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: 'Suco de caixinha, 200 mL, 88 kcal' })).toBeVisible();
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: new RegExp(`^${YOGURT}, 50 g, 176 kcal$`) })).toBeVisible();
  });

  await test.step('as medidas do pão, com a porção dele marcada; 2 fatias dão 64 g e as calorias acompanham a quantidade (ALIMENTO-010 C01, DIARIO-003 C01)', async () => {
    await main(page).getByRole('button', { name: 'Adicionar', exact: true }).click();
    const now = page.getByRole('dialog', { name: 'Adicionar em' });
    // The night snack is there without a menu that uses it (DIARIO-015 C02).
    await expect(now.getByRole('button', { name: /^Lanche da noite/ })).toBeVisible();
    const current = (await now.getByRole('button').filter({ hasText: 'Agora' }).innerText()).split('\n')[0];
    await now.getByRole('button').filter({ hasText: 'Agora' }).click();
    await expect(page.getByRole('combobox', { name: 'Refeição' }).locator('option:checked')).toHaveText(current);
    await howMuch(page, BREAD);
    await expect(measure(page).locator('option:checked')).toHaveText('fatia (32 g)');
    await expect(measure(page).getByRole('option', { name: 'gramas' })).toHaveCount(1);
    await page.getByLabel('Quanto?').fill('1');
    await expect(calories(page)).toContainText(/80\s*kcal/);
    await page.getByLabel('Quanto?').fill('2');
    await expect(calories(page)).toContainText('64 g');
    await expect(calories(page)).toContainText(/160\s*kcal/);
    await page.getByRole('button', { name: 'Registrar' }).click();
    await expect(notice(page, `${BREAD} registrado`)).toBeVisible();
    await openSection(page, 'Diário');
    await expect(meal(page, current).getByRole('button', { name: new RegExp(`^${BREAD}, 2 fatias?.*, 160 kcal$`) })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Resumo do dia' })).toContainText(/424/);
  });

  await test.step('"Cadastrar" na busca do diário: o alimento salvo volta à busca, na mesma refeição (DIARIO-003 C04)', async () => {
    await openAdd(page, 'Jantar');
    await search(page).fill(SOUP);
    await main(page).getByRole('button', { name: 'Cadastrar', exact: true }).first().click();
    await page.getByRole('dialog', { name: 'Cadastrar o quê?' }).getByRole('button', { name: /^Novo alimento/ }).click();
    await fillFood(page, { name: SOUP, values: { Carboidrato: 6, Proteína: 3, Gordura: 1 } });
    await expect(page.getByRole('heading', { level: 1, name: 'Adicionar alimento' })).toBeVisible();
    await expect(search(page)).toHaveValue(SOUP);
    await expect(page.getByRole('combobox', { name: 'Refeição' }).locator('option:checked')).toHaveText('Jantar');
    await howMuch(page, SOUP);
    await page.getByRole('button', { name: 'Voltar' }).click();
  });

  await test.step('líquido em colher de sopa: 2 colheres de 15 mL são 30 mL (ALIMENTO-010 C02)', async () => {
    await openAdd(page, 'Almoço');
    await howMuch(page, SAUCE);
    await measure(page).selectOption({ label: 'colher de sopa (15 mL)' });
    await page.getByLabel('Quanto?').fill('2');
    await expect(calories(page)).toContainText('30 mL');
    await expect(calories(page)).toContainText(/11\s*kcal/);
    await page.getByRole('button', { name: 'Voltar' }).click();
  });

  await test.step('juntar dois itens, ajustar a manteiga e registrar os dois de uma vez; desistir pergunta antes (DIARIO-017 C01 e C02)', async () => {
    await openAdd(page, 'Café da manhã');
    for (const name of [BREAD, BUTTER]) {
      await search(page).fill(name);
      await main(page).getByRole('button', { name: `Escolher ${name}` }).click();
    }
    await expect(page.getByRole('tab', { name: 'Escolhidos (2)' })).toBeVisible();
    await page.getByRole('button', { name: 'Voltar' }).click();
    const leave = page.getByRole('alertdialog', { name: 'Descartar 2 itens escolhidos?' });
    await leave.getByRole('button', { name: 'Continuar escolhendo' }).click();
    await page.getByRole('tab', { name: 'Escolhidos (2)' }).click();
    await main(page).getByRole('button', { name: new RegExp(`^${BUTTER} `) }).click();
    await page.getByLabel('Quanto?').fill('5');
    await page.getByRole('button', { name: 'Escolher', exact: true }).click();
    await page.getByRole('tab', { name: 'Escolhidos (2)' }).click();
    await page.getByRole('button', { name: 'Registrar 2 itens' }).click();
    await expect(notice(page, '2 itens registrados no café da manhã.')).toBeVisible();
    await openSection(page, 'Diário');
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: new RegExp(`^${BUTTER}, 5 g, 36 kcal$`) })).toBeVisible();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: new RegExp(`^${BREAD}, 1 fatia.*, 80 kcal$`) })).toBeVisible();
    await openAdd(page, 'Café da manhã');
    for (const name of [BREAD, BUTTER]) {
      await search(page).fill(name);
      await main(page).getByRole('button', { name: `Escolher ${name}` }).click();
    }
    await page.getByRole('button', { name: 'Voltar' }).click();
    await leave.getByRole('button', { name: 'Descartar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: new RegExp(`^${BUTTER}, `) })).toHaveCount(1);
  });

  await test.step('nutrientes do dia: o sódio é parcial, com o número de itens sem o dado (DIARIO-012 C02)', async () => {
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Nutrientes de hoje' }).click();
    // The mark is drawn by the style and read by name, as a screen reader does.
    await expect(main(page)).toMatchAriaSnapshot('- term: "Sódio *"');
    await expect(main(page)).toContainText(/\* Parcial: \d+ itens sem este dado/);
  });

  await test.step('na busca do diário, o favorito vem antes no grupo dele (ALIMENTO-001 C04)', async () => {
    await openAdd(page, 'Jantar');
    const results = main(page).getByRole('button', { name: /^(Escolher) .* da casa$/ });
    await search(page).fill('da casa');
    await expect(results).toHaveText(['', '', '', '']);
    const names = () => results.evaluateAll((buttons) => buttons.map((b) => b.getAttribute('aria-label')));
    expect((await names()).at(-1)).toBe(`Escolher ${BREAD}`);
    await howMuch(page, BREAD);
    await page.getByRole('button', { name: 'Marcar como favorito' }).click();
    await expect(page.getByRole('button', { name: 'Tirar dos favoritos' })).toBeVisible();
    await page.getByRole('button', { name: 'Voltar' }).click();
    await search(page).fill('da casa');
    await expect.poll(async () => (await names())[0]).toBe(`Escolher ${BREAD}`);
  });

  // DIARIO-015 C03 asks for the quick log on the date of the diary, which the app does not open yet (DIV-1953).
  await test.step('exercício no botão Adicionar abre os treinos dela', async () => {
    await openSection(page, 'Diário');
    await main(page).getByRole('button', { name: 'Adicionar', exact: true }).click();
    await page.getByRole('dialog', { name: 'Adicionar em' }).getByRole('button', { name: /^Exercício/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Treinos' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
  });

  await test.step('com as unidades imperiais, o líquido aparece em fl oz (ALIMENTO-011 C02)', async () => {
    const commands = watchCommands(page);
    await page.goto(`${env.appUrl}family/preferences`);
    await main(page).getByRole('button', { name: /^Unidades/ }).click();
    await tick(page.getByRole('radio', { name: /^Imperial/ }));
    await commands.settled();
    await page.getByRole('dialog', { name: 'Unidades' }).getByRole('button', { name: 'Fechar' }).click();
    await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await openSection(page, 'Diário');
    // 200 mL are 6.8 fl oz.
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: 'Suco de caixinha, 6,8 fl oz, 88 kcal' })).toBeVisible();
  });
});
