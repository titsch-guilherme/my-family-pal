// Journey 05 — Diet and allergies of a member (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, opens "Dieta e alergias", walks the diets, logs a food that does
// not fit the diet, marks an intolerance and an allergy, and then sees the warnings on a base item, on its family copy, on a recipe and their absence on a food
// without allergen data. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-DIARIO-003 · C07 Alimento que não combina com a dieta
//   RF-ALI-DIARIO-017 · C03 Itens com restrição; C04 Cancelar o aviso
//   RF-ALI-RESTRICAO-001 · C01 Escolher uma dieta; C02 Uma dieta por vez; C03 Sem dieta
//   RF-ALI-RESTRICAO-002 · C01 Marcar alergias; C02 Salvar só quando muda; C03 Aviso de saúde
//   RF-ALI-RESTRICAO-005 · C01 Detalhe do alimento; C02 Receita; C03 Alimento sem informação
//   RF-ALI-RESTRICAO-006 · C01 Marcar depois de cadastrar; C02 Alimento do catálogo base
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const NAME = 'Marina Teste';
const MILK_WARNING = `Contém leite: atenção à intolerância à lactose de ${NAME}`;
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const diet = (page) => page.getByRole('region', { name: 'Dieta' });
const allergies = (page) => page.getByRole('region', { name: 'Alergias e intolerâncias' });

const chooseDiet = async (page, label) => {
  await diet(page).getByRole('link', { name: 'Alterar: Dieta' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dieta' })).toBeVisible();
  await page.getByRole('radio', { name: new RegExp(`^${label}`) }).check();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dieta e alergias' })).toBeVisible();
};

const openRestrictions = async (page) => {
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await main(page).getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Dieta e alergias' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dieta e alergias' })).toBeVisible();
};

