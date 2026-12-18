// Journey 08 of module 03 — Body assessments and the estimated body fat (web). Black box against the real dev
// environment (ADR-0066): an empty test account creates its family with a dependent and a waist goal, looks at the
// protocols, records a 3-skinfold assessment (with its limits and the free assessment), answers sex and birth date
// once, reads the estimate, sees the profile filled in on another device, records circumferences that move the goal and
// a skinfold assessment for the dependent. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-PROGRESSO-007 · C01 Avaliação de 3 dobras; C02 Avaliação de 7 dobras; C03 Circunferências;
//                          C04 Protocolo incompleto; C05 Medida fora do limite; C06 Conta para os objetivos
//   RF-SAU-PROGRESSO-008 · C01 Estimativa a partir de 3 dobras; C02 Falta sexo ou data de nascimento;
//                          C03 Perfil de saúde já preenchido; C04 Dependente; C05 Sempre estimado
// Stays out of the assertions: the goals list card still shows the starting 95,0 cm and 0% right after the assessment
// (DIV-216); C06 is read on the goal itself, which already shows 92,0 cm.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const NAME = 'Guilherme Teste';
const DEPENDENT = 'Theo';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const whose = (page, name) => main(page).getByRole('group', { name: 'De quem são os dados' }).getByRole('link', { name });
const field = (page, name) => main(page).getByRole('textbox', { name, exact: true });
const SETTLED = { timeout: 20_000 };

const openMeasurements = async (page) => {
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Medidas' }).click();
  await expect(title(page, 'Medidas')).toBeVisible();
};

