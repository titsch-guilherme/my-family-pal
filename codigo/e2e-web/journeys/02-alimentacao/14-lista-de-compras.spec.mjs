// Journey 14 — The family's shopping list (module 02, nutrition). Black box against the real dev environment (ADR-0066):
// Marina creates the family with the dependent Lia, who links her own account; the two write, check, edit, move and
// clear items on the same list; then Marina approves two weekly menus and follows what they put in it, take from it and
// leave alone. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-COMPRAS-001 · C01 Abrir a lista pelo Cardápio; C02 A mesma lista para todos; C03 Lista vazia; C04 Dependente com conta usa a lista
//   RF-ALI-COMPRAS-002 · C01 Aprovar o cardápio preenche a lista; C02 Rascunho não mexe na lista; C03 O mesmo alimento em duas receitas;
//                        C06 Unidade configurada no app
//   RF-ALI-COMPRAS-003 · C01 Tirar uma refeição do cardápio; C02 Precisa de mais depois de comprado; C04 Item removido não volta na
//                        mesma semana; C05 Gerar o cardápio de novo
//   RF-ALI-COMPRAS-004 · C01 Adicionar vários itens seguidos; C02 Texto vazio; C03 Editar um item escrito; C04 Editar um item do
//                        cardápio; C05 Remover e desfazer
//   RF-ALI-COMPRAS-005 · C01 Marcar um item; C02 Ver os comprados; C03 Desmarcar; C04 Duas pessoas marcando ao mesmo tempo
//   RF-ALI-COMPRAS-006 · C01 Arrastar um item; C02 Mover sem arrastar
//   RF-ALI-COMPRAS-007 · C01 Limpar e desfazer
//   RF-ALI-COMPRAS-008 · C01 Ícone nas quatro seções; C02 Abrir a lista pelo Diário; C03 Voltar para a seção de origem
// The amounts are worked out from the menu on screen, never fixed: the service chooses the recipe of each meal. Without a
// target each of the two members has one portion. The portions are whole tens of grams, so nothing is rounded.
import { expect, openSignIn, signInWithPassword, test, tick, watchCommands } from '../../support/journey.mjs';

const CHICKEN = 'Frango, peito, sem pele, sem osso, só a carne, grelhado';
const RICE = 'Arroz, branco, grão longo, comum, enriquecido, cozido';
const BANANA = 'Bananas, cruas';
/** Grams of chicken in one portion of each recipe. */
const CHICKEN_IN = { 'Frango grelhado': 150, 'Frango com arroz': 100 };
const PEOPLE = 2;
const SETTLED = { timeout: 45_000 };

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const status = (page, text) => page.getByRole('status').filter({ hasText: text });
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
const dish = (page, name) => meal(page, name).getByRole('heading', { level: 3 });
const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');

// The list. Each line has a checkbox with the name of the item; the amount comes next to the name.
const toBuy = (page) => main(page).getByRole('list', { name: 'A comprar' });
const bought = (page) => main(page).getByRole('list', { name: 'Comprados' });
const line = (list, name) => list.getByRole('listitem').filter({ has: list.page().getByRole('checkbox', { name, exact: true }) });
const names = (list) => list.getByRole('checkbox').evaluateAll((boxes) => boxes.map((box) => box.getAttribute('aria-label')));
const box = (list, name) => line(list, name).locator('label');
const newItem = (page) => main(page).getByRole('textbox', { name: 'Novo item' });

