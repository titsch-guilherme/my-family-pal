// Journey: Caio, who takes care of the base catalog, sends a file with new items, finds and corrects them, verifies,
// undoes and deactivates them by batch, and answers what a family registered. Black box against the real dev environment:
// the file goes from the browser to the bucket, and the family side is the app. It only touches items it creates, with
// codes of the range that shops keep for themselves; nothing is ever deleted from the catalog, so each run leaves four
// deactivated items called "Jornada E2E …" in dev.
//
// Covers (requirement · case):
//   RF-BKO-CATBASE-001 · C01 Busca por código de barras; C02 Filtros; C03 Exportar o resultado
//   RF-BKO-CATBASE-002 · C01 Prévia; C02 Antes e depois; C03 Nada muda na prévia; C04 Arquivo grande demais;
//                        C05 Fora do modelo
//   RF-BKO-CATBASE-003 · C01 Aplicar; C02 Relatório; C04 Catálogo mudou desde a prévia; C05 Aplicar de novo
//   RF-BKO-CATBASE-004 · C01 Desativar em lote; C02 Verificar em lote; C03 Sem exclusão
//   RF-BKO-CATBASE-005 · C01 Corrigir; C02 Alimento já copiado pela família; C03 Selo cai ao editar valores
//   RF-BKO-CATBASE-006 · C01 Aprovar; C02 Duplicata; C03 Sem identificação
//   RF-BKO-CATBASE-007 · C01 Desfazer; C02 Item mudou depois do lote
//   RF-BKO-CATBASE-008 · C01 Histórico do item; C02 Lista de lotes
import { readFile } from 'node:fs/promises';
import { expect, givePasskeyDevice, test } from '../../support/admin-journey.mjs';
import { openSignIn, signInWithPassword } from '../../support/journey.mjs';
import { firstAccess } from '../../support/managed-login.mjs';

const REASON = 'Jornada E2E do catálogo base';
/** The batch runs in the background, and what a family registers comes by an event. */
const ARRIVES = { timeout: 90_000 };
const ROWS_MAX = 10_000;

/** EAN-13 that starts with 2: no product on sale has it. */
const shopCode = () => {
  const digits = `2${String(Math.floor(Math.random() * 1e11)).padStart(11, '0')}`;
  const sum = [...digits].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return `${digits}${(10 - (sum % 10)) % 10}`;
};
const csv = (header, rows) => [header, ...rows].map((cells) => cells.join(',')).join('\r\n') + '\r\n';

const menu = (page) => page.getByRole('navigation', { name: 'Navegação do backoffice' });
const main = (page) => page.getByRole('main');
const appMenu = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const notice = (page, text) => page.getByRole('status').filter({ hasText: text });
const card = (page, name) => page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) });
const history = (page) => page.locator('section').filter({ has: page.getByRole('heading', { name: 'Histórico do item' }) }).getByRole('row');
/** Rows of the lines of a batch that speak of an item. */
const lines = (page, name) => main(page).getByRole('row').filter({ hasText: name });
const stat = (page, label) => main(page).locator('.mfp-stat').filter({ hasText: new RegExp(`^${label}`) });

