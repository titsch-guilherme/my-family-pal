// Journey 04 — The nutrition target of a member (module 02, nutrition). Black box against the real dev environment
// (ADR-0066): an empty test account creates its family, sets its own target in grams, then by calories and %,
// restores the default split, reads the history, follows the target in the diary (remaining, macros, recommended range,
// above the target), keeps a partial target and removes it. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-MACRO-001   · C01 Meta completa; C02 Meta parcial; C03 Valor inválido
//   RF-ALI-MACRO-003   · C01 Ver a própria meta; C02 Sem meta
//   RF-ALI-MACRO-008   · C01 Histórico
//   RF-ALI-MACRO-009   · C01 Meta por calorias; C02 Soma diferente de 100%; C03 Mudar só as calorias; C04 Trocar de modo
//   RF-ALI-MACRO-011   · C01 Restaurar
//   RF-ALI-DIARIO-001  · C01 Dia com registros e meta completa; C02 Acima da meta
//   RF-ALI-DIARIO-013  · C01 Faixa no jantar
//   RF-ALI-DIARIO-014  · C01 Resumo com meta; C02 Ajustar a meta pelo resumo
// Out of this list: the menu
// after removing the target and the color of "Acima" (no journey checks them yet).
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const target = (page) => page.getByRole('region', { name: 'Meta diária' });
const macro = (region, term) => region.getByRole('term').filter({ hasText: new RegExp(`^${term}$`) }).locator('xpath=following-sibling::*').last();

const share = (region, term) => region.getByRole('term').filter({ hasText: new RegExp(`^${term}$`) }).locator('xpath=following-sibling::*').first();

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

const quickCalories = async (page, meal, { description, kcal, carbs, protein, fat }) => {
  await page.getByRole('article', { name: meal }).getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('button', { name: 'Calorias rápidas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Calorias rápidas' })).toBeVisible();
  await page.getByLabel('Descrição (opcional)').fill(description);
  await page.getByLabel('Calorias', { exact: true }).fill(String(kcal));
  if (carbs) await page.getByLabel('Carboidrato (opcional)').fill(String(carbs));
  if (protein) await page.getByLabel('Proteína (opcional)').fill(String(protein));
  if (fat) await page.getByLabel('Gordura (opcional)').fill(String(fat));
  await page.getByRole('button', { name: 'Registrar' }).click();
  await expect(page.getByRole('status').filter({ hasText: `${description} registrado` })).toBeVisible();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

