// Journey 23 — The planned meals in the diary and the target by calories (module 02, nutrition). Black box against the
// real dev environment (ADR-0066): an empty test account creates its family, reads what the app says without a target,
// calculates one, plans the week, sees tomorrow's meals in the diary, eats something
// else than planned and goes over the target. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-DIARIO-002 · C03 Dia futuro mostra o planejado; C04 Planejado não conta como consumido
//   RF-ALI-DIARIO-006 · C05 Trocar um item; C07 Item com restrição
//   RF-ALI-DIARIO-013 · C02 Lanche da noite desligado
//   RF-ALI-DIARIO-014 · C03 Acima da meta; C05 Resumo compacto ao adicionar
//   RF-ALI-MACRO-004  · C01 Alteração
import { expect, test } from '../../support/journey.mjs';
import { approveMenu, fillTargets, generateMenu, main, newFood, newRecipe, notice, openSection, openTargets, startFamily } from '../../support/nutrition.mjs';

const SETTLED = { timeout: 20_000 };
const CHICKEN = 'Frango grelhado';
const RICE = 'Arroz da casa';
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const meal = (page, name) => main(page).getByRole('article', { name });
const target = (page) => page.getByRole('region', { name: 'Meta diária' });
const coverage = (page) => page.getByRole('region', { name: /^Cobertura das metas hoje$|· hoje$|\d{1,2}$/ }).first();
const field = (page, name) => page.getByRole('textbox', { name, exact: true });
const protein = async (page) => Number((await coverage(page).innerText()).match(/Prot\. (\d+)%/)?.[1]);

/** The birth date of someone who turned `years` a month ago, as the date field takes it. */
const bornYearsAgo = (years) => {
  const day = new Date();
  day.setFullYear(day.getFullYear() - years);
  day.setMonth(day.getMonth() - 1);
  return day.toISOString().slice(0, 10);
};

const quickCalories = async (page, mealName, description, kcal) => {
  await openSection(page, 'Diário');
  await meal(page, mealName).getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('button', { name: 'Calorias rápidas' }).click();
  await page.getByLabel('Descrição (opcional)').fill(description);
  await page.getByLabel('Calorias', { exact: true }).fill(String(kcal));
  await page.getByRole('button', { name: 'Registrar' }).click();
  await expect(notice(page, `${description} registrado`)).toBeVisible();
};

