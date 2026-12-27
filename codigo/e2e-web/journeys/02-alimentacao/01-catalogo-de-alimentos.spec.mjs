// Journey 01 — The family food catalog (module 02, nutrition). Black box against the real dev environment (ADR-0066):
// an empty test account creates its family, searches the base catalog (USDA, names in pt-BR), reads a verified item, adds
// it to the family, registers its own foods (per 100 g, per label serving, a liquid), adds a measure, filters by
// category and deletes a food. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-001 · C01 Busca encontra itens do catálogo base e da família; C02 Busca sem resultado; C03 Busca
//                         curta demais
//   RF-ALI-ALIMENTO-003 · C01 Detalhes
//   RF-ALI-ALIMENTO-004 · C01 Adicionar; C02 Já adicionado; C03 Porção inválida
//   RF-ALI-ALIMENTO-005 · C01 Cadastro válido; C02 Dados obrigatórios ausentes; C03 Valores impossíveis
//   RF-ALI-ALIMENTO-006 · C02 Item do catálogo base
//   RF-ALI-ALIMENTO-007 · C01 Exclusão de alimento sem uso
//   RF-ALI-ALIMENTO-010 · C03 Adicionar uma medida a um alimento da família
//   RF-ALI-ALIMENTO-011 · C01 Cadastrar em mL
//   RF-ALI-ALIMENTO-012 · C01 Escolher a categoria; C02 Filtrar a busca
//   RF-ALI-ALIMENTO-013 · C02 Nutriente não informado; C03 Cadastrar nutrientes opcionais
//   RF-ALI-ALIMENTO-014 · C01 Distribuição no detalhe
//   RF-ALI-ALIMENTO-015 · C01 Item curado do catálogo base; C02 Alimento da família
//   RF-ALI-ALIMENTO-016 · C01 Valores por porção; C02 Cadastro numa página; C03 Porção personalizada sem nome
// The base catalog of dev is the USDA load, named in the language of the app (DEC-346): the journey uses "Iogurte, natural, desnatado" where the scenarios
// speak of "Iogurte natural integral".
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const BASE_ITEM = 'Iogurte, natural, desnatado';
const search = (page) => page.getByRole('searchbox', { name: 'Buscar alimento' });
const result = (page, name) => page.getByRole('main').getByRole('link', { name: new RegExp(`^${name.replace(/[(),.]/g, '\\$&')} `) });
const nutrition = (page) => page.getByRole('region', { name: /^Informação nutricional/ });
const value = (region, term) => region.getByRole('term').filter({ hasText: new RegExp(`^${term}$`) }).locator('xpath=following-sibling::*[1]');
const moreActions = async (page, action) => {
  await page.getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('dialog').getByRole('button', { name: action }).click();
};

