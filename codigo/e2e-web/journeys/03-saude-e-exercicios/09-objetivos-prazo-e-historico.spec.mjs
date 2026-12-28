// Journey 09 of module 03 — Goals with a deadline, records out of order and goals by body measurement (web). Black box
// against the real dev environment (ADR-0066): an empty test account creates a weight goal with a deadline, moves the
// start back, records today and two weeks ago, tries a date in the future, passes the target, looks at what can be
// edited, and creates and deletes a waist goal that only has its start. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-OBJETIVO-002  · C02 Medida corporal; C06 Outro objetivo da mesma medida
//   RF-SAU-OBJETIVO-003  · C02 Alvo ultrapassado; C03 Prazo
//   RF-SAU-OBJETIVO-004  · C02 Tipo e unidade
//   RF-SAU-OBJETIVO-006  · C01 Objetivo sem registros além do inicial
//   RF-SAU-PROGRESSO-001 · C02 Data futura; C04 Registro em data anterior
// Stays out of the assertions: the title of the notice says the value recorded, not the target ("Você chegou a 77,5 kg!",
// DIV-227), so only its start is checked.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const stat = (page, term) => main(page).locator('dl').getByText(term, { exact: true }).locator('xpath=following-sibling::dd[1]');
const entries = (page) => page.getByRole('list', { name: 'Registros' }).getByRole('listitem');
const goal = (page, name) => main(page).getByRole('link', { name }).or(main(page).getByRole('button', { name }));
const sheet = (page) => page.getByRole('dialog', { name: 'Registrar peso' });
const SETTLED = { timeout: 20_000 };

/** Types a date into an open date field: the calendar opens and "Digitar" takes dd/mm/aaaa. */
const typeDate = async (page, button, name, value) => {
  await button.click();
  const calendar = page.getByRole('dialog', { name });
  await calendar.getByRole('button', { name: 'Digitar' }).click();
  await calendar.getByRole('textbox').fill(value);
  await page.keyboard.press('Enter');
};

/** The date `days` from today, as dd/mm/aaaa, in the browser's own clock. */
const dayFromToday = async (page, days) => page.evaluate((d) => {
  const at = new Date();
  at.setDate(at.getDate() + d);
  return `${String(at.getDate()).padStart(2, '0')}/${String(at.getMonth() + 1).padStart(2, '0')}/${at.getFullYear()}`;
}, days);

const record = async (page, value, date) => {
  await main(page).getByRole('button', { name: 'Registrar peso' }).click();
  await sheet(page).getByRole('textbox', { name: 'Peso' }).fill(value);
  if (date) await typeDate(page, sheet(page).getByRole('button', { name: /^Data/ }), 'Data', date);
  await sheet(page).getByRole('button', { name: 'Salvar registro' }).click();
};

