// Journey 08 — The suggested nutrition target (module 02, nutrition). Black box against the real dev environment
// (ADR-0066). Marina, an adult with an empty test account, calculates her target from the weight goal: first without
// height, sex and birth date, then with them; uses the suggestion, opens the calculation again over the weight goal that
// now exists, hits the safety floor and records a new weight. Guilherme, in
// another empty account, gives his resting energy, keeps his weight, sets a target by hand that never asks to be
// recalculated, and opens the target of his dependent Lia. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-MACRO-010   · C01 Perder peso; C02 Cria o objetivo; C03 Com objetivo de peso; C04 Gasto em repouso informado; C05 Ritmos aceitos; C06 Manter o peso;
//                        C07 Piso de segurança; C08 Falta altura, sexo ou idade; C09 Dependente
//   RF-ALI-MACRO-012   · C01 Peso mudou; C02 Meta manual
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const target = (page) => page.getByRole('region', { name: 'Meta diária' });
const suggestion = (page) => page.getByRole('region', { name: 'Meta sugerida' });
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const whose = (page, name) => main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name });
const field = (page, name) => page.getByRole('textbox', { name });
const SETTLED = { timeout: 20_000 };

/** The birth date of someone who turned `years` a month ago, as the date field takes it. */
const bornYearsAgo = (years) => {
  const day = new Date();
  day.setFullYear(day.getFullYear() - years);
  day.setMonth(day.getMonth() - 1);
  return day.toISOString().slice(0, 10);
};

const start = async (page, env, accounts, name) => {
  const account = await accounts.create(name);
  await openSignIn(page, env);
  await signInWithPassword(page, account);
  await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
  await page.getByRole('button', { name: 'Criar família' }).click();
  await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
  // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
  await page.reload();
};