test('[RF-ALI-MACRO-001][RF-ALI-MACRO-003][RF-ALI-MACRO-008][RF-ALI-MACRO-009][RF-ALI-MACRO-011][RF-ALI-DIARIO-001][RF-ALI-DIARIO-013][RF-ALI-DIARIO-014] 04 meta nutricional', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e abre a meta pelo diário; sem meta, a tela explica para que ela serve (MACRO-003 C02)', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await openDiary(page);
    await summary(page).getByRole('link', { name: 'Definir meta' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Você ainda não tem meta' })).toBeVisible();
    await expect(main(page)).toContainText('Com uma meta, o diário mostra quanto falta e o cardápio calcula as suas porções.');
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alterar meta' })).toBeVisible();
  });

  await test.step('em branco ou negativo não salva e diz o erro (MACRO-001 C03)', async () => {
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(main(page).getByRole('alert')).toHaveText('Preencha pelo menos um macro.');
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('-5');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(main(page).getByRole('alert')).toContainText('Use gramas inteiros');
    await expect(page.getByRole('heading', { level: 1, name: 'Alterar meta' })).toBeVisible();
  });

  await test.step('meta completa em gramas: calorias derivadas, data, quem alterou e o aviso de saúde (MACRO-001 C01, MACRO-003 C01)', async () => {
    await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('300');
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('160');
    await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill('70');
    await expect(page.getByText(/^Total: 2\.470 kcal/)).toBeVisible();
    // The notice shows on the form, on the first definition and on every edit (RN-ALI-MACRO-004, DIV-327).
    await expect(main(page)).toContainText('A meta é um ponto de partida e não substitui a orientação de um profissional de saúde.');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await expect(target(page)).toContainText('2.470kcal');
    await expect(macro(target(page), 'Carboidrato')).toHaveText('300 g');
    await expect(macro(target(page), 'Proteína')).toHaveText('160 g');
    await expect(macro(target(page), 'Gordura')).toHaveText('70 g');
    await expect(target(page)).toContainText(/Última alteração: .+ · você/);
  });

  await test.step('calorias e %: soma diferente de 100% trava o Salvar; 2.000 kcal em 50/20/30 vira 250/100/67 g (MACRO-009 C02 e C01)', async () => {
    await main(page).getByRole('link', { name: 'Alterar a meta' }).click();
    await page.getByRole('radio', { name: 'Calorias e %' }).check();
    await page.getByLabel('Calorias por dia').fill('2000');
    await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('50');
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('25');
    await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill('30');
    // The ring stays with the sum in its center and in its name (MACRO-009 C02).
    await expect(main(page).getByRole('img', { name: '105%. Carboidrato 50%, proteína 25%, gordura 30% das calorias' })).toBeVisible();
    await expect(main(page).getByText('105%', { exact: true })).toBeVisible();
    await expect(main(page)).toContainText('Ajuste para somar 100%');
    await expect(page.getByRole('button', { name: 'Salvar' })).toBeDisabled();
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('20');
    await expect(main(page)).toContainText('Em gramas: 250 g · 100 g · 67 g.');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(target(page)).toContainText('2.000kcal');
    await expect(macro(target(page), 'Carboidrato')).toHaveText('250 g');
    await expect(macro(target(page), 'Proteína')).toHaveText('100 g');
    await expect(macro(target(page), 'Gordura')).toHaveText('67 g');
    await expect(target(page).getByRole('img', { name: 'Carboidrato 50%, proteína 20%, gordura 30% das calorias' })).toBeVisible();
    // Each macro reads its share and its grams (MACRO-009 C01).
    for (const [term, part] of [['Carboidrato', '50%'], ['Proteína', '20%'], ['Gordura', '30%']]) await expect(share(target(page), term)).toHaveText(part);
  });

  await test.step('mudar só as calorias mantém 50/20/30; voltar a Gramas mostra os gramas atuais (MACRO-009 C03 e C04)', async () => {
    await main(page).getByRole('link', { name: 'Alterar a meta' }).click();
    await expect(page.getByRole('radio', { name: 'Calorias e %' })).toBeChecked();
    await page.getByLabel('Calorias por dia').fill('1800');
    await expect(page.getByRole('textbox', { name: 'Carboidrato', exact: true })).toHaveValue('50');
    await expect(page.getByRole('textbox', { name: 'Proteína', exact: true })).toHaveValue('20');
    await expect(page.getByRole('textbox', { name: 'Gordura', exact: true })).toHaveValue('30');
    await expect(main(page)).toContainText('Em gramas: 225 g · 90 g · 60 g.');
    await page.getByRole('radio', { name: 'Gramas' }).check();
    await expect(page.getByRole('textbox', { name: 'Carboidrato', exact: true })).toHaveValue('225');
    await expect(page.getByRole('textbox', { name: 'Proteína', exact: true })).toHaveValue('90');
    await expect(page.getByRole('textbox', { name: 'Gordura', exact: true })).toHaveValue('60');
  });

  await test.step('restaurar a distribuição padrão mantém as calorias (MACRO-011 C01)', async () => {
    await page.getByRole('radio', { name: 'Calorias e %' }).check();
    await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('40');
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('30');
    await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill('30');
    await page.getByRole('button', { name: /^Restaurar a distribuição do objetivo/ }).click();
    await expect(page.getByRole('textbox', { name: 'Carboidrato', exact: true })).toHaveValue('50');
    await expect(page.getByRole('textbox', { name: 'Proteína', exact: true })).toHaveValue('20');
    await expect(page.getByRole('textbox', { name: 'Gordura', exact: true })).toHaveValue('30');
    await expect(page.getByLabel('Calorias por dia')).toHaveValue('1800');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(target(page)).toContainText('1.800kcal');
    await expect(macro(target(page), 'Carboidrato')).toHaveText('225 g');
    await expect(macro(target(page), 'Proteína')).toHaveText('90 g');
    await expect(macro(target(page), 'Gordura')).toHaveText('60 g');
  });

  await test.step('histórico com cada versão, data, valores e quem alterou (MACRO-008 C01)', async () => {
    await main(page).getByRole('link', { name: 'Histórico de alterações' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Histórico da meta' })).toBeVisible();
    const versions = main(page).getByRole('listitem');
    await expect(versions).toHaveCount(3);
    await expect(versions.nth(0)).toHaveText(/1\.800 kcal · 50\/20\/30\s*\d+ (de )?\S+ · você$/);
    await expect(versions.nth(1)).toHaveText(/2\.000 kcal · 50\/20\/30\s*\d+ (de )?\S+ · você$/);
    // The first target was typed in grams, so it reads as it was created.
    await expect(versions.nth(2)).toHaveText(/^Meta criada: 300 g C · 160 g P · 70 g G\s*\d+ (de )?\S+ · você$/);
    await page.goBack();
  });

  await test.step('diário com meta: consumido, restam, meta, barras por macro e a faixa do jantar; Ajustar meta abre a meta (DIARIO-014 C01 e C02, DIARIO-001 C01, DIARIO-013 C01)', async () => {
    await openDiary(page);
    await quickCalories(page, 'Café da manhã', { description: 'Café da padaria', kcal: 420, carbs: 50, protein: 25, fat: 12 });
    await openDiary(page);
    await expect(summary(page)).toContainText(/Consumido\s*420/);
    await expect(summary(page).getByRole('img', { name: 'Consumido 420 de 1.800 kcal' })).toContainText(/Restam\s*1\.380/);
    await expect(summary(page)).toContainText(/Meta\s*1\.800/);
    await expect(summary(page).getByRole('progressbar', { name: 'Carboidrato: 50 de 225 g' })).toBeVisible();
    await expect(summary(page).getByRole('progressbar', { name: 'Proteína: 25 de 90 g' })).toBeVisible();
    await expect(summary(page).getByRole('progressbar', { name: 'Gordura: 12 de 60 g' })).toBeVisible();
    await expect(summary(page)).toContainText('50 / 225 g');
    await expect(summary(page)).toContainText('25 / 90 g');
    await expect(summary(page)).toContainText('12 / 60 g');
    for (const meal of ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Lanche da noite']) await expect(page.getByRole('article', { name: meal })).toBeVisible();
    await expect(page.getByRole('article', { name: 'Café da manhã' }).getByRole('button', { name: /^Café da padaria, .*420 kcal$/ })).toBeVisible();
    for (const [meal, kcal] of [['Café da manhã', 420], ['Almoço', 0], ['Lanche da tarde', 0], ['Lanche da noite', 0]]) {
      await expect(page.getByRole('article', { name: meal }).getByRole('link', { name: new RegExp(`^${meal} `) })).toHaveAccessibleName(new RegExp(` ${kcal} kcal( .*)?$`));
    }
    await expect(page.getByRole('article', { name: 'Jantar' })).toContainText('Recomendado 450 a 630 kcal');
    await summary(page).getByRole('link', { name: 'Ajustar meta' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
  });

  await test.step('acima da meta: Acima e +150 kcal no lugar de Restam (DIARIO-001 C02)', async () => {
    await openDiary(page);
    await quickCalories(page, 'Jantar', { description: 'Pizza', kcal: 1530 });
    await openDiary(page);
    await expect(summary(page)).toContainText('Acima');
    await expect(summary(page)).toContainText(/\+150\s*kcal/);
    await expect(summary(page)).not.toContainText('Restam');
  });

  await test.step('meta parcial: só proteína, sem calorias (MACRO-001 C02)', async () => {
    await summary(page).getByRole('link', { name: 'Ajustar meta' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
    await main(page).getByRole('link', { name: 'Alterar a meta' }).click();
    await page.getByRole('radio', { name: 'Gramas' }).check();
    await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('');
    await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill('');
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('160');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(macro(target(page), 'Proteína')).toHaveText(/160 g/);
    await expect(target(page)).not.toContainText('kcal');
  });

  await test.step('remover a meta com confirmação', async () => {
    await main(page).getByRole('button', { name: 'Remover a meta' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: /Remover/ }).click();
    await expect(page.getByRole('heading', { name: 'Você ainda não tem meta' })).toBeVisible();
  });
});