test('[RF-ALI-DIARIO-002][RF-ALI-DIARIO-006][RF-ALI-DIARIO-013][RF-ALI-DIARIO-014][RF-ALI-MACRO-004] 23 planejado no diário e metas', async ({ page, env, accounts }) => {
  test.setTimeout(500_000);
  await test.step('pré-voo: conta de teste vazia; cria a família, um alimento e as receitas', async () => {
    await startFamily(page, env, await accounts.create('Marina Teste'));
    await newFood(page, { name: RICE, serving: { amount: 100, name: 'escumadeira' }, values: { Calorias: 115, Carboidrato: 25, Proteína: 3, Gordura: 0 } });
    await newRecipe(page, { name: 'Banana amassada', meals: ['Café da manhã'], ingredients: [{ query: 'banana', food: 'Bananas, cruas', amount: 240 }] });
    await newRecipe(page, { name: CHICKEN, meals: ['Almoço e jantar'], ingredients: [{ query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', amount: 300 }] });
    await newRecipe(page, { name: 'Iogurte com aveia', meals: ['Lanches'], ingredients: [{ query: 'iogurte natural desnatado', food: 'Iogurte, natural, desnatado', amount: 300 }] });
  });

  await test.step('a meta calculada de 1.800 kcal passa a valer (preparo das seguintes)', async () => {
    await openTargets(page);
    await main(page).getByRole('link', { name: 'Calcular uma sugestão' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calcular meta' })).toBeVisible();
    await field(page, 'Peso atual (kg)').fill('72');
    await field(page, 'Peso alvo (kg)').fill('68');
    await field(page, 'Altura (cm)').fill('165');
    await page.getByRole('combobox', { name: 'Sexo para a equação' }).selectOption('Feminino');
    await field(page, 'Data de nascimento').fill(bornYearsAgo(35));
    await expect(page.getByRole('region', { name: 'Meta sugerida' })).toContainText(/1\.800\s*kcal por dia/, SETTLED);
    await page.getByRole('button', { name: 'Usar esta meta' }).click();
    await expect(target(page)).toContainText('1.800kcal');
  });

  await test.step('sem o lanche da noite no cardápio, ele não tem faixa, e as outras refeições dividem a parte dele (DIARIO-013 C02)', async () => {
    await openSection(page, 'Cardápio');
    await generateMenu(page);
    await approveMenu(page);
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await generateMenu(page);
    await page.reload();
    await openSection(page, 'Diário');
    await expect(meal(page, 'Jantar')).toContainText(/Recomendado/, SETTLED);
    await expect(meal(page, 'Lanche da noite')).not.toContainText('Recomendado');
    // The middle of the four ranges adds up to the whole target, with nothing left for the night snack.
    let middle = 0;
    for (const name of ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar']) {
      const [, from, to] = (await meal(page, name).innerText()).match(/Recomendado:?\s*([\d.]+)\D+([\d.]+)/);
      middle += (Number(from.replace('.', '')) + Number(to.replace('.', ''))) / 2;
    }
    expect(Math.abs(middle - 1800)).toBeLessThanOrEqual(20);
  });

  await test.step('amanhã mostra as refeições do cardápio como planejadas, o estimado contra a meta e nada para adicionar (DIARIO-002 C03)', async () => {
    await main(page).getByRole('button', { name: 'Próximo dia' }).click();
    await expect(notice(page, 'Planejado no cardápio. Consumo estimado se seguir o planejado.')).toBeVisible(SETTLED);
    await expect(meal(page, 'Almoço')).toContainText(new RegExp(`${CHICKEN}\\s*[\\d,]+ porç(ão|ões) · Planejado`));
    await expect(meal(page, 'Jantar')).toContainText(/Planejado/);
    await expect(summary(page)).toContainText('Estimado');
    await expect(summary(page)).toContainText('1.800');
  });

  await test.step('hoje, o jantar planejado não entra no consumido até "Comi o planejado" (DIARIO-002 C04)', async () => {
    await main(page).getByRole('button', { name: 'Hoje', exact: true }).click();
    await expect(meal(page, 'Jantar')).toContainText('No cardápio:', SETTLED);
    await expect(summary(page)).toContainText(/Consumido\s*0(\D|$)/);
  });

  await test.step('com intolerância à lactose, trocar pelo iogurte pergunta antes; "Cancelar" não registra e mantém a troca (DIARIO-006 C07)', async () => {
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Dieta e alergias' }).click();
    await page.getByRole('region', { name: 'Alergias e intolerâncias' }).getByRole('link', { name: 'Alterar: Alergias e intolerâncias' }).click();
    await page.getByRole('checkbox', { name: 'Intolerância à lactose' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(notice(page, 'Restrições salvas.')).toBeVisible();
    await openSection(page, 'Diário');
    await meal(page, 'Jantar').getByRole('button', { name: 'Comi o planejado' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar jantar' });
    await sheet.getByRole('button', { name: `Trocar ${CHICKEN}` }).click();
    const search = page.getByRole('dialog', { name: `Trocar ${CHICKEN}` });
    await search.getByRole('searchbox').fill('Iogurte com aveia');
    await search.getByRole('button', { name: /^Iogurte com aveia / }).click();
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    // The menu has one dish per meal (DEC-2362): alone, it gets the warning of one item.
    const warning = page.getByRole('alertdialog', { name: 'Contém leite: atenção à intolerância à lactose de Marina Teste' });
    await expect(warning).toContainText('Iogurte com aveia está marcado com leite. O aviso não impede: registrar mesmo assim?');
    await warning.getByRole('button', { name: 'Cancelar' }).click();
    await expect(warning).toBeHidden();
    await expect(sheet).toContainText(`No lugar de ${CHICKEN}`);
    await sheet.getByRole('button', { name: 'Fechar' }).click();
    await expect(meal(page, 'Jantar').getByRole('button', { name: 'Comi o planejado' })).toBeVisible();
    await expect(summary(page)).toContainText(/Consumido\s*0(\D|$)/);
  });

  await test.step('trocar o planejado pelo arroz: a quantidade sugerida é a que mais se aproxima das calorias, e pode mudar (DIARIO-006 C05)', async () => {
    await meal(page, 'Jantar').getByRole('button', { name: 'Comi o planejado' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar jantar' });
    const planned = Number((await sheet.getByRole('checkbox', { name: new RegExp(CHICKEN) }).locator('xpath=ancestor::label').innerText()).match(/([\d.]+) kcal/)[1].replace('.', ''));
    await sheet.getByRole('button', { name: `Trocar ${CHICKEN}` }).click();
    const search = page.getByRole('dialog', { name: `Trocar ${CHICKEN}` });
    await search.getByRole('searchbox').fill(RICE);
    await search.getByRole('button', { name: new RegExp(`^${RICE} `) }).click();
    await expect(sheet).toContainText(`No lugar de ${CHICKEN}`);
    await expect(sheet).toContainText('Quantidade sugerida para manter as calorias. Você pode mudar.');
    const spoons = Number((await sheet.getByLabel('Quantidade').inputValue()).replace(',', '.'));
    expect(Math.abs(spoons * 115 - planned)).toBeLessThanOrEqual(115 / 2);
    await sheet.getByLabel('Quantidade').fill('3');
    await expect(sheet).toContainText('345 kcal');
    await sheet.getByRole('button', { name: 'Registrar tudo' }).click();
    await expect(meal(page, 'Jantar').getByRole('button', { name: new RegExp(`^${RICE}, 3 escumadeiras?.*, 345 kcal$`) })).toBeVisible();
    await expect(summary(page)).toContainText(/Consumido\s*345(\D|$)/);
  });

  await test.step('ao adicionar, o resumo compacto diz quanto resta, o consumido e as três barras, sem os números de cada macro (DIARIO-014 C05)', async () => {
    await meal(page, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
    await expect(summary(page)).toContainText(/Restam\s*1\.455\s*kcal/);
    await expect(summary(page)).toContainText('345 de 1.800');
    await expect(summary(page).getByRole('progressbar')).toHaveCount(3);
    await expect(summary(page)).not.toContainText(/\d g\b/);
    await expect(page.getByRole('tab', { name: 'Recentes' })).toBeInViewport();
  });

  await test.step('acima da meta: só "Acima" e "+150 kcal" (DIARIO-014 C03)', async () => {
    await quickCalories(page, 'Almoço', 'Pizza', 1605);
    await openSection(page, 'Diário');
    await expect(summary(page)).toContainText(/Acima\s*\+150\s*kcal/);
    await expect(summary(page)).not.toContainText('Restam');
  });

  await test.step('mudar a meta: o rascunho recalcula a cobertura, e a semana aprovada mantém a dela (MACRO-004 C01)', async () => {
    await openSection(page, 'Cardápio');
    await expect(main(page)).toContainText('· aprovado');
    const approved = await protein(page);
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await expect(main(page)).toContainText('· rascunho');
    const draft = await protein(page);
    await openTargets(page);
    await main(page).getByRole('link', { name: 'Alterar a meta' }).click();
    await fillTargets(page, { carbs: 200, protein: 280, fat: 60 });
    await expect(target(page)).toContainText('280 g');
    await page.reload();
    await openSection(page, 'Cardápio');
    await expect(main(page)).toContainText('· aprovado');
    await expect.poll(() => protein(page), SETTLED).toBe(approved);
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await expect(main(page)).toContainText('· rascunho');
    await expect.poll(() => protein(page), SETTLED).toBeLessThan(draft);
  });
});