const register = async (page, food) => {
  await page.goto(page.url().replace(/(\/app\/).*$/, '$1foods/new'));
  await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeVisible();
  await page.getByLabel('Nome', { exact: true }).fill(food.name);
  if (food.category) await page.getByRole('combobox', { name: 'Categoria' }).selectOption({ label: food.category });
  if (food.serving) {
    await page.getByRole('radio', { name: 'Por porção do rótulo' }).check();
    await page.getByLabel('Porção do rótulo').fill(String(food.serving.grams));
    if (food.serving.name) await page.getByLabel('Nome da porção (opcional)').fill(food.serving.name);
  }
  if (food.liquid) await page.getByRole('radio', { name: 'Líquido (mL)' }).check();
  for (const [label, amount] of Object.entries(food.values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
  await page.getByRole('button', { name: 'Salvar' }).click();
};

const openFood = async (page, name) => {
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Alimentos' }).click();
  await search(page).fill(name);
  await result(page, name).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

test('[RF-ALI-ALIMENTO-001][RF-ALI-ALIMENTO-003][RF-ALI-ALIMENTO-004][RF-ALI-ALIMENTO-005][RF-ALI-ALIMENTO-006][RF-ALI-ALIMENTO-007][RF-ALI-ALIMENTO-010][RF-ALI-ALIMENTO-011][RF-ALI-ALIMENTO-012][RF-ALI-ALIMENTO-013][RF-ALI-ALIMENTO-014][RF-ALI-ALIMENTO-015][RF-ALI-ALIMENTO-016] 01 catálogo de alimentos', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e abre Alimentos', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the food screens ask for the catalog with an empty family and never recover (DIV-186).
    await page.reload();
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Alimentação' }).click();
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Alimentos' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'A família ainda não cadastrou alimentos' })).toBeVisible();
  });

  await test.step('busca com 1 caractere não roda; sem resultado oferece cadastrar (ALIMENTO-001 C03 e C02)', async () => {
    await search(page).fill('y');
    await page.waitForTimeout(1500); // longer than the debounce: a search that ran would have replaced the empty state
    await expect(page.getByRole('heading', { name: 'A família ainda não cadastrou alimentos' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /Iogurte/ })).toHaveCount(0);
    await search(page).fill('xyzw');
    await expect(page.getByRole('heading', { name: 'Nada encontrado para “xyzw”' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('button', { name: 'Cadastrar alimento' })).toBeVisible();
  });

  await test.step('item verificado do catálogo base: selo na busca e no detalhe, valores por 100 g, distribuição e nada de edição (ALIMENTO-015 C01, ALIMENTO-003 C01, ALIMENTO-014 C01, ALIMENTO-013 C02, ALIMENTO-006 C02)', async () => {
    await search(page).fill('iogurte natural desnatado');
    await expect(result(page, BASE_ITEM)).toContainText('Verificado');
    await result(page, BASE_ITEM).click();
    await expect(page.getByRole('heading', { level: 1, name: BASE_ITEM })).toBeVisible();
    await expect(page.getByText('Leite e derivados · catálogo base · Verificado')).toBeVisible();
    const per100 = page.getByRole('region', { name: 'Informação nutricional (por 100 g)' });
    await expect(value(per100, 'Calorias')).toHaveText('50 kcal');
    await expect(value(per100, 'Carboidrato')).toHaveText('8,1 g');
    await expect(value(per100, 'Proteína')).toHaveText('4,2 g');
    await expect(value(per100, 'Gordura')).toHaveText('0,1 g');
    await expect(per100.getByRole('term').filter({ hasText: /^Fibras$/ })).toHaveCount(0);
    const split = page.getByRole('img', { name: /das calorias$/ });
    await expect(split).toHaveAccessibleName('Carboidrato 64%, proteína 34%, gordura 2% das calorias');
    await expect(page.getByRole('status')).toContainText('Alimentos do catálogo base não podem ser alterados.');
    await expect(page.getByRole('button', { name: 'Mais ações' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0);
  });

  await test.step('adicionar à família: volta à lista com a cópia da família; o item base diz que já está lá, sem a ação (ALIMENTO-004 C01 e C02)', async () => {
    await page.getByRole('button', { name: 'Adicionar ao catálogo da família' }).click();
    await expect(page.getByRole('status').filter({ hasText: `${BASE_ITEM} agora é da família.` })).toBeVisible();
    await expect(page.getByText('Da família (1)')).toBeVisible();
    await expect(result(page, BASE_ITEM).first()).toContainText('100 g · 50 kcal');
    await search(page).fill('iogurte natural desnatado');
    // The search now has it among the foods of the family, with the values copied from the base.
    await expect(page.getByText('Da família (1)')).toBeVisible();
    await expect(result(page, BASE_ITEM).first()).toContainText('100 g · 50 kcal');
    // The base item leaves the search once the family has its copy, so its page is opened by address.
    await expect(page.getByRole('main').locator('a[href$="/foods/usda-2647437"]')).toHaveCount(0);
    await page.goto(page.url().replace(/(\/app\/).*$/, '$1foods/usda-2647437'));
    await expect(page.getByRole('heading', { level: 1, name: BASE_ITEM })).toBeVisible();
    await expect(page.getByText('Já está no catálogo da família')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Adicionar ao catálogo da família' })).toHaveCount(0);
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Alimentos' }).click();
    await expect(page.getByText('Da família (1)')).toBeVisible();
  });

  await test.step('cadastro sem nome nem macros mostra os campos com erro e não salva; tudo numa página só (ALIMENTO-005 C02, ALIMENTO-016 C02)', async () => {
    await page.goto(page.url().replace(/(\/app\/).*$/, '$1foods/new'));
    // One page asks for the name, how the values are given and the values, and saves them at once (ALIMENTO-016 C02).
    await expect(page.getByLabel('Nome', { exact: true })).toBeVisible();
    for (const basis of ['Por 100 g', 'Por porção do rótulo', 'Pelos ingredientes']) await expect(page.getByRole('radio', { name: basis })).toBeVisible();
    for (const label of ['Calorias', 'Carboidrato', 'Proteína', 'Gordura']) await expect(page.getByLabel(label, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByLabel('Nome', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('alert').filter({ hasText: 'Digite o nome do alimento, até 80 caracteres.' })).toBeVisible();
    for (const macro of ['Carboidrato', 'Proteína', 'Gordura']) await expect(page.getByLabel(macro, { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeVisible();
  });

  await test.step('macros acima de 100 g a cada 100 g são recusados com o limite (ALIMENTO-005 C03)', async () => {
    await page.getByLabel('Nome', { exact: true }).fill('Pão da padaria da esquina');
    await page.getByLabel('Carboidrato', { exact: true }).fill('80');
    await page.getByLabel('Proteína', { exact: true }).fill('30');
    await page.getByLabel('Gordura', { exact: true }).fill('3');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Proteína, carboidrato e gordura somam no máximo 100 g a cada 100 g.' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeVisible();
  });

  await test.step('cadastro válido sem calorias: o app calcula pelos macros, e a família vem antes do base na busca, sem selo (ALIMENTO-005 C01, ALIMENTO-001 C01, ALIMENTO-015 C02)', async () => {
    await page.getByLabel('Carboidrato', { exact: true }).fill('50');
    await page.getByLabel('Proteína', { exact: true }).fill('8');
    await page.getByRole('combobox', { name: 'Categoria' }).selectOption({ label: 'Pães e panificados' });
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    const own = result(page, 'Pão da padaria da esquina');
    await expect(own).toContainText('100 g · 259 kcal');
    await expect(own).not.toContainText('Verificado');
    await expect(page.getByText('Da família (2)')).toBeVisible();
    await search(page).fill('iogurte natural desnatado');
    const links = page.getByRole('main').getByRole('link', { name: /^Iogurte/ });
    await expect(links.first()).toHaveAttribute('href', /\/app\/foods\/(?!usda-)/);
    await expect(links.nth(1)).toHaveAttribute('href', /\/app\/foods\/usda-/);
  });

  await test.step('sem sódio informado, o detalhe não mostra sódio; uma medida zero ou negativa é recusada e a válida aparece no alimento (ALIMENTO-013 C02, ALIMENTO-004 C03, ALIMENTO-010 C03)', async () => {
    await openFood(page, 'Pão da padaria da esquina');
    await expect(nutrition(page).getByRole('term').filter({ hasText: /^Sódio$/ })).toHaveCount(0);
    await expect(page.getByText('Outros nutrientes não informados.')).toBeVisible();
    await moreActions(page, 'Medidas');
    await expect(page.getByRole('heading', { level: 1, name: 'Medidas' })).toBeVisible();
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'fatia' });
    for (const amount of ['0', '-5']) {
      await page.getByLabel('Equivale a').fill(amount);
      await page.getByRole('button', { name: 'Adicionar medida' }).click();
      await expect(page.getByLabel('Equivale a')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.getByRole('alert').filter({ hasText: 'Use um valor maior que 0.' })).toBeVisible();
      await expect(page.getByRole('list', { name: 'Medidas' })).not.toContainText('fatia');
    }
    await page.getByLabel('Equivale a').fill('40');
    await page.getByRole('button', { name: 'Adicionar medida' }).click();
    await expect(page.getByRole('list', { name: 'Medidas' })).toContainText('fatia');
    await expect(page.getByRole('list', { name: 'Medidas' })).toContainText('40 g');
  });

  await test.step('categoria escolhida no cadastro, nutrientes opcionais e filtro da busca por categoria (ALIMENTO-012 C01 e C02, ALIMENTO-013 C03)', async () => {
    await register(page, { name: 'Filé de frango', category: 'Aves', values: { Carboidrato: 0, Proteína: 23, Gordura: 2, 'Sódio (opcional)': 70 } });
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await openFood(page, 'Filé de frango');
    await expect(page.getByText(/^Aves · cadastrado por/)).toBeVisible();
    await expect(value(nutrition(page), 'Sódio')).toHaveText('70 mg');
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Alimentos' }).click();
    await search(page).fill('filé');
    await page.getByRole('radio', { name: 'Aves' }).check();
    await expect(result(page, 'Filé de frango')).toBeVisible();
    await page.getByRole('radio', { name: 'Pães e panificados' }).check();
    await expect(result(page, 'Filé de frango')).toHaveCount(0);
  });

  await test.step('líquido: valores por 100 mL (ALIMENTO-011 C01)', async () => {
    await register(page, { name: 'Suco de laranja integral', category: 'Bebidas', liquid: true, values: { Carboidrato: 10, Proteína: 0.7, Gordura: 0.2 } });
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await openFood(page, 'Suco de laranja integral');
    await expect(page.getByRole('region', { name: 'Informação nutricional (por 100 mL)' })).toBeVisible();
  });

  await test.step('valores da porção do rótulo viram valores por 100 g, e a porção vira a medida padrão (ALIMENTO-016 C01)', async () => {
    await register(page, { name: 'Biscoito de aveia', serving: { grams: 30, name: '3 biscoitos' }, values: { Calorias: 135, Proteína: 3, Carboidrato: 20, Gordura: 5 } });
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await openFood(page, 'Biscoito de aveia');
    const per100 = page.getByRole('region', { name: 'Informação nutricional (por 100 g)' });
    await expect(value(per100, 'Calorias')).toHaveText('450 kcal');
    await expect(value(per100, 'Proteína')).toHaveText('10 g');
    await expect(value(per100, 'Carboidrato')).toHaveText('66,7 g');
    await expect(value(per100, 'Gordura')).toHaveText('16,7 g');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('3 biscoitos');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('30 g');
  });

  await test.step('porção do rótulo sem nome: salva com a quantidade informada (ALIMENTO-016 C03)', async () => {
    await register(page, { name: 'Biscoito de polvilho', serving: { grams: 40 }, values: { Calorias: 180, Proteína: 1, Carboidrato: 32, Gordura: 5 } });
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await openFood(page, 'Biscoito de polvilho');
    await expect(value(page.getByRole('region', { name: 'Informação nutricional (por 100 g)' }), 'Calorias')).toHaveText('450 kcal');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('40 g');
  });

  await test.step('excluir um alimento sem uso, com confirmação (ALIMENTO-007 C01)', async () => {
    await openFood(page, 'Filé de frango');
    await moreActions(page, 'Excluir');
    const confirm = page.getByRole('alertdialog', { name: 'Excluir “Filé de frango”?' });
    await confirm.getByRole('button', { name: 'Excluir' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    await search(page).fill('filé');
    await expect(page.getByText('Catálogo base')).toBeVisible();
    await expect(result(page, 'Filé de frango')).toHaveCount(0);
  });
});