const newAssessment = async (page, protocol) => {
  await main(page).getByRole('link', { name: 'Nova avaliação' }).click();
  await expect(title(page, 'Nova avaliação')).toBeVisible();
  await tick(main(page).getByRole('radio', { name: protocol }));
  await main(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(main(page).getByText(/^Passo 2 de 2 · /)).toBeVisible();
};

const confirmSave = async (page) => {
  const confirm = page.getByRole('dialog', { name: /^Salvar a avaliação de \d+ \S+\?$/ });
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Salvar' }).click();
  await expect(page).toHaveURL(/\/measurements\/assessment\/[\w-]+(\?member=\w+)?$/);
};

test('[RF-SAU-PROGRESSO-007][RF-SAU-PROGRESSO-008] 08 avaliação corporal', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create(NAME);

  await test.step('pré-voo: conta vazia; família com o dependente Theo e o objetivo de cintura em 86 cm', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill(DEPENDENT);
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await main(page).getByRole('button', { name: 'Criar o primeiro objetivo' }).click();
    await tick(main(page).getByRole('radio', { name: /^Medida corporal/ }));
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await expect(main(page).getByRole('radio', { name: /^Cintura/ })).toBeChecked();
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('textbox', { name: 'Valor de partida' }).fill('95');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('86');
    await page.getByRole('textbox', { name: 'Nome do objetivo' }).fill('Cintura em 86 cm');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(main(page).getByRole('link', { name: /^Cintura em 86 cm/ })).toBeVisible(SETTLED);
  });

  await test.step('7 dobras pede peitoral, axilar média, tríceps, subescapular, abdominal, supra-ilíaca e coxa (PROGRESSO-007 C02)', async () => {
    await openMeasurements(page);
    await newAssessment(page, /^7 dobras/);
    const labels = await main(page).getByRole('textbox').evaluateAll((boxes) => boxes.map((box) => box.labels?.[0]?.textContent?.trim()));
    expect(labels).toEqual(['Peitoral', 'Axilar média', 'Tríceps', 'Subescapular', 'Abdominal', 'Supra-ilíaca', 'Coxa']);
    await main(page).getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('sem sexo e data de nascimento, o app pergunta e explica; sem resposta, salva as dobras sem a estimativa (PROGRESSO-008 C02)', async () => {
    await openMeasurements(page);
    await newAssessment(page, /^3 dobras/);
    await field(page, 'Peitoral').fill('12,0');
    await field(page, 'Abdominal').fill('22,5');
    await field(page, 'Coxa').fill('15,0');
    await main(page).getByRole('button', { name: 'Salvar avaliação' }).click();
    await expect(main(page).getByText('Antes de calcular')).toBeVisible();
    await expect(main(page).getByRole('status').filter({ hasText: 'Para estimar' })).toHaveText('Para estimar a gordura, a conta usa o sexo e a data de nascimento do seu perfil de saúde. Confira ou altere; o que você informar fica guardado para as próximas contas.');
    await main(page).getByRole('button', { name: 'Calcular e salvar' }).click();
    const confirm = page.getByRole('dialog', { name: /^Salvar a avaliação/ });
    await expect(confirm).toContainText('Cada medida vira um registro no histórico.');
    await expect(confirm).not.toContainText('gordura');
    await confirmSave(page);
    await expect(main(page).getByRole('list').getByRole('listitem')).toHaveCount(3);
    await expect(main(page)).not.toContainText('Gordura corporal');
  });

  await test.step('3 dobras: peitoral, abdominal e coxa em mm, com o "como medir"; 120 mm é recusado (PROGRESSO-007 C05)', async () => {
    await openMeasurements(page);
    await newAssessment(page, /^3 dobras/);
    await expect(main(page).getByText('Passo 2 de 2 · 3 dobras (homens)')).toBeVisible();
    for (const [name, how] of [['Peitoral', 'Dobra diagonal entre a axila e o mamilo.'], ['Abdominal', 'Dobra vertical a 2 cm do lado do umbigo.'], ['Coxa', 'Dobra vertical na frente da coxa']]) {
      await expect(field(page, name)).toBeVisible();
      await expect(main(page).getByText(how, { exact: false })).toBeVisible();
    }
    await expect(main(page).getByText('mm', { exact: true })).toHaveCount(3);
    await field(page, 'Peitoral').fill('120');
    await expect(main(page).getByRole('alert')).toHaveText('Entre 2 e 80 mm. Confira se a medida está em milímetros.');
    await expect(main(page).getByRole('button', { name: 'Salvar avaliação' })).toBeDisabled();
  });

  await test.step('coxa em branco: obrigatória no protocolo, com a saída de salvar como avaliação livre (PROGRESSO-007 C04)', async () => {
    await field(page, 'Peitoral').fill('12,0');
    await field(page, 'Abdominal').fill('22,5');
    await main(page).getByRole('button', { name: 'Salvar avaliação' }).click();
    await expect(main(page).getByRole('alert')).toHaveText('Obrigatória no protocolo.');
    await expect(field(page, 'Coxa')).toHaveAttribute('aria-invalid', 'true');
    await expect(main(page).getByRole('button', { name: 'Salvar como avaliação livre' })).toBeVisible();
  });

  await test.step('sem sexo e data de nascimento no perfil, o app pergunta os dois e explica; a estimativa sai como "estimado" (PROGRESSO-007 C01, PROGRESSO-008 C01, C02 e C05)', async () => {
    await field(page, 'Coxa').fill('15,0');
    await main(page).getByRole('button', { name: 'Salvar avaliação' }).click();
    await expect(main(page).getByText('Antes de calcular')).toBeVisible();
    await expect(main(page).getByRole('status').filter({ hasText: 'Para estimar' })).toHaveText('Para estimar a gordura, a conta usa o sexo e a data de nascimento do seu perfil de saúde. Confira ou altere; o que você informar fica guardado para as próximas contas.');
    await expect(main(page).getByRole('radio', { name: 'Masculino' })).not.toBeChecked();
    await expect(main(page).getByRole('radio', { name: 'Feminino' })).not.toBeChecked();
    await expect(main(page).getByRole('button', { name: /^Data de nascimento/ })).toHaveText('Escolher data');
    await main(page).getByRole('radio', { name: 'Masculino' }).click();
    await expect(main(page).getByRole('radio', { name: 'Masculino' })).toBeChecked();
    await main(page).getByRole('button', { name: /^Data de nascimento/ }).click();
    const calendar = page.getByRole('dialog', { name: 'Data de nascimento' });
    await calendar.getByRole('button', { name: /escolher mês e ano/ }).click();
    await calendar.getByRole('button', { name: 'Digitar' }).click();
    await calendar.getByRole('textbox', { name: 'Data de nascimento' }).fill('14/03/1996');
    await page.keyboard.press('Enter');
    await expect(main(page).getByRole('button', { name: /^Data de nascimento/ })).toHaveText('14 mar 1996');
    await main(page).getByRole('button', { name: 'Calcular e salvar' }).click();
    await expect(page.getByRole('dialog', { name: /^Salvar a avaliação/ })).toContainText('3 dobras: peitoral 12,0 mm, abdominal 22,5 mm e coxa 15,0 mm.');
    await confirmSave(page);
    const today = await main(page).getByRole('heading', { level: 1 }).innerText();
    // "Três registros são criados na data de hoje" (PROGRESSO-007 C01): the assessment is dated today, as the app writes it.
    const todayLabel = await page.evaluate(() => {
      const parts = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).formatToParts(new Date());
      return `${parts.find((p) => p.type === 'day')?.value} ${parts.find((p) => p.type === 'month')?.value.replace('.', '')}`;
    });
    expect(today).toBe(`Avaliação de ${todayLabel}`);
    const estimate = main(page).getByRole('status').filter({ hasText: 'Gordura corporal' });
    await expect(estimate).toContainText('Gordura corporal · estimado');
    await expect(estimate).toContainText('14,9%');
    await expect(estimate).toContainText('É uma estimativa, não um diagnóstico.');
    await expect(main(page)).not.toContainText(/saudável|ideal|acima d|abaixo d|risco|obes|sobrepeso/i);
    const records = main(page).getByRole('list').getByRole('listitem');
    await expect(main(page).getByRole('heading', { level: 2, name: `Registrado em ${today.replace('Avaliação de ', '')}` })).toBeVisible();
    await expect(records.filter({ hasText: 'Dobra peitoral' })).toContainText('12,0 mm');
    await expect(records.filter({ hasText: 'Dobra abdominal' })).toContainText('22,5 mm');
    await expect(records.filter({ hasText: 'Dobra da coxa' })).toContainText('15,0 mm');
    await expect(records.filter({ hasText: 'Gordura corporal (%)' })).toHaveText(/Gordura corporal \(%\)\s*estimado pelas dobras\s*14,9%/);
    await openMeasurements(page);
    await expect(main(page).getByRole('link', { name: /^Gordura corporal \(%\) .* · pelas dobras 14,9% estimado$/ })).toBeVisible();
    for (const [name, value] of [['Peitoral', '12,0'], ['Abdominal', '22,5'], ['Coxa', '15,0']]) {
      await expect(main(page).getByRole('link', { name: new RegExp(`^${name} .* · 3 dobras ${value} mm$`) })).toBeVisible();
    }
  });

  await test.step('em outro aparelho, a próxima avaliação traz sexo e data do perfil para conferir; a data alterada ali fica guardada (PROGRESSO-008 C02 e C03)', async () => {
    const other = await browser.newContext({ locale: 'pt-BR' });
    try {
      const second = await other.newPage();
      await openSignIn(second, env);
      await signInWithPassword(second, account);
      await openMeasurements(second);
      await newAssessment(second, /^3 dobras/);
      await field(second, 'Peitoral').fill('10');
      await field(second, 'Abdominal').fill('20');
      await field(second, 'Coxa').fill('14');
      await main(second).getByRole('button', { name: 'Salvar avaliação' }).click();
      await expect(main(second).getByRole('radio', { name: 'Masculino' })).toBeChecked();
      await expect(main(second).getByRole('button', { name: /^Data de nascimento/ })).toHaveText('14 mar 1996');
      await main(second).getByRole('button', { name: /^Data de nascimento/ }).click();
      const calendar = second.getByRole('dialog', { name: 'Data de nascimento' });
      await calendar.getByRole('button', { name: /escolher mês e ano/ }).click();
      await calendar.getByRole('button', { name: 'Digitar' }).click();
      await calendar.getByRole('textbox', { name: 'Data de nascimento' }).fill('15/03/1996');
      await second.keyboard.press('Enter');
      await main(second).getByRole('button', { name: 'Calcular e salvar' }).click();
      await confirmSave(second);
      await expect(main(second).getByRole('status').filter({ hasText: 'Gordura corporal · estimado' })).toContainText(/\d+,\d%/);
    } finally {
      await other.close();
    }
    const third = await browser.newContext({ locale: 'pt-BR' });
    try {
      const again = await third.newPage();
      await openSignIn(again, env);
      await signInWithPassword(again, account);
      await openMeasurements(again);
      await newAssessment(again, /^3 dobras/);
      await field(again, 'Peitoral').fill('10');
      await field(again, 'Abdominal').fill('20');
      await field(again, 'Coxa').fill('14');
      await main(again).getByRole('button', { name: 'Salvar avaliação' }).click();
      await expect(main(again).getByRole('button', { name: /^Data de nascimento/ })).toHaveText('15 mar 1996');
    } finally {
      await third.close();
    }
  });

  await test.step('circunferências: as 16 medidas, com os membros dos dois lados; só a cintura preenchida sai como avaliação livre (PROGRESSO-007 C03)', async () => {
    await openMeasurements(page);
    await newAssessment(page, /^Circunferências/);
    await main(page).getByRole('button', { name: /^Mais 4 medidas/ }).click();
    const labels = await main(page).getByRole('textbox').evaluateAll((boxes) => boxes.map((box) => box.labels?.[0]?.textContent?.trim()));
    expect(labels).toEqual(['Pescoço', 'Ombros', 'Peitoral', 'Cintura', 'Abdômen', 'Quadril', 'Braço relaxado direito', 'Braço relaxado esquerdo', 'Braço contraído direito', 'Braço contraído esquerdo', 'Antebraço direito', 'Antebraço esquerdo', 'Coxa direita', 'Coxa esquerda', 'Panturrilha direita', 'Panturrilha esquerda']);
    await field(page, 'Cintura').fill('92');
    await main(page).getByRole('button', { name: 'Salvar avaliação' }).click();
    await expect(main(page).getByRole('alert').filter({ hasText: 'Obrigatória no protocolo.' })).toHaveCount(15);
    await main(page).getByRole('button', { name: 'Salvar como avaliação livre' }).click();
    await expect(page.getByRole('dialog', { name: /^Salvar a avaliação/ })).toContainText('Avaliação livre: cintura 92,0 cm.');
    await confirmSave(page);
    const records = main(page).getByRole('list').getByRole('listitem');
    await expect(records).toHaveCount(1);
    await expect(records.first()).toHaveText(/^Cintura\s*conta para “Cintura em 86 cm”\s*92,0 cm$/);
  });

  await test.step('a cintura de 92 cm da avaliação recalcula o andamento do objetivo "Cintura em 86 cm" (PROGRESSO-007 C06)', async () => {
    await nav(page).getByRole('link', { name: 'Objetivos' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    // Right after the assessment the list card may still show 95,0 cm and 0% (DIV-216); the goal itself is read here.
    await main(page).getByRole('link', { name: /^Cintura em 86 cm/ }).click();
    await expect(title(page, 'Cintura em 86 cm')).toBeVisible();
    const stat = (term) => main(page).getByRole('term').filter({ hasText: new RegExp(`^${term}$`) }).locator('xpath=following-sibling::dd[1]');
    await expect(stat('Atual')).toHaveText('92,0 cm', SETTLED);
    await expect(stat('Faltam')).toHaveText('6,0 cm');
    await expect(page.getByRole('progressbar', { name: 'Cintura em 86 cm: 33% concluído' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Registros' }).getByRole('listitem').first()).toHaveText(/^92,0 cm\s*Hoje/);
  });

  await test.step('avaliação de dobras do Theo: as dobras entram, sem estimativa de gordura (PROGRESSO-008 C04)', async () => {
    await openMeasurements(page);
    await whose(page, DEPENDENT).click();
    await newAssessment(page, /^3 dobras/);
    await expect(main(page).getByText('Saúde · Theo', { exact: true })).toBeVisible();
    await expect(main(page).getByRole('status').filter({ hasText: 'Avaliação do Theo.' })).toContainText('a gordura estimada não é calculada para menores de 18 anos');
    for (const name of ['Peitoral', 'Abdominal', 'Coxa']) await field(page, name).fill('8');
    await main(page).getByRole('button', { name: 'Salvar avaliação' }).click();
    // No sex or birth date is asked: straight to the confirmation, which promises no estimate.
    const confirm = page.getByRole('dialog', { name: /^Salvar a avaliação/ });
    await expect(confirm).toHaveText(/3 dobras: peitoral 8,0 mm, abdominal 8,0 mm e coxa 8,0 mm\. Cada medida vira um registro no histórico\./);
    await expect(confirm).not.toContainText('gordura');
    await confirmSave(page);
    const records = main(page).getByRole('list').getByRole('listitem');
    await expect(records).toHaveCount(3);
    await expect(records.filter({ hasText: 'Dobra peitoral' })).toContainText('8,0 mm');
    await expect(main(page)).not.toContainText('Gordura corporal');
  });
});
