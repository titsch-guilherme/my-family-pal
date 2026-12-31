// Journey 07 — Recipes and the menu in the diary, the meal detail and a dependent's diary (module 02, nutrition). Black
// box against the real dev environment (ADR-0066): an empty test account creates its family with a dependent, registers
// a few recipes, records a recipe in the diary, sets its own target, approves the menu of the week, records what was
// planned, opens the meal detail and then records for the dependent. Nothing is mocked.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-DIARIO-005 · C01 Registrar porções de uma receita; C02 Receita na lista de busca, com adição rápida; C03 A receita muda depois
//   RF-ALI-DIARIO-006 · C01 Comi o planejado; C02 Comi diferente; C03 Sem cardápio para a refeição; C04 Membro sem meta
//   RF-ALI-DIARIO-011 · C01 Responsável registra para o dependente
//   RF-ALI-DIARIO-016 · C01 Refeição abaixo da faixa; C02 Ajustar a refeição; C03 Sem meta de calorias
//   RF-ALI-MACRO-002  · C01 Responsável define a meta
// The range per meal needs a target in calories (RN-ALI-DIARIO-004), so the person's target has the three macros.
// Out of this list: cases with a second adult or a dependent with an account stay for a journey with two accounts.
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const NAME = 'Marina Teste';
const DEPENDENT = 'Lia';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const meal = (page, name) => main(page).getByRole('article', { name });
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

const whose = (page, name) => main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name });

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

const itemMenu = async (page, item, action) => {
  await main(page).getByRole('button', { name: item }).click();
  await page.getByRole('dialog').getByRole('button', { name: action }).click();
};

const CHICKEN = 'Frango, peito, sem pele, sem osso, só a carne, grelhado';