const openFoods = async (page) => {
  await nav(page).getByRole('link', { name: 'Alimentos' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
};

test('[RF-ALI-DIARIO-003][RF-ALI-DIARIO-017][RF-ALI-RESTRICAO-001][RF-ALI-RESTRICAO-002][RF-ALI-RESTRICAO-005][RF-ALI-RESTRICAO-006] 05 dieta e alergias', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e abre Dieta e alergias pelo diário', async () => {
    const account = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await openRestrictions(page);
  });

  await test.step('a primeira vez avisa que os avisos dependem dos dados e não substituem orientação médica (RESTRICAO-002 C03)', async () => {
    await expect(main(page).getByRole('status').filter({ hasText: 'Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.' })).toBeVisible();
    await expect(diet(page)).toContainText('Sem dieta específica');
  });

  await test.step('escolher Vegetariana; depois Vegana desmarca Vegetariana; Sem dieta específica volta ao início (RESTRICAO-001 C01, C02 e C03)', async () => {
    await chooseDiet(page, 'Vegetariana');
    await expect(diet(page)).toContainText('Vegetariana');
    await diet(page).getByRole('link', { name: 'Alterar: Dieta' }).click();
    await expect(page.getByRole('radio', { name: /^Vegetariana/ })).toBeChecked();
    await page.getByRole('radio', { name: /^Vegana/ }).check();
    await expect(page.getByRole('radio', { name: /^Vegetariana/ })).not.toBeChecked();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(diet(page)).toContainText('Vegana');
    await expect(diet(page)).not.toContainText('Vegetariana');
    await chooseDiet(page, 'Sem dieta específica');
    await expect(diet(page)).toContainText('Sem dieta específica');
  });

  await test.step('vegetariana e sem alergia, registrar frango avisa da dieta e pergunta; "Registrar" registra mesmo assim (DIARIO-003 C07)', async () => {
    const CHICKEN = 'Frango, peito, sem pele, sem osso, só a carne, grelhado';
    await chooseDiet(page, 'Vegetariana');
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    const logged = main(page).getByRole('article', { name: 'Almoço' }).getByRole('button', { name: `${CHICKEN}, 100 g` });
    await main(page).getByRole('article', { name: 'Almoço' }).getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill('peito de frango grelhado');
    await main(page).getByRole('button', { name: new RegExp(`^${CHICKEN} `) }).first().click();
    await page.getByLabel('Quanto?').fill('100');
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    await page.getByRole('button', { name: 'Registrar' }).click();
    const warning = page.getByRole('alertdialog', { name: `Não combina com a dieta vegetariana de ${NAME}` });
    await expect(warning).toContainText('O aviso não impede: registrar mesmo assim?');
    await expect(page.getByRole('status').filter({ hasText: `${CHICKEN} registrado` })).toHaveCount(0);
    await warning.getByRole('button', { name: 'Registrar' }).click();
    await expect(page.getByRole('status').filter({ hasText: `${CHICKEN} registrado no almoço.` })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(logged).toHaveCount(1);
    // The next steps are about allergies alone.
    await openRestrictions(page);
    await chooseDiet(page, 'Sem dieta específica');
  });

  await test.step('sem mudança o Salvar fica desativado; intolerância à lactose e alergia a amendoim ficam nas restrições (RESTRICAO-002 C02 e C01)', async () => {
    await allergies(page).getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
    const save = page.getByRole('button', { name: 'Salvar' });
    await expect(save).toBeDisabled();
    await page.getByRole('checkbox', { name: 'Intolerância à lactose' }).check();
    await expect(save).toBeEnabled();
    await page.getByRole('checkbox', { name: 'Intolerância à lactose' }).uncheck();
    await expect(save).toBeDisabled();
    await page.getByRole('checkbox', { name: 'Intolerância à lactose' }).check();
    await page.getByRole('checkbox', { name: 'Amendoim' }).check();
    await save.click();
    await expect(page.getByRole('status').filter({ hasText: 'Restrições salvas.' })).toBeVisible();
    await expect(allergies(page)).toContainText('Intolerância à lactose');
    await expect(allergies(page)).toContainText('Alergia a amendoim');
  });

  await test.step('o item do catálogo base com leite avisa da intolerância; a cópia da família leva os alérgenos (RESTRICAO-005 C01, RESTRICAO-006 C02)', async () => {
    await openFoods(page);
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill('iogurte natural desnatado');
    await main(page).locator('a[href$="/foods/usda-2647437"]').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Iogurte, natural, desnatado' })).toBeVisible();
    await expect(main(page)).toContainText(MILK_WARNING);
    await page.getByRole('button', { name: 'Adicionar ao catálogo da família' }).click();
    await expect(page.getByText('Da família (1)')).toBeVisible();
    await main(page).getByRole('link', { name: /^Iogurte, natural, desnatado / }).first().click();
    await expect(main(page)).toContainText(`cadastrado por ${NAME}`);
    await expect(main(page)).toContainText('Contém leite');
    await expect(main(page)).toContainText(/Calorias\s*50 kcal/);
    await expect(main(page)).toContainText(MILK_WARNING);
  });

  await test.step('alimento da família sem alérgenos informados: diz isso e não avisa (RESTRICAO-005 C03)', async () => {
    await page.goto(page.url().replace(/(\/app\/).*$/, '$1foods/new'));
    await page.getByLabel('Nome', { exact: true }).fill('Pão da padaria');
    for (const [label, amount] of [['Calorias', 260], ['Carboidrato', 50], ['Proteína', 8], ['Gordura', 3]]) await page.getByLabel(label, { exact: true }).fill(String(amount));
    await page.getByRole('button', { name: 'Salvar' }).click();
    await main(page).getByRole('link', { name: /^Pão da padaria / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Pão da padaria' })).toBeVisible();
    await expect(main(page)).toContainText('Alérgenos não informados');
    await expect(main(page)).not.toContainText('atenção à');
  });

  await test.step('marcar Trigo e Ovo depois de cadastrar: o alimento guarda os dois (RESTRICAO-006 C01)', async () => {
    const openAllergens = async () => {
      await page.getByRole('button', { name: 'Mais ações' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Alérgenos e dietas' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Alérgenos e dietas' })).toBeVisible();
    };
    await openAllergens();
    for (const name of ['Trigo', 'Ovo']) await page.getByRole('checkbox', { name, exact: true }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Alérgenos e dietas salvos.' })).toBeVisible();
    await expect(main(page)).not.toContainText('Alérgenos não informados');
    for (const text of [/Contém trigo/i, /Contém ovo/i]) await expect(main(page)).toContainText(text);
    // Read again from the service, not from what the screen kept.
    await page.reload();
    await openAllergens();
    for (const name of ['Trigo', 'Ovo']) await expect(page.getByRole('checkbox', { name, exact: true })).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Leite', exact: true })).not.toBeChecked();
  });

  await test.step('receita com o iogurte avisa com o ingrediente e o membro (RESTRICAO-005 C02)', async () => {
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Vitamina de iogurte');
    await page.getByRole('checkbox', { name: 'Lanches' }).check();
    await page.getByLabel('Rende (porções)').fill('2');
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill('iogurte natural desnatado');
    await page.getByRole('button', { name: /^Iogurte, natural, desnatado Da família/ }).first().click();
    await page.getByLabel('Quanto?').fill('200');
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
    await page.getByRole('button', { name: 'Salvar receita' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Receita salva.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await main(page).getByRole('link', { name: /^Vitamina de iogurte / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Vitamina de iogurte' })).toBeVisible();
    await expect(main(page)).toContainText(`Contém leite (iogurte, natural, desnatado): atenção à intolerância à lactose de ${NAME}.`);
  });

  await test.step('vários itens, dois com leite: um aviso só; "Cancelar" não grava e mantém as escolhas; "Registrar" grava os três (DIARIO-017 C03 e C04)', async () => {
    const YOGURT = 'Iogurte, natural, desnatado';
    const SMOOTHIE = 'Vitamina de iogurte';
    const BREAD = 'Pão da padaria';
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    const breakfast = main(page).getByRole('article', { name: 'Café da manhã' });
    await breakfast.getByRole('link', { name: 'Adicionar' }).click();
    for (const [query, name] of [['iogurte natural desnatado', YOGURT], [SMOOTHIE, SMOOTHIE], [BREAD, BREAD]]) {
      await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(query);
      await main(page).getByRole('button', { name: `Escolher ${name}` }).first().click();
    }
    await page.getByRole('tab', { name: 'Escolhidos (3)' }).click();
    const lines = main(page).locator('.mfp-food-item');
    const chosen = await lines.allInnerTexts();
    expect(chosen).toHaveLength(3);
    const log = page.getByRole('button', { name: 'Registrar 3 itens' });
    await log.click();
    const warning = page.getByRole('alertdialog', { name: 'Atenção a 2 itens' });
    await expect(warning.getByRole('listitem')).toHaveCount(2);
    for (const name of [YOGURT, SMOOTHIE]) await expect(warning.getByRole('listitem').filter({ hasText: name })).toContainText(MILK_WARNING);
    await expect(warning).toContainText('O aviso não impede: registrar os 3 itens mesmo assim?');
    await warning.getByRole('button', { name: 'Cancelar' }).click();
    await expect(warning).toBeHidden();
    expect(await lines.allInnerTexts()).toEqual(chosen);
    await log.click();
    await warning.getByRole('button', { name: 'Registrar' }).click();
    await expect(page.getByRole('status').filter({ hasText: '3 itens registrados no café da manhã.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    // Once each: what was cancelled was not logged.
    for (const name of [YOGURT, SMOOTHIE, BREAD]) await expect(breakfast.getByRole('button', { name: new RegExp(`^${name}, `) })).toHaveCount(1);
  });
});