const openTargets = async (page) => {
  await nav(page).getByRole('link', { name: 'Alimentação' }).click();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
  await summary(page).getByRole('link', { name: /^(Definir|Ajustar) meta$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
};

const openCalculation = async (page, link) => {
  await main(page).getByRole('link', { name: link }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Calcular meta' })).toBeVisible();
};

const recordWeight = async (page, kg) => {
  await nav(page).getByRole('link', { name: 'Saúde' }).click();
  await sections(page).getByRole('link', { name: 'Medidas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Medidas' })).toBeVisible();
  await main(page).getByRole('button', { name: 'Registrar medida' }).click();
  const sheet = page.getByRole('dialog', { name: 'Registrar medida' });
  await sheet.getByRole('textbox', { name: 'Peso' }).fill(String(kg));
  await sheet.getByRole('button', { name: 'Salvar registro' }).click();
  await expect(page.getByText('Registro salvo.', { exact: true })).toBeVisible();
};

test('[RF-ALI-MACRO-010][RF-ALI-MACRO-012] 08 meta sugerida', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia da Marina; entra, aceita os termos, cria a família e abre Calcular meta', async () => {
    await start(page, env, accounts, 'Marina Teste');
    await openTargets(page);
    await expect(page.getByRole('heading', { name: 'Você ainda não tem meta' })).toBeVisible();
    await openCalculation(page, 'Calcular uma sugestão');
  });

  await test.step('sem altura, sexo e nascimento: o app pede esses dados para a conta, diz para que servem e não calcula; a meta manual continua lá (MACRO-010 C08)', async () => {
    await field(page, 'Peso atual (kg)').fill('72');
    await field(page, 'Peso alvo (kg)').fill('68');
    await expect(main(page)).toContainText('Para a conta pelo perfil, o app precisa de altura, sexo e data de nascimento. O que você informar aqui fica no seu perfil de saúde.');
    await expect(field(page, 'Altura (cm)')).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Sexo para a equação' })).toBeVisible();
    await expect(field(page, 'Data de nascimento')).toBeVisible();
    await expect(main(page)).toContainText('Sem esses dados, o cálculo não é feito. A meta manual continua disponível.');
    await expect(suggestion(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Usar esta meta' })).toBeDisabled();
  });

  await test.step('os ritmos: 0,5%, 0,75% e 1% do peso por semana, cada um em kg, com 0,5% como o recomendado (MACRO-010 C05)', async () => {
    const pace = page.getByRole('combobox', { name: 'Ritmo por semana' });
    await expect(pace.getByRole('option')).toHaveText(['0,5% do peso · 0,36 kg', '0,75% do peso · 0,54 kg', '1% do peso · 0,72 kg']);
    await expect(pace.getByRole('option', { name: '0,5% do peso · 0,36 kg' })).toHaveJSProperty('selected', true);
    await expect(main(page)).toContainText('0,5% do peso por semana é o ritmo recomendado.');
  });

  await test.step('perder peso: a conta (2.190 kcal de gasto menos 396 kcal pelo ritmo), 1.800 kcal na distribuição de Perder peso, o aviso de saúde, Usar esta meta e Ajustar (MACRO-010 C01)', async () => {
    await expect(page.getByRole('radio', { name: /^Perder peso/ })).toBeChecked();
    await field(page, 'Altura (cm)').fill('165');
    await page.getByRole('combobox', { name: 'Sexo para a equação' }).selectOption('Feminino');
    await field(page, 'Data de nascimento').fill(bornYearsAgo(35));
    await expect(page.getByRole('combobox', { name: 'Nível de atividade' })).toHaveValue(/moderate/i);
    await expect(suggestion(page)).toContainText('Gasto estimado 2.190 kcal por dia (1.415 em repouso × 1,55, moderado), menos 396 kcal pelo ritmo (0,5% de 72 kg = 0,36 kg por semana)', SETTLED);
    await expect(suggestion(page)).toContainText(/1\.800\s*kcal por dia/);
    await expect(suggestion(page).getByRole('img', { name: 'Carboidrato 45%, proteína 25%, gordura 30% das calorias' })).toBeVisible();
    await expect(main(page)).toContainText('A sugestão usa o seu objetivo de peso da área de saúde e o que estiver no perfil. Ela é um ponto de partida, não uma orientação profissional.');
    await expect(suggestion(page).getByRole('button', { name: 'Ajustar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Usar esta meta' })).toBeEnabled();
  });

  await test.step('usar a sugestão: a meta passa a ser 1.800 kcal, sugerida a partir do objetivo de peso; o objetivo de 68 kg aparece em Saúde', async () => {
    await page.getByRole('button', { name: 'Usar esta meta' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await expect(target(page)).toContainText('1.800kcal');
    await expect(target(page)).toContainText(/Sugerida em \d+ \S+ a partir do objetivo “Chegar a 68 kg”\./);
    await nav(page).getByRole('link', { name: 'Saúde' }).click();
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    // "O objetivo de peso 'Chegar a 68 kg' é criado no módulo Saúde" (MACRO-010 C02).
    await expect(page.getByRole('progressbar', { name: 'Chegar a 68 kg: 0% concluído' })).toBeVisible(SETTLED);
  });

  await test.step('com o objetivo de peso, a conta já traz Perder peso e pede só o ritmo e o nível de atividade', async () => {
    await openTargets(page);
    await openCalculation(page, 'Calcular uma meta sugerida');
    await expect(page.getByRole('radio', { name: /^Perder peso/ })).toBeChecked();
    await expect(field(page, 'Peso atual (kg)')).toHaveCount(0);
    await expect(field(page, 'Peso alvo (kg)')).toHaveCount(0);
    await expect(field(page, 'Altura (cm)')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Ritmo por semana' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Nível de atividade' })).toBeVisible();
    // "O app já traz 'Perder peso' e o alvo de 68 kg" (MACRO-010 C03).
    await expect(main(page)).toContainText('Seu objetivo de peso: “Chegar a 68 kg”.');
  });

  await test.step('piso de segurança: sedentária, a 1% por semana a conta fica abaixo do piso; o app sugere o piso, explica e indica um ritmo menor (MACRO-010 C07)', async () => {
    await page.getByRole('combobox', { name: 'Ritmo por semana' }).selectOption({ index: 2 });
    await page.getByRole('combobox', { name: 'Nível de atividade' }).selectOption({ index: 0 });
    await expect(suggestion(page)).toContainText(/O app não sugere menos que 1\.200 kcal por dia\. Com um ritmo menor, a conta fica acima desse piso\./, SETTLED);
    await expect(suggestion(page)).toContainText(/1\.200\s*kcal por dia/);
    await main(page).getByRole('link', { name: 'Voltar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
    await expect(target(page)).toContainText('1.800kcal');
  });

  await test.step('o peso mudou: com 70 kg registrados, a meta continua a mesma', async () => {
    await recordWeight(page, 70);
    // The new weight reaches the nutrition service through the event bus: the notice is read when the screen opens,
    // so reopen it until the weight has arrived instead of failing on the first read (review of PR 470).
    await expect(async () => {
      await openTargets(page);
      await expect(target(page)).toContainText('1.800kcal');
      // "A tela de metas avisa que a meta sugerida usou o peso de 72 kg" (MACRO-012 C01).
      await expect(main(page)).toContainText(/Sua meta sugerida usou o peso de .+ \(72 kg\)\. Hoje o registro é 70 kg\. Quer recalcular\?/, { timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
  });
});

test('[RF-ALI-MACRO-010][RF-ALI-MACRO-012] 08 meta sugerida, gasto informado, meta manual e dependente', async ({ page, env, accounts }) => {
  await test.step('pré-voo: conta de teste vazia do Guilherme, com a dependente Lia', async () => {
    await start(page, env, accounts, 'Guilherme Teste');
    await nav(page).getByRole('link', { name: 'Família' }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await page.getByRole('checkbox', { name: /É dependente/ }).check();
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText('Perfil de Lia criado.')).toBeVisible();
    await openTargets(page);
    await openCalculation(page, 'Calcular uma sugestão');
  });

  await test.step('gasto em repouso informado: 1.750 kcal vezes o fator do nível, sem pedir altura, sexo nem nascimento (MACRO-010 C04)', async () => {
    await field(page, 'Peso atual (kg)').fill('80');
    await field(page, 'Peso alvo (kg)').fill('75');
    await page.getByRole('radio', { name: /^Informar meu gasto em repouso/ }).check();
    await field(page, 'Gasto em repouso (kcal por dia)').fill('1750');
    await expect(field(page, 'Altura (cm)')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Sexo para a equação' })).toHaveCount(0);
    await expect(field(page, 'Data de nascimento')).toHaveCount(0);
    await expect(suggestion(page)).toContainText('Gasto estimado 2.710 kcal por dia (1.750 em repouso × 1,55, moderado), menos 440 kcal pelo ritmo (0,5% de 80 kg = 0,4 kg por semana)', SETTLED);
    await expect(suggestion(page)).toContainText(/2\.270\s*kcal por dia/);
  });

  await test.step('manter o peso: sem alvo nem ritmo, a sugestão é o gasto estimado (MACRO-010 C06)', async () => {
    await page.getByRole('radio', { name: /^Manter peso/ }).check();
    await expect(field(page, 'Peso alvo (kg)')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Ritmo por semana' })).toHaveCount(0);
    await expect(suggestion(page)).toContainText(/^Gasto estimado 2\.710 kcal por dia \(1\.750 em repouso × 1,55, moderado\)Meta sugerida/, SETTLED);
    await expect(suggestion(page)).toContainText(/2\.710\s*kcal por dia/);
  });

  await test.step('meta definida à mão: com um peso novo registrado, nenhum aviso de recálculo aparece (MACRO-012 C02)', async () => {
    await main(page).getByRole('link', { name: 'Voltar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('250');
    await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('150');
    await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill('70');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(target(page)).toContainText('2.230kcal');
    await recordWeight(page, 78);
    await openTargets(page);
    await expect(target(page)).toContainText('2.230kcal');
    await expect(main(page)).not.toContainText('Quer recalcular?');
    await expect(main(page).getByRole('button', { name: 'Recalcular' })).toHaveCount(0);
  });

  await test.step('a meta da dependente Lia não oferece Calcular meta e diz por quê (MACRO-010 C09)', async () => {
    await nav(page).getByRole('link', { name: 'Diário' }).click();
    await whose(page, 'Lia').click();
    await summary(page).getByRole('link', { name: 'Definir meta' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Alterar a meta da Lia' })).toBeVisible();
    await expect(main(page)).toContainText('Para dependentes o app não calcula sugestão: a meta é a que um adulto da família definir.');
    await expect(main(page).getByRole('link', { name: /Calcular/ })).toHaveCount(0);
    await expect(main(page).getByRole('button', { name: /Calcular/ })).toHaveCount(0);
  });
});