const openCatalog = (page) => menu(page).getByRole('link', { name: 'Catálogo' }).click();
const find = async (page, term) => {
  const field = page.getByRole('searchbox', { name: 'Nome, marca, código de barras ou id' });
  await field.fill(term);
  await field.press('Enter');
};
/** Opens the item by its code, among the active and the deactivated ones. */
const openItem = async (page, { code, name }) => {
  await openCatalog(page);
  await page.getByRole('tab', { name: 'Itens', exact: true }).click();
  const active = page.getByRole('button', { name: 'Ativos', exact: true });
  if ((await active.getAttribute('aria-pressed')) === 'true') await active.click();
  await find(page, code);
  await expect(card(page, name)).toBeVisible();
};
/** The session lives in the memory of the page: the journey moves by the links, never by reloading. */
const openBatches = (page) => menu(page).getByRole('link', { name: 'Lotes' }).click();
const openBatch = async (page, id) => {
  await openBatches(page);
  await main(page).getByRole('link', { name: id, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/batches/${id}$`));
};
/** Sends a file and stops at the page of the batch it made; gives the id of the batch. */
const send = async (page, name, content) => {
  await openBatches(page);
  await page.getByRole('link', { name: 'Enviar lote' }).click();
  await page.getByLabel(/CSV ou JSON Lines/).setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(content) });
  await page.getByRole('textbox', { name: 'Motivo' }).fill(REASON);
  await page.getByRole('button', { name: 'Enviar e gerar prévia' }).click();
  await expect(page).toHaveURL(/\/batches\/(?!new)[^/]+$/, ARRIVES);
  return new URL(page.url()).pathname.split('/').at(-1);
};
const applyButton = (page) => page.getByRole('button', { name: /^Aplicar [\d.]+ linhas? válidas?$/ });
const apply = async (page) => {
  await applyButton(page).click();
  // "Novas" becomes "Criadas" when it ends.
  await expect(stat(page, 'Criadas')).toBeVisible(ARRIVES);
};
/** From the page of a batch: makes the batch that undoes it, and applies it. */
const undo = async (page, batch) => {
  await page.getByRole('button', { name: 'Desfazer lote' }).click();
  const ask = page.getByRole('dialog', { name: `Desfazer o lote ${batch}?` });
  await ask.getByRole('textbox', { name: 'Motivo' }).fill(REASON);
  await ask.getByRole('button', { name: 'Gerar lote inverso' }).click();
  await expect(page.getByRole('heading', { name: new RegExp(`Desfazer ${batch}$`) })).toBeVisible(ARRIVES);
  await expect(applyButton(page)).toBeVisible(ARRIVES);
  await apply(page);
};
const correct = async (page, name, { version, values = {}, checked = false }) => {
  // The card shows what it had until the read ends, and the form starts from the version on it.
  await expect(card(page, name).getByText(new RegExp(`versão ${version - 1}$`))).toBeVisible();
  await page.getByRole('button', { name: 'Corrigir' }).click();
  for (const [label, value] of Object.entries(values)) await page.getByRole('textbox', { name: label, exact: true }).fill(value);
  if (checked) await page.getByText('Conferido no rótulo', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Motivo' }).fill(REASON);
  await page.getByRole('button', { name: `Salvar versão ${version}` }).click();
  await expect(notice(page, `${name}: versão ${version} salva.`)).toBeVisible();
};

test('[RF-BKO-CATBASE-001][RF-BKO-CATBASE-002][RF-BKO-CATBASE-003][RF-BKO-CATBASE-004][RF-BKO-CATBASE-005][RF-BKO-CATBASE-006][RF-BKO-CATBASE-007][RF-BKO-CATBASE-008] 07 cuidar do catálogo base', async ({ page, browser, env, appEnv, operators, accounts }) => {
  test.setTimeout(900_000);
  page.setDefaultTimeout(30_000);
  const run = Date.now().toString(36);
  const rice = { name: `Jornada E2E arroz ${run}`, code: shopCode() };
  const beans = { name: `Jornada E2E feijão ${run}`, code: shopCode() };
  const oats = { name: `Jornada E2E aveia ${run}`, code: shopCode() };
  const granola = { name: `Jornada E2E granola ${run}`, code: shopCode() };
  const familyBeans = `Feijão da casa ${run}`;

  const context = await browser.newContext();
  const app = await context.newPage();
  app.setDefaultTimeout(30_000);
  await test.step('pré-voo no app: uma família cadastra dois produtos com código de barras', async () => {
    await openSignIn(app, appEnv);
    await signInWithPassword(app, await accounts.create(`Marina ${run}`));
    await app.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await app.getByRole('button', { name: 'Criar família' }).click();
    await expect(app).toHaveURL(/\/home$/);
    await app.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    for (const [name, code] of [[granola.name, granola.code], [familyBeans, beans.code]]) {
      await app.goto(new URL('foods/new', `${appEnv.appUrl.replace(/\/$/, '')}/`).href);
      await app.getByLabel('Nome', { exact: true }).fill(name);
      await app.getByLabel(/^Código de barras/).fill(code);
      for (const [macro, amount] of [['Carboidrato', '20'], ['Proteína', '5'], ['Gordura', '1']]) await app.getByLabel(macro, { exact: true }).fill(amount);
      await app.getByRole('button', { name: 'Salvar' }).click();
      await expect(app.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    }
  });

  /** The app from the start, without what it had read, and a search in the foods of the family and of the base catalog. */
  const searchInApp = async (name) => {
    await app.goto(new URL('foods', `${appEnv.appUrl.replace(/\/$/, '')}/`).href);
    await app.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
    return app.getByRole('main').getByRole('link', { name: new RegExp(`^${name}`) });
  };
  const notInApp = async (name) => {
    await searchInApp(name);
    await expect(app.getByText(`Nada encontrado para “${name}”`)).toBeVisible({ timeout: 5_000 });
  };

  await givePasskeyDevice(page);
  await firstAccess(page, env, await operators.create('Caio Teste', ['catalog-curator']));

  await test.step('RF-BKO-CATBASE-002 C05, C04: o arquivo fora do modelo e o grande demais são recusados por inteiro', async () => {
    await send(page, 'sem-coluna.csv', csv(['op', 'barcode', 'origin', 'state', 'kcal', 'proteinG', 'carbsG', 'fatG'], [['create', shopCode(), 'team', 'solid', '100', '1', '20', '1']]));
    await expect(main(page).getByText('O arquivo não segue o modelo: falta a coluna name.')).toBeVisible(ARRIVES);
    await send(page, 'grande.csv', csv(['op', 'baseFoodId', 'barcode'], Array.from({ length: ROWS_MAX + 1 }, (_, i) => ['verify', `nenhum-${i}`, ''])));
    await expect(main(page).getByText('Lote acima de 10.000 linhas. Divida o arquivo.')).toBeVisible(ARRIVES);
  });

  const COLUMNS = ['op', 'barcode', 'origin', 'name', 'state', 'category', 'kcal', 'proteinG', 'carbsG', 'fatG'];
  const item = ({ name, code }, kcal) => ['create', code, 'team', name, 'solid', 'grains-and-cereals', kcal, '2.5', '28', '0.2'];
  let created;
  await test.step('RF-BKO-CATBASE-002 C01 a C03: a prévia mostra cada linha, com o erro, e nada muda', async () => {
    created = await send(page, 'novos.csv', csv(COLUMNS, [item(rice, '128'), item(beans, '76'), item({ name: `Jornada E2E errado ${run}`, code: shopCode() }, '-1')]));
    await expect(applyButton(page)).toHaveText('Aplicar 2 linhas válidas', ARRIVES);
    await expect(stat(page, 'Linhas')).toHaveText('Linhas3');
    await expect(stat(page, 'Novas')).toHaveText('Novas2');
    await expect(stat(page, 'Com erro')).toHaveText('Com erro1');
    await expect(lines(page, `Jornada E2E errado ${run}`).first()).toContainText('Erro: valor negativo');
    await openCatalog(page);
    await find(page, rice.code);
    await expect(main(page).getByText('Nenhum item encontrado')).toBeVisible();
    await notInApp(beans.name);
    await openBatch(page, created);
  });

  await test.step('RF-BKO-CATBASE-003 C01, C05, C02: aplica uma vez só, e o relatório traz o resultado de cada linha', async () => {
    await apply(page);
    await expect(applyButton(page)).toHaveCount(0);
    await openCatalog(page);
    await openBatch(page, created);
    await expect(main(page).getByText(/aplicado hoje/)).toBeVisible();
    await expect(applyButton(page)).toHaveCount(0);
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Baixar relatório completo' }).click();
    const report = await readFile(await (await downloading).path(), 'utf8');
    for (const text of [rice.name, beans.name, `Jornada E2E errado ${run}`]) expect(report).toContain(text);
  });

  await test.step('RF-BKO-CATBASE-001 C01 a C03: acha pelo código, filtra pelo selo e exporta no modelo dos lotes', async () => {
    await openCatalog(page);
    await find(page, rice.code);
    await expect(card(page, rice.name)).toBeVisible();
    await page.getByRole('button', { name: 'Verificados', exact: true }).click();
    await expect(main(page).getByText('Nenhum item encontrado')).toBeVisible();
    await page.getByRole('button', { name: 'Sem selo', exact: true }).click();
    await expect(card(page, rice.name)).toBeVisible();
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Exportar resultado' }).click();
    const file = await readFile(await (await downloading).path(), 'utf8');
    await expect(notice(page, 'Arquivo pronto: 1 itens.')).toBeVisible();
    expect(file.split(/\r?\n/)[0]).toMatch(/^\uFEFF?op[,;]baseFoodId[,;]barcode/);
    expect(file).toContain(rice.name);
  });

  await test.step('RF-BKO-CATBASE-004 C02, C03: verifica os dois por lote; nenhum modelo de arquivo apaga itens', async () => {
    await send(page, 'verificar.csv', csv(['op', 'baseFoodId', 'barcode'], [rice, beans].map(({ code }) => ['verify', '', code])));
    await expect(applyButton(page)).toHaveText('Aplicar 2 linhas válidas', ARRIVES);
    await apply(page);
    await openItem(page, rice);
    await expect(card(page, rice.name).getByText('Verificado', { exact: true })).toBeVisible();
    await openBatches(page);
    await page.getByRole('link', { name: 'Enviar lote' }).click();
    const models = page.getByRole('combobox', { name: 'Modelo do arquivo' });
    await expect(models.getByRole('option')).toHaveCount(4);
    await expect(models).not.toContainText(/apagar|excluir|remover/i);
  });

  await test.step('RF-BKO-CATBASE-005 C02: a família copia o item, com o selo, antes da correção', async () => {
    await appMenu(app).getByRole('link', { name: 'Alimentos' }).click();
    await expect(async () => {
      await app.getByRole('searchbox', { name: 'Buscar alimento' }).fill('');
      await app.getByRole('searchbox', { name: 'Buscar alimento' }).fill(rice.name);
      await expect(app.getByRole('main').getByRole('link', { name: new RegExp(`^${rice.name}`) })).toContainText('Verificado', { timeout: 5_000 });
    }).toPass(ARRIVES);
    await app.getByRole('main').getByRole('link', { name: new RegExp(`^${rice.name}`) }).click();
    await app.getByRole('button', { name: 'Adicionar ao catálogo da família' }).click();
    await expect(notice(app, `${rice.name} agora é da família.`)).toBeVisible();
  });

  await test.step('RF-BKO-CATBASE-005 C01, C03; RF-BKO-CATBASE-008 C01: corrige, o selo cai, e o histórico diz quem, por quê e o que mudou', async () => {
    await openItem(page, rice);
    await correct(page, rice.name, { version: 3, values: { Proteína: '2,7' } });
    await expect(card(page, rice.name).getByText('Verificado', { exact: true })).toHaveCount(0);
    const last = history(page).nth(1);
    for (const text of ['3', 'Caio Teste', REASON]) await expect(last).toContainText(text);
    await expect(last).toContainText(/Proteína.*2,5.*2,7/);
    await expect(history(page).filter({ hasText: created })).toHaveCount(1);
    await app.reload();
    await app.getByRole('searchbox', { name: 'Buscar alimento' }).fill(rice.name);
    await app.getByRole('main').getByRole('link', { name: new RegExp(`^${rice.name}`) }).first().click();
    await expect(app.getByRole('region', { name: /^Informação nutricional/ })).toContainText('2,5 g');
  });

  const update = (kcal) => csv(['op', 'barcode', 'kcal', 'proteinG', 'carbsG', 'fatG'], [rice, beans].map(({ code }) => ['update', code, kcal, '3', '20', '1']));
  await test.step('RF-BKO-CATBASE-003 C04: o item corrigido depois da prévia fica de fora, e o outro muda', async () => {
    const batch = await send(page, 'corrigir.csv', update('101'));
    await expect(applyButton(page)).toHaveText('Aplicar 2 linhas válidas', ARRIVES);
    await expect(lines(page, beans.name).filter({ hasText: 'Energia' })).toContainText(/76.*101/);
    await openItem(page, rice);
    await correct(page, rice.name, { version: 4, values: { Gordura: '0,4' } });
    await openBatch(page, batch);
    await apply(page);
    await expect(lines(page, rice.name).first()).toContainText('item alterado depois da prévia');
    await expect(lines(page, beans.name).first()).toContainText('Aplicada');
  });

  await test.step('RF-BKO-CATBASE-007 C01, C02; RF-BKO-CATBASE-008 C02: desfaz por um lote inverso, que pula o item mudado depois', async () => {
    const batch = await send(page, 'corrigir-de-novo.csv', update('111'));
    await expect(applyButton(page)).toHaveText('Aplicar 2 linhas válidas', ARRIVES);
    await apply(page);
    await openItem(page, rice);
    await correct(page, rice.name, { version: 6, values: { Gordura: '0,6' } });
    await openBatch(page, batch);
    await undo(page, batch);
    await expect(lines(page, rice.name).first()).toContainText('item alterado depois do lote');
    await openItem(page, beans);
    await expect(card(page, beans.name)).toContainText('101');
    await openItem(page, rice);
    await expect(card(page, rice.name)).toContainText('0,6');
    await openBatches(page);
    const undone = main(page).getByRole('row').filter({ has: page.getByRole('link', { name: batch, exact: true }) });
    for (const text of ['corrigir-de-novo.csv', 'Caio Teste', 'hoje', 'web', 'Desfeito']) await expect(undone).toContainText(text);
  });

  await test.step('RF-BKO-CATBASE-007 C01: desfazer o lote que criou um item desativa o item, sem apagar', async () => {
    const batch = await send(page, 'mais-um.csv', csv(COLUMNS, [item(oats, '389')]));
    await expect(applyButton(page)).toHaveText(/^Aplicar 1 /, ARRIVES);
    await apply(page);
    await openItem(page, oats);
    await expect(card(page, oats.name).getByText('Desativado', { exact: true })).toHaveCount(0);
    await openBatch(page, batch);
    await undo(page, batch);
    await openItem(page, oats);
    await expect(card(page, oats.name).getByText('Desativado', { exact: true })).toBeVisible();
  });

  /** The queue goes from the oldest on: what has just been sent may be some pages ahead. */
  const inQueue = async (name) => {
    await openCatalog(page);
    await page.getByRole('tab', { name: /^Sugestões das famílias/ }).click();
    const row = main(page).getByRole('row').filter({ hasText: name });
    const next = page.getByRole('button', { name: 'Próxima página' });
    await expect(main(page).getByRole('row').nth(1)).toBeVisible();
    while ((await row.count()) === 0 && (await next.count()) > 0 && (await next.isEnabled())) {
      await next.click();
      await expect(page.locator('[aria-busy=true]')).toHaveCount(0);
    }
    return row;
  };
  await test.step('RF-BKO-CATBASE-006 C01 a C03: aprova um produto da família e junta o que já existe, sem ver a família', async () => {
    await expect(async () => {
      await openBatches(page);
      await expect(await inQueue(granola.name)).toBeVisible({ timeout: 5_000 });
    }).toPass(ARRIVES);
    const row = await inQueue(granola.name);
    await expect(row).toContainText(granola.code);
    await expect(main(page)).not.toContainText(`Marina ${run}`);
    await row.getByRole('button', { name: `Aprovar no catálogo: ${granola.name}` }).click();
    await expect(notice(page, `${granola.name} entrou no catálogo.`)).toBeVisible();
    await (await inQueue(familyBeans)).getByRole('button', { name: /^Juntar com / }).click();
    await expect(notice(page, /^Sugestão juntada com /)).toBeVisible();
    await openItem(page, granola);
    await expect(card(page, granola.name)).toContainText('Sugestão revisada');
    await expect(card(page, granola.name).getByText('Verificado', { exact: true })).toHaveCount(0);
  });

  await test.step('RF-BKO-CATBASE-004 C01: desativa os três por lote; somem da busca da família, e a cópia dela fica', async () => {
    // The beans show that the item leaves: the family has no copy of them. The copy of the rice hides its base item always.
    await expect(async () => expect(await searchInApp(beans.name)).toHaveCount(1, { timeout: 5_000 })).toPass(ARRIVES);
    await send(page, 'desativar.csv', csv(['op', 'baseFoodId', 'barcode'], [rice, beans, granola].map(({ code }) => ['deactivate', '', code])));
    await expect(applyButton(page)).toHaveText('Aplicar 3 linhas válidas', ARRIVES);
    await apply(page);
    await openItem(page, rice);
    await expect(card(page, rice.name).getByText('Desativado', { exact: true })).toBeVisible();
    await expect(() => notInApp(beans.name)).toPass(ARRIVES);
    await expect(await searchInApp(rice.name)).toHaveCount(1);
    await context.close();
  });
});