const openMenu = async (page) => {
  await nav(page).getByRole('link', { name: 'Cardápio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
};

const openList = async (page) => {
  await openMenu(page);
  await page.getByRole('link', { name: 'Lista de compras' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lista de compras' })).toBeVisible();
};

/** Reads the list again, as a person who comes back to it, until `check` holds. */
const listSettles = async (page, check) => {
  await expect(async () => {
    await page.reload();
    await expect(toBuy(page)).toBeVisible();
    await check();
  }).toPass(SETTLED);
};

/** Grams of a line: "875 g" or "1,4 kg"; 0 when it is not on the list. */
const grams = async (list, name) => {
  if ((await line(list, name).count()) === 0) return 0;
  const [, value, unit] = (await line(list, name).innerText()).match(/([\d.,]+)\s(kg|g)\s*$/) ?? [];
  return Math.round(Number(value.replace(/\./g, '').replace(',', '.')) * (unit === 'kg' ? 1000 : 1));
};

const newRecipe = async (page, { name, category, ingredients }) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('checkbox', { name: category }).check();
  await page.getByLabel('Rende (porções)').fill('2');
  for (const { query, food, amount } of ingredients) {
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(query);
    await page.getByRole('button', { name: new RegExp(`^${escape(food)} `) }).first().click();
    await page.getByLabel('Quanto?').fill(String(amount));
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  await expect(status(page, 'Receita salva.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
};

const generateFirst = async (page) => {
  await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
  await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
  await expect(main(page)).toContainText('· rascunho', SETTLED);
  await expect(days(page)).toHaveCount(7);
};

const approve = async (page) => {
  await status(main(page), /^Rascunho\./).getByRole('button', { name: 'Aprovar' }).click();
  await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
  await page.getByRole('button', { name: 'Ver lista' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lista de compras' })).toBeVisible();
};

/** Changes the recipe of a meal of the day on screen; a recipe of another meal asks to confirm. */
const swap = async (page, mealName, recipe) => {
  await meal(page, mealName).getByRole('link', { name: /^Ajustar / }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Você' })).toHaveValue(/\d/);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Trocar a receita' }).click();
  await page.getByRole('dialog', { name: 'Escolher a receita' }).getByRole('button', { name: new RegExp(`^${escape(recipe)} `) }).click();
  if (recipe === 'Banana amassada') await page.getByRole('alertdialog').getByRole('button', { name: 'Usar mesmo assim' }).click();
  await expect(main(page).getByRole('article').getByRole('heading', { level: 3 })).toHaveText(recipe);
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(status(page, 'Refeição salva.')).toBeVisible();
  await expect(dish(page, mealName)).toHaveText(recipe);
};

const nextWeek = async (page) => {
  await openMenu(page);
  await main(page).getByRole('button', { name: 'Próxima semana' }).click();
  await expect(main(page)).toContainText(/Próxima semana\s*\d+/);
};

/** The chicken the seven days on screen ask for, in grams, for the whole family. */
const chickenOfTheWeek = async (page) => {
  let total = 0;
  for (let day = 0; day < 7; day += 1) {
    await days(page).nth(day).click();
    await expect(days(page).nth(day)).toBeChecked();
    for (const name of ['Almoço', 'Jantar']) total += CHICKEN_IN[await dish(page, name).innerText()] * PEOPLE;
  }
  return total;
};

test('[RF-ALI-COMPRAS-001][RF-ALI-COMPRAS-002][RF-ALI-COMPRAS-003][RF-ALI-COMPRAS-004][RF-ALI-COMPRAS-005][RF-ALI-COMPRAS-006][RF-ALI-COMPRAS-007][RF-ALI-COMPRAS-008] 14 lista de compras', async ({ page, env, accounts, browser }) => {
  test.setTimeout(900_000);
  const context = await browser.newContext({ locale: 'pt-BR' });
  const lia = await context.newPage();
  for (const p of [page, lia]) p.setDefaultTimeout(30_000);
  const commands = watchCommands(page);
  const liaCommands = watchCommands(lia);

  await test.step('pré-voo: Marina cria a família com a dependente Lia, que vincula a própria conta, e cadastra três receitas', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, await accounts.create('Marina Teste'));
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await page.getByRole('button', { name: 'Compartilhar convite de vínculo' }).click();
    const field = page.getByRole('textbox', { name: 'Link do convite' });
    await expect(field).toHaveValue(/\/invite\//);
    const token = new URL(await field.inputValue()).pathname.split('/').pop();
    await lia.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}`)}`);
    await signInWithPassword(lia, await accounts.create('Lia Teste'));
    await lia.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(lia).not.toHaveURL(/\/invite\//);
    await page.goto(`${env.appUrl}recipes`);
    const chicken = (amount) => ({ query: 'peito de frango grelhado', food: CHICKEN, amount });
    await newRecipe(page, { name: 'Banana amassada', category: 'Café da manhã', ingredients: [{ query: 'banana', food: BANANA, amount: 240 }] });
    await newRecipe(page, { name: 'Frango grelhado', category: 'Almoço e jantar', ingredients: [chicken(300)] });
    await newRecipe(page, { name: 'Frango com arroz', category: 'Almoço e jantar', ingredients: [chicken(200), { query: 'arroz branco cozido', food: RICE, amount: 160 }] });
  });

  await test.step('pelo ícone do Cardápio, a lista vazia explica de onde vêm os itens (COMPRAS-001 C01 e C03)', async () => {
    await openList(page);
    await expect(main(page).getByRole('heading', { name: 'Nada para comprar' })).toBeVisible();
    await expect(main(page)).toContainText('Aprove o cardápio da semana e os ingredientes aparecem aqui, ou escreva um item.');
  });

  await test.step('adicionar três itens seguidos, com o campo aberto e vazio entre eles; confirmar vazio fecha o campo (COMPRAS-004 C01 e C02)', async () => {
    await main(page).getByRole('button', { name: 'Adicionar item' }).click();
    for (const text of ['Parmesão', 'Papel-toalha', 'Sabão']) {
      await newItem(page).fill(text);
      await newItem(page).press('Enter');
      await expect(newItem(page)).toHaveValue('');
      await expect(newItem(page)).toBeFocused();
    }
    await newItem(page).press('Enter');
    await expect(newItem(page)).toHaveCount(0);
    expect(await names(toBuy(page))).toEqual(['Parmesão', 'Papel-toalha', 'Sabão']);
    await commands.settled();
  });

  await test.step('o ícone está nas quatro seções; pelo Diário e pelas Receitas, a lista abre com Parmesão, e "Voltar" leva à seção de origem (COMPRAS-008 C01 a C03)', async () => {
    const icon = page.getByRole('link', { name: 'Lista de compras' });
    const title = (name) => page.getByRole('heading', { level: 1, name, exact: true });
    for (const section of ['Diário', 'Cardápio', 'Receitas', 'Alimentos']) {
      await nav(page).getByRole('link', { name: section, exact: true }).click();
      await expect(title(section)).toBeVisible();
      await expect(icon).toBeVisible();
      if (section !== 'Diário' && section !== 'Receitas') continue;
      await icon.click();
      await expect(title('Lista de compras')).toBeVisible();
      await expect(line(toBuy(page), 'Parmesão')).toBeVisible();
      await page.getByRole('link', { name: 'Voltar' }).click();
      await expect(title(section)).toBeVisible();
    }
    await openList(page);
  });

  await test.step('Lia, dependente com conta, vê a mesma lista e adiciona Maçã, que Marina vê (COMPRAS-001 C02 e C04)', async () => {
    await nav(lia).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await openList(lia);
    await expect.poll(() => names(toBuy(lia)), SETTLED).toEqual(['Parmesão', 'Papel-toalha', 'Sabão']);
    await main(lia).getByRole('button', { name: 'Adicionar item' }).click();
    await newItem(lia).fill('Maçã');
    await newItem(lia).press('Enter');
    await newItem(lia).press('Enter');
    await liaCommands.settled();
    await listSettles(page, async () => expect(await names(toBuy(page))).toEqual(['Parmesão', 'Papel-toalha', 'Sabão', 'Maçã']));
  });

  await test.step('as duas marcam com a lista aberta: ao atualizar, cada uma vê os dois comprados, do último ao mais antigo; desmarcar volta ao fim (COMPRAS-005 C01 a C04)', async () => {
    await box(toBuy(page), 'Papel-toalha').click();
    await expect(line(toBuy(page), 'Papel-toalha')).toHaveCount(0);
    await expect(main(page).getByText('1 comprado', { exact: true })).toBeVisible();
    await commands.settled();
    // Lia's screen still shows both to buy: it was opened before Marina's tap.
    await box(toBuy(lia), 'Maçã').click();
    await liaCommands.settled();
    for (const p of [page, lia]) {
      await listSettles(p, async () => {
        await expect(main(p).getByText('2 comprados', { exact: true })).toBeVisible({ timeout: 2_000 });
        expect(await names(toBuy(p))).toEqual(['Parmesão', 'Sabão']);
      });
    }
    await expect(bought(page)).toBeHidden();
    await main(page).getByText('2 comprados', { exact: true }).click();
    await expect(bought(page)).toBeVisible();
    expect(await names(bought(page))).toEqual(['Maçã', 'Papel-toalha']);
    await box(bought(page), 'Maçã').click();
    await expect.poll(() => names(toBuy(page))).toEqual(['Parmesão', 'Sabão', 'Maçã']);
    await commands.settled();
  });

  await test.step('editar mantém o lugar; remover e desfazer devolve ao mesmo lugar (COMPRAS-004 C03 e C05)', async () => {
    await line(toBuy(page), 'Sabão').getByRole('button', { name: 'Sabão', exact: true }).click();
    await main(page).getByRole('textbox', { name: 'Item' }).fill('Sabão em pó 1 kg');
    await main(page).getByRole('textbox', { name: 'Item' }).press('Enter');
    await expect.poll(() => names(toBuy(page))).toEqual(['Parmesão', 'Sabão em pó 1 kg', 'Maçã']);
    await line(toBuy(page), 'Parmesão').getByRole('button', { name: 'Parmesão', exact: true }).click();
    await main(page).getByRole('button', { name: 'Remover', exact: true }).click();
    await expect(status(page, 'Parmesão removido.')).toBeVisible();
    expect(await names(toBuy(page))).toEqual(['Sabão em pó 1 kg', 'Maçã']);
    await page.getByRole('button', { name: 'Desfazer' }).click();
    await expect.poll(() => names(toBuy(page)), SETTLED).toEqual(['Parmesão', 'Sabão em pó 1 kg', 'Maçã']);
    await commands.settled();
  });

  await test.step('arrastar Maçã até o topo e descer um lugar pela alça; Lia vê a mesma ordem (COMPRAS-006 C01 e C02)', async () => {
    const grip = await toBuy(page).getByRole('button', { name: 'Mover Maçã' }).boundingBox();
    const top = await line(toBuy(page), 'Parmesão').boundingBox();
    const x = grip.x + grip.width / 2;
    await page.mouse.move(x, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, top.y, { steps: 12 });
    await page.mouse.up();
    await expect.poll(() => names(toBuy(page))).toEqual(['Maçã', 'Parmesão', 'Sabão em pó 1 kg']);
    await toBuy(page).getByRole('button', { name: 'Mover Maçã' }).click();
    await page.getByRole('dialog', { name: 'Mover Maçã' }).getByRole('button', { name: 'Mover para baixo' }).click();
    await expect.poll(() => names(toBuy(page))).toEqual(['Parmesão', 'Maçã', 'Sabão em pó 1 kg']);
    await commands.settled();
    await listSettles(lia, async () => expect(await names(toBuy(lia))).toEqual(['Parmesão', 'Maçã', 'Sabão em pó 1 kg']));
  });

  await test.step('limpar os comprados e desfazer (COMPRAS-007 C01)', async () => {
    await box(toBuy(page), 'Maçã').click();
    await commands.settled();
    await page.reload();
    await main(page).getByText('2 comprados', { exact: true }).click();
    await main(page).getByRole('button', { name: 'Limpar comprados' }).click();
    await expect(status(page, '2 comprados apagados.')).toBeVisible();
    await expect(bought(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Desfazer' }).click();
    await expect(main(page).getByText('2 comprados', { exact: true })).toBeVisible(SETTLED);
    await commands.settled();
  });

  const written = ['Parmesão', 'Sabão em pó 1 kg'];
  await test.step('o rascunho desta semana não mexe na lista; aprovar e tocar em "Ver lista" traz os ingredientes depois do que já estava (COMPRAS-002 C01 e C02)', async () => {
    await openMenu(page);
    await generateFirst(page);
    // Today's dinner has rice, whatever the service chose, so the week asks for rice on any day the journey runs.
    if ((await dish(page, 'Jantar').innerText()) !== 'Frango com arroz') await swap(page, 'Jantar', 'Frango com arroz');
    await openList(page);
    await page.reload();
    await expect.poll(() => names(toBuy(page))).toEqual(written);
    await openMenu(page);
    await approve(page);
    await listSettles(page, async () => {
      const all = await names(toBuy(page));
      expect(all.slice(0, 2)).toEqual(written);
      expect(all.slice(2).sort()).toEqual([BANANA, CHICKEN, RICE].sort());
    });
  });

  await test.step('remover o arroz: um ajuste na mesma semana não o traz de volta (COMPRAS-003 C04)', async () => {
    await line(toBuy(page), RICE).getByRole('button', { name: new RegExp(`^${escape(RICE)}`) }).click();
    await main(page).getByRole('button', { name: 'Remover', exact: true }).click();
    await expect(status(page, `${RICE} removido.`)).toBeVisible();
    await commands.settled();
    const before = await grams(toBuy(page), BANANA);
    await openMenu(page);
    // The rice goes to lunch, if it was not there, and the banana takes its place at dinner: the week still asks for rice.
    if ((await dish(page, 'Almoço').innerText()) !== 'Frango com arroz') await swap(page, 'Almoço', 'Frango com arroz');
    await swap(page, 'Jantar', 'Banana amassada');
    await openList(page);
    await listSettles(page, async () => {
      expect(await grams(toBuy(page), BANANA)).toBe(before + 120 * PEOPLE);
      await expect(line(toBuy(page), RICE)).toHaveCount(0);
    });
  });

  let chicken = 0;
  await test.step('aprovar a próxima semana: o arroz volta, e o frango das duas receitas soma numa linha só (COMPRAS-003 C04, COMPRAS-002 C03)', async () => {
    const before = await grams(toBuy(page), CHICKEN);
    await nextWeek(page);
    await generateFirst(page);
    // One dinner of each recipe, whatever the service chose: both ask for chicken.
    await days(page).nth(0).click();
    if ((await dish(page, 'Jantar').innerText()) !== 'Frango grelhado') await swap(page, 'Jantar', 'Frango grelhado');
    await days(page).nth(1).click();
    if ((await dish(page, 'Jantar').innerText()) !== 'Frango com arroz') await swap(page, 'Jantar', 'Frango com arroz');
    const asked = await chickenOfTheWeek(page);
    await approve(page);
    chicken = before + asked;
    await listSettles(page, async () => {
      await expect(line(toBuy(page), CHICKEN)).toHaveCount(1);
      expect(await grams(toBuy(page), CHICKEN)).toBe(chicken);
      await expect(line(toBuy(page), RICE)).toHaveCount(1);
    });
  });

  await test.step('com as unidades imperiais, Marina vê o frango em oz e Lia continua em kg (COMPRAS-002 C06)', async () => {
    const units = async (name) => {
      await page.goto(`${env.appUrl}family/preferences`);
      await main(page).getByRole('button', { name: /^Unidades/ }).click();
      await tick(page.getByRole('radio', { name }));
      await commands.settled();
      await page.getByRole('dialog', { name: 'Unidades' }).getByRole('button', { name: 'Fechar' }).click();
      await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
      await openList(page);
    };
    await units(/^Imperial/);
    await expect(line(toBuy(page), CHICKEN)).toContainText(/\d oz\s*$/);
    await lia.reload();
    await expect.poll(() => grams(toBuy(lia), CHICKEN), SETTLED).toBe(chicken);
    await units(/^Internacional/);
    await expect.poll(() => grams(toBuy(page), CHICKEN)).toBe(chicken);
  });

  await test.step('tirar o frango grelhado de um jantar diminui a linha, no mesmo lugar (COMPRAS-003 C01)', async () => {
    const order = await names(toBuy(page));
    await nextWeek(page);
    await days(page).nth(0).click();
    await swap(page, 'Jantar', 'Banana amassada');
    chicken -= 150 * PEOPLE;
    await openList(page);
    await listSettles(page, async () => {
      expect(await grams(toBuy(page), CHICKEN)).toBe(chicken);
      expect(await names(toBuy(page))).toEqual(order);
    });
  });

  await test.step('com o frango já comprado, o jantar que volta pede só a diferença, numa linha nova (COMPRAS-003 C02)', async () => {
    await box(toBuy(page), CHICKEN).click();
    await commands.settled();
    await nextWeek(page);
    await days(page).nth(0).click();
    await swap(page, 'Jantar', 'Frango grelhado');
    await openList(page);
    await listSettles(page, async () => expect(await grams(toBuy(page), CHICKEN)).toBe(150 * PEOPLE));
    await main(page).getByText('3 comprados', { exact: true }).click();
    expect(await grams(bought(page), CHICKEN)).toBe(chicken);
  });

  await test.step('editar o frango o troca pelo que Marina escreveu, e ele não volta na semana (COMPRAS-004 C04)', async () => {
    await line(toBuy(page), CHICKEN).getByRole('button', { name: new RegExp(`^${escape(CHICKEN)}`) }).click();
    await main(page).getByRole('textbox', { name: 'Item' }).fill('Sobrecoxa 1 kg');
    await main(page).getByRole('textbox', { name: 'Item' }).press('Enter');
    await commands.settled();
    await listSettles(page, async () => {
      await expect(line(toBuy(page), 'Sobrecoxa 1 kg')).toHaveCount(1);
      await expect(line(toBuy(page), CHICKEN)).toHaveCount(0);
    });
  });

  await test.step('gerar de novo a semana aprovada, sem aprovar, deixa a lista como estava; aprovar recalcula a banana (COMPRAS-003 C05)', async () => {
    const list = await toBuy(page).innerText();
    await nextWeek(page);
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog', { name: 'Mais ações' }).getByRole('button', { name: 'Gerar cardápio' }).click();
    const dialog = page.getByRole('dialog', { name: /^Gerar cardápio/ });
    await dialog.getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho', SETTLED);
    // A second banana on a dinner of the new draft, so that approving it changes the list.
    await days(page).nth(2).click();
    await swap(page, 'Jantar', 'Banana amassada');
    await openList(page);
    await page.reload();
    await expect(toBuy(page)).toHaveText(list, { useInnerText: true });
    const before = await grams(toBuy(page), BANANA);
    await nextWeek(page);
    await approve(page);
    await listSettles(page, async () => expect(await grams(toBuy(page), BANANA)).toBe(before + 120 * PEOPLE));
  });
  await context.close();
});