test('[RF-ALI-DIARIO-005][RF-ALI-DIARIO-006][RF-ALI-DIARIO-011][RF-ALI-DIARIO-016][RF-ALI-MACRO-002] 07 receita no diário e dependente', async ({ page, env, accounts }) => {
  test.setTimeout(480_000);

  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e acrescenta a dependente Lia', async () => {
    const account = await accounts.create(NAME);
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await nav(page).getByRole('link', { name: 'Família' }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill(DEPENDENT);
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText(`Perfil de ${DEPENDENT} criado.`)).toBeVisible();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
  });

  await test.step('a família cadastra três receitas', async () => {
    await newRecipe(page, { name: 'Banana amassada', category: 'Café da manhã', query: 'banana', food: 'Bananas, cruas', grams: 240 });
    await newRecipe(page, { name: 'Frango grelhado', category: 'Almoço e jantar', query: 'peito de frango grelhado', food: CHICKEN, grams: 300 });
    await newRecipe(page, { name: 'Iogurte com aveia', category: 'Lanches', query: 'iogurte natural desnatado', food: 'Iogurte, natural, desnatado', grams: 300 });
  });

  await test.step('a receita aparece na busca com o selo Receita e 1 porção; o "+" a escolhe com 1 porção; o nome abre as porções (DIARIO-005 C02)', async () => {
    await openDiary(page);
    await meal(page, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill('frango');
    const recipe = main(page).getByRole('button', { name: /^Frango grelhado 1 porção · 227 kcal Receita/ });
    await expect(recipe).toBeVisible();
    await main(page).getByRole('button', { name: 'Escolher Frango grelhado' }).click();
    await page.getByRole('tab', { name: 'Escolhidos (1)' }).click();
    await expect(main(page).getByRole('button', { name: /^Frango grelhado 1 porção · 227 kcal Receita/ })).toBeVisible();
    await expect(main(page)).toContainText('Escolhido: 1 item · 227 kcal. A quantidade e a medida podem ser ajustadas antes de registrar.');
    await expect(main(page).getByRole('button', { name: 'Registrar 1 item', exact: true })).toBeVisible();
    await main(page).getByRole('button', { name: 'Tirar Frango grelhado dos escolhidos' }).click();
    await page.getByRole('tab', { name: 'Recentes' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill('frango');
    await recipe.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Frango grelhado' })).toBeVisible();
    await expect(page.getByLabel('Quanto?')).toHaveValue('1');
    await expect(page.getByRole('combobox', { name: 'Medida' })).toHaveValue(/.+/);
    await expect(page.getByRole('combobox', { name: 'Medida' }).locator('option:checked')).toHaveText('porção');
  });

  await test.step('1,5 porção da receita entra no almoço com as kcal multiplicadas, no singular (DIARIO-005 C01)', async () => {
    await page.getByLabel('Quanto?').fill('1,5');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('340kcal');
    await page.getByRole('button', { name: 'Registrar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Frango grelhado registrado no almoço.' })).toBeVisible();
    await openDiary(page);
    await expect(meal(page, 'Almoço').getByRole('button', { name: /^Frango grelhado, 1,5 porção, 340 kcal$/ })).toBeVisible();
  });

  await test.step('a receita muda depois: o registro mantém os valores de quando foi feito (DIARIO-005 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Receitas' }).click();
    await main(page).getByRole('link', { name: /^Frango grelhado / }).click();
    await page.getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
    await main(page).getByRole('button', { name: new RegExp(`^${escape(CHICKEN)}`) }).click();
    await page.getByLabel('Quanto?').fill('150');
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Editar receita' })).toBeVisible();
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Frango grelhado' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('113kcal por porção');
    await openDiary(page);
    await expect(meal(page, 'Almoço').getByRole('button', { name: /^Frango grelhado, 1,5 porção, 340 kcal$/ })).toBeVisible();
  });

  await test.step('meta da pessoa: 200 g de carboidrato, 120 g de proteína e 60 g de gordura (1.820 kcal)', async () => {
    await summary(page).getByRole('link', { name: 'Definir meta' }).click();
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('200');
    await page.getByLabel('Proteína').fill('120');
    await page.getByLabel('Gordura').fill('60');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await openDiary(page);
    await expect(summary(page)).toContainText('1.820');
  });

  await test.step('o cardápio desta semana é gerado e aprovado', async () => {
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho');
    await main(page).getByRole('button', { name: 'Aprovar' }).click();
    await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
    await expect(main(page)).not.toContainText('· rascunho');
  });

  await test.step('comi o planejado: a folha Registrar jantar traz a receita marcada com a porção do cardápio; registrar dá ao jantar a receita com a porção do cardápio e a marca "do cardápio"; o lanche da noite, sem cardápio, não oferece (DIARIO-006 C01 e C03)', async () => {
    await openDiary(page);
    const plan = /No cardápio:\s*Frango grelhado\s*· (\d+(,\d+)?) porç(ão|ões) · (\d+) kcal/;
    await expect(meal(page, 'Jantar')).toContainText(plan);
    const [, portion, , word, kcal] = (await meal(page, 'Jantar').innerText()).match(plan);
    expect(portion).not.toBe('1');
    // The plural starts at 2: a fractional portion below it reads "porção", like the scenario's "1,25 porção".
    const noun = Number(portion.replace(',', '.')) < 2 ? 'porção' : 'porções';
    expect(word).toBe(noun.slice(4));
    // "Comi o planejado" opens the sheet "Registrar jantar" with the item checked and the member's portion (DEC-526).
    await meal(page, 'Jantar').getByRole('button', { name: 'Comi o planejado' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar jantar' });
    await expect(sheet.getByRole('checkbox', { name: /Frango grelhado/ })).toBeChecked();
    await expect(sheet.getByLabel('Quantidade')).toHaveValue(portion);
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    await expect(meal(page, 'Jantar').getByRole('button', { name: new RegExp(`^Frango grelhado, ${portion} ${noun} · do cardápio, ${kcal} kcal$`) })).toBeVisible();
    await expect(meal(page, 'Lanche da noite')).not.toContainText('No cardápio:');
    await expect(meal(page, 'Lanche da noite').getByRole('button', { name: 'Comi o planejado' })).toHaveCount(0);
  });

  await test.step('comi diferente: mudar para 1 porção mantém a marca "do cardápio" (DIARIO-006 C02)', async () => {
    await itemMenu(page, /^Frango grelhado, .* · do cardápio/, /^Alterar quantidade/);
    const edit = main(page).getByRole('region', { name: 'Frango grelhado' });
    await edit.getByLabel('Quantidade').fill('1');
    await main(page).getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(meal(page, 'Jantar').getByRole('button', { name: /^Frango grelhado, 1 porção · do cardápio, 113 kcal$/ })).toBeVisible();
  });

  await test.step('detalhe da refeição: itens, total de 340 kcal abaixo da faixa recomendada, distribuição em % e nutrientes somados; "Adicionar à refeição" abre a busca dessa refeição (DIARIO-016 C01 e C02)', async () => {
    await meal(page, 'Almoço').getByRole('link', { name: /^Almoço / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Almoço' })).toBeVisible();
    const total = page.getByRole('region', { name: 'Total da refeição' });
    await expect(total).toContainText('340kcal');
    await expect(total).toContainText(/Recomendado [\d.]+ a [\d.]+ kcal/);
    const [, low] = (await total.innerText()).match(/Recomendado ([\d.]+) a [\d.]+ kcal/);
    expect(Number(low.replace('.', ''))).toBeGreaterThan(340);
    await expect(total).toContainText('Abaixo da faixa');
    await expect(main(page)).toContainText(/Frango grelhado\s*1,5 porção\s*(· )?340 kcal/);
    const split = page.getByRole('region', { name: 'Distribuição das calorias' });
    for (const macro of ['Carboidrato', 'Proteína', 'Gordura']) {
      await expect(split.getByRole('term').filter({ hasText: macro })).toBeVisible();
    }
    await expect(split.getByRole('definition').filter({ hasText: /^\d+%$/ })).toHaveCount(3);
    const nutrients = page.getByRole('region', { name: 'Nutrientes da refeição' });
    await expect(nutrients.getByRole('term').filter({ hasText: /^Calorias$/ }).locator('xpath=following-sibling::dd[1]')).toHaveText('340 kcal');
    // Every food in the recipe has the data, so nothing is marked as partial here.
    await expect(nutrients).not.toContainText(/parcia/i);
    await main(page).getByRole('link', { name: 'Adicionar à refeição' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Adicionar alimento' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Refeição' }).locator('option:checked')).toHaveText('Almoço');
    await expect(page.getByRole('searchbox', { name: 'Buscar alimento ou receita' })).toBeVisible();
  });

  await test.step('diário da Lia: comi o planejado usa 1 porção, porque ela não tem meta; o item fica no diário dela, registrado por quem registrou (DIARIO-006 C04, DIARIO-011 C01)', async () => {
    await openDiary(page);
    await whose(page, DEPENDENT).click();
    await expect(main(page).getByRole('status').filter({ hasText: `Diário da ${DEPENDENT}.` })).toContainText('pode registrar o que ela comeu');
    await expect(meal(page, 'Almoço')).toContainText(/No cardápio:\s*Frango grelhado\s*· 1 porção · 113 kcal/);
    await meal(page, 'Almoço').getByRole('button', { name: 'Comi o planejado' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar almoço' });
    await expect(sheet.getByLabel('Quantidade')).toHaveValue('1');
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    const item = meal(page, 'Almoço').getByRole('button', { name: 'Frango grelhado, 1 porção · do cardápio, 113 kcal' });
    await expect(item).toBeVisible();
    await item.click();
    await page.getByRole('dialog', { name: 'Frango grelhado · 1 porção' }).getByRole('button', { name: /^Alterar quantidade/ }).click();
    await expect(main(page).getByRole('region', { name: 'Frango grelhado' })).toContainText(/Almoço · do cardápio · registrado por você às \d{1,2}:\d{2}/);
    await main(page).getByRole('link', { name: 'Voltar' }).click();
    await whose(page, 'Você').click();
    await expect(meal(page, 'Almoço').getByRole('button', { name: /^Frango grelhado, 1 porção · do cardápio/ })).toHaveCount(0);
    await whose(page, DEPENDENT).click();
    await expect(item).toBeVisible();
  });

  await test.step('detalhe da refeição da Lia, sem meta: total e nutrientes, sem faixa e sem situação (DIARIO-016 C03)', async () => {
    await meal(page, 'Almoço').getByRole('link', { name: /^Almoço / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Almoço' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Total da refeição' })).toContainText('113kcal');
    await expect(page.getByRole('region', { name: 'Nutrientes da refeição' }).getByRole('term').filter({ hasText: /^Calorias/ })).toBeVisible();
    await expect(main(page)).toContainText(/1 porção · do cardápio\s*(· )?113 kcal/);
    await expect(main(page)).not.toContainText(/Recomendado|faixa/);
  });

  await test.step('a meta da Lia: proteína em 30 g, salva por um adulto sem aprovação de ninguém, e fica depois de recarregar (MACRO-002 C01)', async () => {
    await openDiary(page);
    await whose(page, DEPENDENT).click();
    await summary(page).getByRole('link', { name: 'Definir meta' }).click();
    await expect(main(page).getByRole('status').filter({ hasText: `Meta da ${DEPENDENT}.` })).toContainText('Todo adulto da família é responsável por ela.');
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Proteína').fill('30');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    const protein = (p) => p.getByRole('region', { name: 'Meta diária' }).getByRole('term').filter({ hasText: 'Proteína' }).locator('xpath=following-sibling::dd[2]');
    await expect(protein(page)).toHaveText('30 g');
    await expect(main(page)).not.toContainText(/aprova/i);
    await page.reload();
    await expect(protein(page)).toHaveText('30 g');
  });

});