test('[RF-SAU-OBJETIVO-002][RF-SAU-OBJETIVO-003][RF-SAU-OBJETIVO-004][RF-SAU-OBJETIVO-006][RF-SAU-PROGRESSO-001] 09 objetivos: prazo e histórico', async ({ page, env, accounts }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Bruno Teste');
  let firstGoal = '';

  await test.step('pré-voo: conta vazia com a família criada', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
  });

  await test.step('objetivo de peso 86 → 78 kg com prazo em 3 meses: o objetivo mostra o prazo e quantos dias faltam (OBJETIVO-003 C03)', async () => {
    await main(page).getByRole('button', { name: 'Criar o primeiro objetivo' }).click();
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('textbox', { name: 'Valor de partida' }).fill('86');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('78');
    await main(page).getByRole('button', { name: /^Prazo/ }).click();
    const calendar = page.getByRole('dialog', { name: 'Prazo' });
    await expect(calendar.getByText('Só datas depois de hoje podem ser escolhidas.')).toBeVisible();
    await calendar.getByRole('button', { name: 'Em 3 meses' }).click();
    const deadline = (await main(page).getByRole('button', { name: /^Prazo/ }).innerText()).trim();
    expect(deadline).toMatch(/^\d+ \S+ \d{4}$/);
    const days = await page.evaluate((text) => {
      const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
      const [d, m, y] = text.split(' ');
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return Math.round((new Date(Number(y), months.indexOf(m), Number(d)) - today) / 86_400_000);
    }, deadline);
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(goal(page, /^Chegar a 78 kg/)).toContainText(`Peso · prazo ${deadline.replace(/ \d{4}$/, '')}`, SETTLED);
    await goal(page, /^Chegar a 78 kg/).click();
    await expect(title(page, 'Chegar a 78 kg')).toBeVisible();
    firstGoal = page.url();
    const due = main(page).locator('dl').getByText('Prazo', { exact: true }).locator('xpath=following-sibling::dd');
    await expect(due.first()).toHaveText(deadline.replace(/ \d{4}$/, ''));
    await expect(due.nth(1)).toHaveText(`faltam ${days} dias`);
  });

  await test.step('data no futuro: o registro é recusado e pede uma data até hoje (PROGRESSO-001 C02)', async () => {
    await main(page).getByRole('button', { name: 'Registrar peso' }).click();
    await sheet(page).getByRole('textbox', { name: 'Peso' }).fill('85');
    await typeDate(page, sheet(page).getByRole('button', { name: /^Data/ }), 'Data', await dayFromToday(page, 1));
    await expect(sheet(page).getByRole('alert')).toHaveText('A data não pode ser no futuro.');
    await expect(sheet(page).getByRole('button', { name: 'Salvar registro' })).toBeDisabled();
    await sheet(page).getByRole('button', { name: 'Fechar' }).click();
    await page.getByRole('button', { name: 'Descartar' }).click();
    await expect(sheet(page)).toHaveCount(0);
    await expect(entries(page)).toHaveCount(1);
  });

  await test.step('com a partida há três semanas e 84 kg hoje, um registro de duas semanas atrás entra no meio do histórico e o atual continua 84 kg (PROGRESSO-001 C04)', async () => {
    await entries(page).first().getByRole('button').click();
    const start = page.getByRole('dialog', { name: /^Partida do objetivo · / });
    await typeDate(page, start.getByRole('button', { name: /^Data/ }), 'Data', await dayFromToday(page, -21));
    await start.getByRole('button', { name: 'Salvar' }).click();
    await expect(entries(page).first()).not.toContainText('Hoje', SETTLED);
    await record(page, '84');
    await expect(stat(page, 'Atual')).toHaveText('84,0 kg', SETTLED);
    await record(page, '85', await dayFromToday(page, -14));
    await expect(entries(page)).toHaveCount(3, SETTLED);
    await expect(entries(page).nth(0)).toContainText('84,0 kg');
    await expect(entries(page).nth(1)).toContainText('85,0 kg');
    await expect(entries(page).nth(2)).toContainText(/86,0 kg.*partida do objetivo/);
    await expect(stat(page, 'Atual')).toHaveText('84,0 kg');
  });

  await test.step('77,5 kg passa do alvo: 100% concluído e o app oferece concluir; recusado, o objetivo continua ativo (OBJETIVO-003 C02)', async () => {
    await record(page, '77,5');
    await expect(page.getByRole('progressbar', { name: 'Chegar a 78 kg: 100% concluído' })).toBeVisible(SETTLED);
    const reached = page.getByRole('dialog', { name: /^Você chegou a / });
    await expect(reached).toContainText('Quer concluir o objetivo?');
    await expect(reached.getByRole('button', { name: 'Concluir objetivo' })).toBeVisible();
    await reached.getByRole('button', { name: 'Agora não' }).click();
    await expect(stat(page, 'Atual')).toHaveText('77,5 kg');
  });

  await test.step('editar: alvo, prazo e nome mudam; tipo e unidade não, e a partida fica travada (OBJETIVO-004 C02)', async () => {
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('link', { name: 'Editar nome, alvo ou prazo' }).click();
    await expect(title(page, 'Editar objetivo')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Alvo' })).toBeEditable();
    await expect(page.getByRole('textbox', { name: 'Valor de partida' })).toBeDisabled();
    await expect(main(page).getByRole('radiogroup', { name: 'Tipo de objetivo' })).toHaveCount(0);
    await expect(main(page).getByRole('radio')).toHaveCount(0);
    await expect(main(page).getByRole('textbox', { name: /Unidade/ })).toHaveCount(0);
    await expect(main(page).getByRole('combobox')).toHaveCount(0);
    await main(page).getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('medida corporal: cintura 96 → 86 cm cria "Reduzir a cintura para 86 cm" (OBJETIVO-002 C02)', async () => {
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await main(page).getByRole('button', { name: 'Novo objetivo' }).click();
    await tick(main(page).getByRole('radio', { name: /^Medida corporal/ }));
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await expect(main(page).getByRole('radio', { name: /^Cintura/ })).toBeChecked();
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('textbox', { name: 'Valor de partida' }).fill('96');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('86');
    await expect(page.getByRole('textbox', { name: 'Nome do objetivo' })).toHaveValue('Reduzir a cintura para 86 cm');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Objetivo criado: Reduzir a cintura para 86 cm.' })).toBeVisible();
    await expect(goal(page, /^Reduzir a cintura para 86 cm/)).toContainText('Cintura · sem prazo', SETTLED);
  });

  await test.step('excluir o de cintura, que só tem a partida: confirmação simples e o objetivo e a medida de partida somem (OBJETIVO-006 C01)', async () => {
    await goal(page, /^Reduzir a cintura para 86 cm/).click();
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Excluir', exact: true }).click();
    const ask = page.getByRole('dialog', { name: 'Excluir “Reduzir a cintura para 86 cm”?' });
    await expect(ask.getByText('O objetivo só tem o registro de partida, que também será apagado.')).toBeVisible();
    await expect(ask.getByRole('checkbox')).toHaveCount(0);
    await ask.getByRole('button', { name: 'Excluir', exact: true }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(goal(page, /^Reduzir a cintura para 86 cm/)).toHaveCount(0, SETTLED);
    await expect(goal(page, /^Chegar a 78 kg/)).toBeVisible();
    await sections(page).getByRole('link', { name: 'Medidas' }).click();
    await expect(title(page, 'Medidas')).toBeVisible();
    await expect(main(page).getByRole('link', { name: /^Peso / })).toBeVisible(SETTLED);
    await expect(main(page).getByRole('link', { name: /^Cintura / })).toHaveCount(0);
  });

  await test.step('outro objetivo de peso com 77 kg: os dois mostram 77 kg; mais um com o mesmo valor não repete o registro no primeiro (OBJETIVO-002 C06)', async () => {
    const another = async (target) => {
      await main(page).getByRole('button', { name: 'Novo objetivo' }).click();
      await tick(main(page).getByRole('radio', { name: /^Peso/ }));
      await main(page).getByRole('button', { name: 'Continuar' }).click();
      await page.getByRole('textbox', { name: 'Valor de partida' }).fill('77');
      await page.getByRole('textbox', { name: 'Alvo' }).fill(target);
      await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
      await expect(goal(page, new RegExp(`^Chegar a ${target} kg`))).toBeVisible(SETTLED);
    };
    const first = async () => {
      // Its card offers to complete the goal, which is past the target: the address opens the goal itself.
      await page.goto(firstGoal);
      await expect(stat(page, 'Atual')).toHaveText('77,0 kg', SETTLED);
      // 86, 85, 84 and 77.5 from the steps above, and the 77 of the second goal.
      await expect(entries(page)).toHaveCount(5);
      await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    };
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await another('72');
    await goal(page, /^Chegar a 72 kg/).click();
    await expect(stat(page, 'Atual')).toHaveText('77,0 kg', SETTLED);
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await first();
    await another('70');
    await first();
  });
});
