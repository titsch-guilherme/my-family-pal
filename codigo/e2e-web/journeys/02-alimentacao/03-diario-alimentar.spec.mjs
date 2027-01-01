// Journey 03 — The food diary (module 02, nutrition). Black box against the real dev environment (ADR-0066): an empty
// test account without a nutrition target creates its family, walks the days of the diary, registers foods from the
// base catalog (USDA, names in pt-BR) and quick calories, edits, moves and removes items, marks a favorite, copies a meal
// from yesterday and reads the nutrients of the day. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-DIARIO-001 · C03 Membro sem meta; C04 Dia vazio
//   RF-ALI-DIARIO-002 · C01 Dia anterior pelas setas; C02 Escolher a data no calendário; C05 Dia futuro sem cardápio
//   RF-ALI-DIARIO-003 · C02 Trocar a medida; C03 Escolher outra refeição; C05 Quantidade inválida
//   RF-ALI-DIARIO-007 · C01 Calorias rápidas; C02 Com macros; C03 Valor fora do limite
//   RF-ALI-DIARIO-008 · C01 Editar a quantidade; C02 Mover para outra refeição; C03 Remover
//   RF-ALI-DIARIO-009 · C01 Marcar favorito; C02 Recentes
//   RF-ALI-DIARIO-010 · C01 Copiar o café da manhã de ontem; C02 Refeição de destino já tem itens
//   RF-ALI-DIARIO-012 · C01 Nutrientes somados
//   RF-ALI-DIARIO-013 · C03 Sem meta de calorias
//   RF-ALI-DIARIO-020 · C01 Mudar só as calorias; C02 Mudar só um macro; C03 Preencher ou apagar um macro;
//                       C04 Mudar a descrição; C06 Valor fora do limite ao alterar
//   RF-ALI-DIARIO-014 · C04 Sem meta
//   RF-ALI-DIARIO-015 · C01 Escolher a refeição
// It also walks RN-ALI-DIARIO-019 (offline, the diary is read only), a rule of RF-ALI-DIARIO-003 and -008 without a
// scenario of its own: the browser goes offline (Playwright's network emulation, no request is intercepted).
// The account has no target, so the cases with a target wait for the journey of the targets. DIARIO-012 C02 stays out:
// here the nutrients lack data in different numbers of items, and the note names them ("1 item sem colesterol, sódio e
// potássio") instead of the scenario's "1 item sem este dado", a case the prototype does not draw (DIV-199, round of 02).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const MEALS = ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Lanche da noite'];
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const meal = (page, name) => page.getByRole('article', { name });
const total = (page, name) => meal(page, name).getByRole('link', { name: new RegExp(`^${name} `) });
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const dayButton = (page) => main(page).getByRole('button', { name: /Escolher outra data$/ });

