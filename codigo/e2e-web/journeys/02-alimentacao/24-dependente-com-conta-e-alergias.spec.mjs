// Journey 24 — A dependent with her own account and her allergies (module 02, nutrition). Black box against the real dev
// environment (ADR-0066): Ana creates the family with the dependent Lia, Bruno joins as an adult without the admin role
// and Lia links her own account. Both adults set Lia's allergies, a food with peanut warns before it is logged for her
// and Lia, on her account, reads the recipe and the menu without the actions of an adult and changes her own target.
// Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-002  · C02 Sem permissão
//   RF-ALI-DIARIO-003    · C06 Alimento com restrição do membro
//   RF-ALI-MACRO-002     · C03 Dependente com conta vinculada
//   RF-ALI-RECEITA-002   · C02 Dependente com conta vinculada
//   RF-ALI-RESTRICAO-003 · C01 Responsável define; C02 Outro adulto da família
import { expect, test, tick } from '../../support/journey.mjs';
import { acceptInvite, fillTargets, inviteAdult, main, nav, newFood, newRecipe, notice, openSection, openTargets, shareLink, startFamily } from '../../support/nutrition.mjs';

const SETTLED = { timeout: 20_000 };
const PASTE = 'Pasta de amendoim da casa';
const RECIPE = 'Frango grelhado';
const whose = (page, name) => main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name });
const meal = (page, name) => main(page).getByRole('article', { name });

const openNutrition = (page) => nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();

const openLiaRestrictions = async (page) => {
  await openSection(page, 'Diário');
  await whose(page, 'Lia').click();
  await expect(whose(page, 'Lia')).toBeChecked();
  await main(page).getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Dieta e alergias' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dieta e alergias' })).toBeVisible();
};

const allergies = (page) => main(page).getByRole('region', { name: 'Alergias e intolerâncias' });

const addAllergy = async (page, allergen) => {
  await allergies(page).getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
  await main(page).getByRole('group', { name: 'Alergias', exact: true }).getByRole('checkbox', { name: allergen, exact: true }).check();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(allergies(page)).toContainText(new RegExp(allergen, 'i'));
};

test('[RF-ALI-CARDAPIO-002][RF-ALI-DIARIO-003][RF-ALI-MACRO-002][RF-ALI-RECEITA-002][RF-ALI-RESTRICAO-003] 24 dependente com conta e alergias', async ({ page, env, accounts, browser }) => {
  test.setTimeout(500_000);
  const brunoContext = await browser.newContext({ locale: 'pt-BR' });
  const bruno = await brunoContext.newPage();
  const liaContext = await browser.newContext({ locale: 'pt-BR' });
  const lia = await liaContext.newPage();
  let link = '';

  await test.step('pré-voo: Ana cria a família com a dependente Lia, uma receita e um alimento com amendoim, e convida o Bruno', async () => {
    await startFamily(page, env, await accounts.create('Ana Teste'));
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    link = await shareLink(page, 'Compartilhar convite de vínculo');
    await inviteAdult(page, bruno, env, await accounts.create('Bruno Teste'), 'Bruno');
    await openNutrition(page);
    await newFood(page, { name: PASTE, values: { Carboidrato: 20, Proteína: 25, Gordura: 50 } });
    await main(page).getByRole('link', { name: new RegExp(`^${PASTE} `) }).click();
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Alérgenos e dietas' }).click();
    await page.getByRole('checkbox', { name: 'Amendoim' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: PASTE })).toBeVisible();
    await newRecipe(page, { name: RECIPE, meals: ['Almoço e jantar'], ingredients: [{ query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', amount: 300 }] });
  });

  await test.step('Ana, responsável pela Lia, liga a alergia a amendoim no perfil dela (RESTRICAO-003 C01)', async () => {
    await openLiaRestrictions(page);
    await expect(main(page)).toContainText('Lia');
    await addAllergy(page, 'Amendoim');
  });

  await test.step('Bruno, adulto sem ser administrador, vê a alergia da Lia e acrescenta outra; a Ana vê as duas (RESTRICAO-003 C02)', async () => {
    await openNutrition(bruno);
    await openLiaRestrictions(bruno);
    await expect(allergies(bruno)).toContainText(/amendoim/i, SETTLED);
    await addAllergy(bruno, 'Ovo');
    await expect(allergies(bruno)).toContainText(/amendoim/i);
    await page.reload();
    await expect(allergies(page)).toContainText(/ovo/i, SETTLED);
    await expect(allergies(page)).toContainText(/amendoim/i);
  });

  await test.step('registrar para a Lia um alimento com amendoim avisa e deixa registrar (DIARIO-003 C06)', async () => {
    await openSection(page, 'Diário');
    await whose(page, 'Lia').click();
    await meal(page, 'Lanche da tarde').getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(PASTE);
    await main(page).getByRole('button', { name: new RegExp(`^${PASTE} `) }).first().click();
    const warning = /Contém amendoim: atenção à alergia a amendoim de Lia/;
    await expect(main(page).getByRole('status').filter({ hasText: warning })).toBeVisible();
    await page.getByLabel('Quanto?').fill('10');
    await page.getByRole('button', { name: 'Registrar' }).click();
    const ask = page.getByRole('alertdialog', { name: warning });
    await ask.getByRole('button', { name: 'Registrar' }).click();
    await expect(notice(page, `${PASTE} registrado no lanche da tarde.`)).toBeVisible();
    await openSection(page, 'Diário');
    await whose(page, 'Lia').click();
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: new RegExp(`^${PASTE}, 10 g`) })).toBeVisible(SETTLED);
  });

  await test.step('Lia vincula a conta dela: vê a receita sem editar nem excluir, e o Cardápio sem "Gerar cardápio" (RECEITA-002 C02, CARDAPIO-002 C02)', async () => {
    await acceptInvite(lia, env, await accounts.create('Lia Teste'), link);
    await openNutrition(lia);
    await openSection(lia, 'Receitas');
    await expect(main(lia).getByRole('button', { name: 'Adicionar', exact: true })).toHaveCount(0);
    await main(lia).getByRole('link', { name: new RegExp(`^${RECIPE} `) }).click();
    await expect(lia.getByRole('heading', { level: 1, name: RECIPE })).toBeVisible();
    await lia.getByRole('button', { name: 'Mais ações' }).click();
    const actions = lia.getByRole('dialog', { name: RECIPE });
    await expect(actions.getByRole('button', { name: 'Registrar no diário' })).toBeVisible();
    for (const name of ['Editar', 'Excluir']) await expect(actions.getByRole('button', { name })).toHaveCount(0);
    await actions.getByRole('button', { name: 'Fechar' }).click();
    await openSection(lia, 'Cardápio');
    await expect(lia.getByRole('heading', { name: 'Ainda não há cardápio para esta semana' })).toBeVisible(SETTLED);
    await expect(lia.getByRole('button', { name: 'Gerar cardápio' })).toHaveCount(0);
  });

  await test.step('Lia altera a própria meta, e a Ana vê quem mudou e quando (MACRO-002 C03)', async () => {
    await openTargets(lia);
    await main(lia).getByRole('link', { name: 'Definir em gramas' }).click();
    await fillTargets(lia, { carbs: 200, protein: 60, fat: 50 });
    await expect(page.getByRole('region', { name: 'Resumo do dia' })).toBeVisible();
    await page.reload();
    await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Ajustar meta' }).click(SETTLED);
    const target = page.getByRole('region', { name: 'Meta diária' });
    await expect(target).toContainText('60 g');
    await expect(target).toContainText(/Última alteração: .+ · Lia/);
  });
  await brunoContext.close();
  await liaContext.close();
});