const chooseFood = async (page, query, food) => {
  await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(query);
  await main(page).getByRole('button', { name: new RegExp(`^${food} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: food })).toBeVisible();
};

const register = async (page, { amount, unit }) => {
  await page.getByLabel('Quanto?').fill(String(amount));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: unit });
  await page.getByRole('button', { name: 'Registrar' }).click();
};

const itemMenu = async (page, item, action) => {
  await main(page).getByRole('button', { name: item }).click();
  await page.getByRole('dialog').getByRole('button', { name: action }).click();
};

test('[RF-ALI-DIARIO-001][RF-ALI-DIARIO-002][RF-ALI-DIARIO-003][RF-ALI-DIARIO-007][RF-ALI-DIARIO-008][RF-ALI-DIARIO-009][RF-ALI-DIARIO-010][RF-ALI-DIARIO-012][RF-ALI-DIARIO-013][RF-ALI-DIARIO-014][RF-ALI-DIARIO-015][RF-ALI-DIARIO-020] 03 diário alimentar', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia, sem meta; entra, aceita os termos, cria a família e abre o Diário', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
  });

  await test.step('dia vazio e sem meta: cada refeição com Adicionar e 0 kcal, só o consumido, convite para a meta, sem faixa (DIARIO-001 C03 e C04, DIARIO-014 C04, DIARIO-013 C03)', async () => {
    await expect(dayButton(page)).toContainText('Hoje');
    for (const name of MEALS) {
      await expect(total(page, name)).toContainText(/(^|\D)0\s*kcal/);
      await expect(meal(page, name).getByRole('link', { name: 'Adicionar' })).toBeVisible();
    }
    await expect(summary(page)).toContainText('Consumido');
    await expect(summary(page)).toContainText('0');
    await expect(summary(page)).toContainText('Defina uma meta para ver quanto falta.');
    await expect(summary(page).getByRole('link', { name: 'Definir meta' })).toBeVisible();
    await expect(summary(page)).not.toContainText('Restam');
    await expect(main(page)).not.toContainText('Recomendado');
  });

  await test.step('dia futuro sem cardápio mostra o aviso com o atalho; o anterior se chama Ontem (DIARIO-002 C05 e C01)', async () => {
    await main(page).getByRole('button', { name: 'Próximo dia' }).click();
    await expect(dayButton(page)).toContainText('Amanhã');
    const notice = main(page).getByRole('status').filter({ hasText: 'Ainda não há cardápio para este dia.' });
    await expect(notice.getByRole('link', { name: 'Ver o cardápio' })).toBeVisible();
    await main(page).getByRole('button', { name: 'Hoje', exact: true }).click();
    await expect(dayButton(page)).toContainText('Hoje');
    await main(page).getByRole('button', { name: 'Dia anterior' }).click();
    await expect(dayButton(page)).toContainText('Ontem');
  });

  await test.step('ontem: registra banana no café da manhã, para copiar depois', async () => {
    await meal(page, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    await expect(page.getByRole('combobox', { name: 'Refeição' })).toHaveValue(/.+/);
    await chooseFood(page, 'banana', 'Bananas, cruas');
    await register(page, { amount: 100, unit: 'gramas' });
    await expect(page.getByRole('status').filter({ hasText: 'Bananas, cruas registrado no café da manhã.' })).toBeVisible();
  });

  await test.step('escolher a data no calendário e voltar com Hoje (DIARIO-002 C02)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    const lastMonth = new Date(Date.now() - 35 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    await main(page).getByRole('textbox', { name: 'Escolher outra data' }).fill(lastMonth);
    await expect(main(page).getByRole('textbox', { name: 'Escolher outra data' })).toHaveValue(lastMonth);
    await expect(dayButton(page)).not.toContainText(/Hoje|Ontem/);
    await main(page).getByRole('button', { name: 'Hoje', exact: true }).click();
    await expect(dayButton(page)).toContainText('Hoje');
  });

  await test.step('registrar com outra medida; quantidade zero ou em branco não registra (DIARIO-003 C02 e C05)', async () => {
    await meal(page, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    await chooseFood(page, 'banana', 'Bananas, cruas');
    const registerButton = page.getByRole('button', { name: 'Registrar' });
    await page.getByLabel('Quanto?').fill('0');
    await expect(registerButton).toBeDisabled();
    await page.getByLabel('Quanto?').fill('');
    await expect(registerButton).toBeDisabled();
    await page.getByLabel('Quanto?').fill('2');
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'medium (7" to 7-7/8" long) (118 g)' });
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('210kcal');
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    await page.getByLabel('Quanto?').fill('80');
    await expect(page.getByRole('region', { name: 'Calorias' })).toContainText('71kcal');
    await registerButton.click();
    await expect(page.getByRole('status').filter({ hasText: 'Bananas, cruas registrado no café da manhã.' })).toBeVisible();
    // After registering, the screen stays on Adicionar alimento with the snackbar.
    await nav(page).getByRole('link', { name: 'Diário' }).click();
  });

  await test.step('trocar a refeição antes de registrar: o item entra no lanche da tarde (DIARIO-003 C03)', async () => {
    await meal(page, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('combobox', { name: 'Refeição' }).selectOption({ label: 'Lanche da tarde' });
    await chooseFood(page, 'iogurte natural desnatado', 'Iogurte, natural, desnatado');
    await register(page, { amount: 100, unit: 'gramas' });
    await expect(page.getByRole('region', { name: 'Resumo do dia' })).toContainText('121');
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: 'Iogurte, natural, desnatado, 100 g, 50 kcal' })).toBeVisible();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: 'Bananas, cruas, 80 g, 71 kcal' })).toBeVisible();
    await expect(summary(page)).toContainText('121');
  });

  await test.step('botão Adicionar: as refeições do dia, uma marcada pelo horário, e Exercício; escolher Almoço abre a busca do almoço (DIARIO-015 C01)', async () => {
    await main(page).getByRole('button', { name: 'Adicionar', exact: true }).click();
    const choose = page.getByRole('dialog', { name: 'Adicionar em' });
    for (const name of MEALS) await expect(choose.getByRole('button', { name: new RegExp(`^${name}`) })).toBeVisible();
    await expect(choose.getByRole('button').filter({ hasText: 'Agora' })).toHaveCount(1);
    await expect(choose.getByRole('button', { name: /^Exercício/ })).toBeVisible();
    await choose.getByRole('button', { name: /^Almoço/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Adicionar alimento' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Refeição' }).locator('option:checked')).toHaveText('Almoço');
  });

  await test.step('calorias rápidas: fora do limite não registra; 250 kcal com proteína entram no almoço (DIARIO-007 C03, C01 e C02)', async () => {
    await page.getByRole('button', { name: 'Calorias rápidas' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calorias rápidas' })).toBeVisible();
    await page.getByLabel('Descrição (opcional)').fill('Café na padaria');
    for (const kcal of ['0', '5001', '5.001']) { // 5.001 is a thousand, not five (DEC-2011)
      await page.getByLabel('Calorias', { exact: true }).fill(kcal);
      await page.getByRole('button', { name: 'Registrar' }).click();
      await expect(main(page).getByRole('alert')).toHaveText('Informe de 1 a 5.000 kcal.');
      await expect(page.getByRole('heading', { level: 1, name: 'Calorias rápidas' })).toBeVisible();
    }
    await page.getByLabel('Calorias', { exact: true }).fill('250');
    await page.getByLabel('Proteína (opcional)').fill('8');
    await page.getByRole('button', { name: 'Registrar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Café na padaria registrado no almoço.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(meal(page, 'Almoço').getByRole('button', { name: /^Café na padaria, .*250 kcal$/ })).toBeVisible();
    await expect(total(page, 'Almoço')).toContainText(/(^|\D)250\s*kcal/);
  });

  await test.step('nutrientes de hoje somam os registros, com a proteína das calorias rápidas (DIARIO-012 C01, DIARIO-007 C02)', async () => {
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Nutrientes de hoje' }).click();
    const nutrients = page.getByRole('region', { name: 'Nutrientes de hoje' });
    const value = (term) => nutrients.getByRole('term').filter({ hasText: new RegExp(`^${term}`) }).locator('xpath=following-sibling::*[1]');
    await expect(value('Calorias')).toHaveText('371 kcal');
    await expect(value('Proteína')).toHaveText('13 g');
    await expect(nutrients.getByRole('term').filter({ hasText: /^Sódio/ })).toMatchAriaSnapshot('- term: Sódio *');
    await expect(nutrients).toContainText('* Parcial: 1 item sem colesterol, sódio e potássio');
  });

  await test.step('alterar as calorias rápidas: cada valor muda sozinho, e fora do limite não salva (DIARIO-020 C01, C02, C03, C04 e C06)', async () => {
    const quick = (name, kcal) => meal(page, 'Almoço').getByRole('button', { name: new RegExp(`^${name}, .*${kcal} kcal$`) });
    const kcal = page.getByLabel('Calorias', { exact: true });
    const protein = page.getByLabel('Proteína (opcional)');
    const fat = page.getByLabel('Gordura (opcional)');
    const description = page.getByLabel('Descrição (opcional)');
    const save = () => main(page).getByRole('button', { name: 'Salvar', exact: true }).click();
    const edit = async (name, value) => {
      await quick(name, value).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Alterar registro' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Alterar registro' })).toBeVisible();
    };
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await edit('Café na padaria', 250);
    await expect(kcal).toHaveValue('250');
    await expect(protein).toHaveValue('8');
    await expect(fat).toHaveValue('');
    for (const value of ['', '0', '5001']) {
      await kcal.fill(value);
      await save();
      await expect(main(page).getByRole('alert')).toHaveText('Informe de 1 a 5.000 kcal.');
    }
    await kcal.fill('300');
    await save();
    await expect(quick('Café na padaria', 300)).toBeVisible();
    // The calories changed alone; now a macro alone, and another one filled.
    await edit('Café na padaria', 300);
    await expect(protein).toHaveValue('8');
    await protein.fill('12');
    await fat.fill('10');
    await save();
    await edit('Café na padaria', 300);
    await expect(protein).toHaveValue('12');
    await expect(fat).toHaveValue('10');
    await fat.fill('');
    await description.fill('Lanche na padaria');
    await save();
    await edit('Lanche na padaria', 300);
    await expect(fat).toHaveValue('');
    await expect(protein).toHaveValue('12');
    await description.fill('');
    await save();
    // Back to the values the next steps count on.
    await edit('Calorias rápidas', 300);
    await description.fill('Café na padaria');
    await kcal.fill('250');
    await protein.fill('8');
    await save();
    await expect(quick('Café na padaria', 250)).toBeVisible();
  });

  await test.step('editar a quantidade e mover para outra refeição (DIARIO-008 C01 e C02)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await itemMenu(page, 'Bananas, cruas, 80 g, 71 kcal', /^Alterar quantidade/);
    const edit = main(page).getByRole('region', { name: 'Bananas, cruas' });
    // The point before three digits is a thousand: 1.500 g, not 1,5 g (DEC-2011).
    await edit.getByLabel('Quantidade').fill('1.500');
    await expect(edit).toContainText('1.335kcal');
    await main(page).getByRole('button', { name: 'Salvar', exact: true }).click();
    await itemMenu(page, 'Bananas, cruas, 1.500 g, 1.335 kcal', /^Alterar quantidade/);
    await expect(edit.getByLabel('Quantidade')).toHaveValue('1500');
    await edit.getByLabel('Quantidade').fill('100');
    await expect(edit).toContainText('89kcal');
    await edit.getByRole('combobox', { name: 'Refeição' }).selectOption({ label: 'Jantar' });
    await main(page).getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(meal(page, 'Jantar').getByRole('button', { name: 'Bananas, cruas, 100 g, 89 kcal' })).toBeVisible();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: /^Bananas, cruas/ })).toHaveCount(0);
    await expect(summary(page)).toContainText('389');
  });

  await test.step('remover sem confirmação, com Desfazer (DIARIO-008 C03)', async () => {
    await itemMenu(page, 'Iogurte, natural, desnatado, 100 g, 50 kcal', 'Remover');
    const undo = page.getByRole('status').filter({ hasText: 'Item removido.' });
    await expect(undo.getByRole('button', { name: 'Desfazer' })).toBeVisible();
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: /^Iogurte/ })).toHaveCount(0);
    await undo.getByRole('button', { name: 'Desfazer' }).click();
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: 'Iogurte, natural, desnatado, 100 g, 50 kcal' })).toBeVisible();
    await itemMenu(page, 'Iogurte, natural, desnatado, 100 g, 50 kcal', 'Remover');
    await expect(meal(page, 'Lanche da tarde').getByRole('button', { name: /^Iogurte/ })).toHaveCount(0);
  });

  await test.step('favorito vai para a aba Favoritos; Recentes traz a última quantidade (DIARIO-009 C01 e C02)', async () => {
    await itemMenu(page, 'Bananas, cruas, 100 g, 89 kcal', 'Marcar como favorito');
    await meal(page, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    await expect(page.getByRole('tab', { name: 'Recentes' })).toHaveAttribute('aria-selected', 'true');
    await expect(main(page).getByRole('button', { name: /^Bananas, cruas 100 g · 89 kcal/ })).toBeVisible();
    await page.getByRole('tab', { name: 'Favoritos' }).click();
    await expect(main(page).getByRole('button', { name: /^Bananas, cruas / })).toBeVisible();
  });

  await test.step('copiar o café da manhã de ontem soma aos itens de hoje (DIARIO-010 C01 e C02)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await meal(page, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    await chooseFood(page, 'iogurte natural desnatado', 'Iogurte, natural, desnatado');
    await register(page, { amount: 100, unit: 'gramas' });
    // "Registrar" waits for the food and the restrictions (RN-ALI-RESTRICAO-006): leaving before the notice records nothing.
    await expect(page.getByRole('status').filter({ hasText: 'Iogurte, natural, desnatado registrado no café da manhã.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: 'Iogurte, natural, desnatado, 100 g, 50 kcal' })).toBeVisible();
    await meal(page, 'Café da manhã').getByRole('button', { name: 'Copiar de outro dia' }).click();
    const copy = page.getByRole('dialog', { name: /^Copiar para o café da manhã/ });
    await copy.getByRole('button', { name: /Ontem/ }).click();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: 'Bananas, cruas, 100 g, 89 kcal' })).toBeVisible();
    await expect(meal(page, 'Café da manhã').getByRole('button', { name: 'Iogurte, natural, desnatado, 100 g, 50 kcal' })).toBeVisible();
    await expect(total(page, 'Café da manhã')).toContainText(/(^|\D)139\s*kcal/);
    await expect(copy).toBeHidden(); // it closes after the day is read again, and the next step goes offline
  });

  await test.step('sem conexão o diário fica só leitura: o dia guardado com o aviso, sem o botão de adicionar; remover e Adicionar avisam e não enviam; com a conexão de volta, remove (RN-ALI-DIARIO-019)', async () => {
    const banner = main(page).getByText('Sem conexão. Você vê o diário guardado neste aparelho; para registrar ou alterar, conecte-se.');
    const offlineNotice = page.getByRole('status').filter({ hasText: 'Sem conexão. Tente quando estiver online' });
    const yogurt = meal(page, 'Café da manhã').getByRole('button', { name: 'Iogurte, natural, desnatado, 100 g, 50 kcal' });
    await page.context().setOffline(true);
    await expect(banner).toBeVisible();
    await expect(yogurt).toBeVisible();
    await expect(page.getByRole('button', { name: 'Adicionar', exact: true })).toHaveCount(0);
    await itemMenu(page, 'Iogurte, natural, desnatado, 100 g, 50 kcal', 'Remover');
    await expect(offlineNotice).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();
    await expect(yogurt).toBeVisible();
    await meal(page, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
    await page.context().setOffline(false);
    await expect(banner).toBeHidden();
    await expect(page.getByRole('button', { name: 'Adicionar', exact: true })).toBeVisible();
    await itemMenu(page, 'Iogurte, natural, desnatado, 100 g, 50 kcal', 'Remover');
    await expect(yogurt).toHaveCount(0);
  });
});
