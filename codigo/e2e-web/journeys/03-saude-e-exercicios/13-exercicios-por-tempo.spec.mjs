// Journey 13 of module 03 — Exercises done by time. Black box against the real dev environment (ADR-0066): one empty test
// account finds how the library counts the time of an exercise, creates one of the family by time, changes its training
// defaults, builds a workout by time and does it with the clock of the set: countdown to the end, stopped early, paused,
// cancelled and typed, one side at a time, and a stopwatch that goes on with the app closed. Nothing is mocked or
// intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-EXERCICIO-002 · C03 Como o tempo é contado
//   RF-SAU-EXERCICIO-003 · C05 Exercício por tempo
//   RF-SAU-TREINO-019    · C02 Exercício por tempo; C03 Sem preferência; C06 Valor fora do limite; C08 Exercício com
//                          cronômetro
//   RF-SAU-EXECUCAO-016  · C01 Iniciar a contagem regressiva; C02 Contagem chega ao fim; C03 Parar antes do fim; C04 Um
//                          lado de cada vez; C05 Registrar com o cronômetro; C07 Pausar o relógio da série; C08 Cancelar
//                          sem registrar; C09 Digitar o tempo; C12 App fechado durante a contagem
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const results = (page) => page.getByRole('list', { name: 'Exercícios', exact: true });
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const dayExercise = (page, name) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem').filter({ has: page.getByText(name, { exact: true }) });
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const setRow = (page, exercise, n) => page.getByRole('table', { name: `Séries de ${exercise}` }).getByRole('row').nth(n);
/** The clock of the set: its name says the exercise, the moment and the time. The rest is a timer too. */
const clock = (page, name) => page.getByRole('timer', { name });
const rest = (page) => page.getByRole('timer', { name: /^Descanso/ });
const OWN = 'Agachamento parado da Ana';
const SETTLED = { timeout: 20_000 };

/** Seconds on the clock of the set on screen ("Prancha, Série 1 de 4, 0:12"). */
const secondsOn = async (page, exercise) => {
  const [, minutes, seconds] = /(\d+):(\d{2})$/.exec(await clock(page, new RegExp(`^${exercise}, `)).getAttribute('aria-label'));
  return Number(minutes) * 60 + Number(seconds);
};
const skipRest = async (page) => {
  await button(page, 'Pular descanso').click();
  await expect(rest(page)).toHaveCount(0);
};
const pick = async (page, names) => {
  for (const name of names) {
    await search(page).fill(name);
    await tick(page.getByRole('checkbox', { name: new RegExp(`^Escolher ${name}$`) }));
  }
  await page.getByRole('button', { name: new RegExp(`^Adicionar ${names.length}`) }).click();
};
/** Changes the target time of sets of an exercise of the workout being built. */
const setTimes = async (page, exercise, times) => {
  await button(page, `Ações de ${exercise}`).click();
  await dialog(page).getByRole('button', { name: /Editar séries e descanso/ }).click();
  for (const [i, time] of times.entries()) await dialog(page).getByRole('textbox', { name: `Tempo da série ${i + 1}` }).fill(time);
  await dialog(page).getByRole('button', { name: 'Pronto' }).click();
  await expect(dialog(page)).toHaveCount(0);
};

test('[RF-SAU-EXERCICIO-002][RF-SAU-EXERCICIO-003][RF-SAU-TREINO-019][RF-SAU-EXECUCAO-016] 13 exercícios por tempo', async ({ page, env, accounts }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Ana Teste');

  await test.step('pré-voo: conta vazia com a família', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('a ficha diz como o tempo é contado (EXERCICIO-002 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    for (const [name, how] of [['Prancha', 'Tempo com contagem regressiva'], ['Corrida', 'Distância e tempo (cronômetro)']]) {
      await search(page).fill(name);
      await results(page).getByRole('link').filter({ has: page.getByText(name, { exact: true }) }).click();
      await expect(title(page, name)).toBeVisible();
      await expect(main(page).getByText(how, { exact: true })).toBeVisible();
      await page.goBack();
    }
  });

  await test.step('criar um exercício da família por tempo, com o que cada escolha quer dizer (EXERCICIO-003 C05)', async () => {
    await search(page).fill(OWN);
    await page.getByRole('link', { name: 'Criar exercício da família' }).click();
    const log = page.getByRole('combobox', { name: 'Como registrar' });
    await log.selectOption({ label: 'Tempo com cronômetro' });
    await expect(page.getByText('O tempo é o resultado: conta para cima até você parar, como a corrida.')).toBeVisible();
    await log.selectOption({ label: 'Tempo com contagem regressiva' });
    await expect(page.getByText('O tempo é a meta: conta para baixo e avisa no fim, como a prancha.')).toBeVisible();
    await button(page, 'Salvar').click();
    await expect(title(page, OWN)).toBeVisible();
    await expect(main(page).getByText('Tempo com contagem regressiva', { exact: true })).toBeVisible();
  });

  await test.step('sem mudar os padrões, entra com 3 × 12, ou 3 × 60 s por tempo, e descanso de 1:30 (TREINO-019 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await button(page, 'Novo treino').click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await pick(page, ['Supino reto com barra', 'Prancha']);
    await expect(dayExercise(page, 'Supino reto com barra')).toContainText('3 × 12');
    await expect(dayExercise(page, 'Prancha')).toContainText('3 × 60 s');
    await button(page, 'Ações de Prancha').click();
    await dialog(page).getByRole('button', { name: /Editar séries e descanso/ }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Descanso entre séries' })).toHaveValue('1:30');
    await dialog(page).getByRole('button', { name: 'Pronto' }).click();
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Sem preferência');
    await button(page, 'Salvar').click();
    await expect(workouts(page).filter({ hasText: 'Sem preferência' })).toBeVisible(SETTLED);
  });

  await test.step('padrões de treino: 25 séries não salva; 4 séries e 45 s por tempo salvam (TREINO-019 C06)', async () => {
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: /Conta Google ·|\(você\)/ }).first().click();
    await page.getByRole('link', { name: /^Preferências/ }).click();
    const row = main(page).getByRole('button', { name: /^Padrões de treino/ });
    await expect(row).toContainText('3 × 12 · 3 × 60 s por tempo · descanso 1:30');
    await row.click();
    const sheet = page.getByRole('dialog', { name: 'Padrões de treino' });
    await sheet.getByRole('textbox', { name: 'Séries', exact: true }).fill('25');
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    await expect(sheet.getByText('Use de 1 a 20 séries.')).toBeVisible();
    await expect(row).toContainText('3 × 12 · 3 × 60 s por tempo · descanso 1:30');
    await sheet.getByRole('textbox', { name: 'Séries', exact: true }).fill('4');
    await sheet.getByRole('textbox', { name: /^Tempo por série/ }).fill('45');
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    await expect(sheet).toHaveCount(0);
    await expect(row).toContainText('4 × 12 · 4 × 45 s por tempo · descanso 1:30');
  });

  await test.step('os próximos exercícios entram com os padrões; o de cronômetro, com 1 × 20:00 (TREINO-019 C02 e C08)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await button(page, 'Novo treino').click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await pick(page, ['Prancha', 'Prancha lateral', OWN, 'Corrida']);
    for (const name of ['Prancha', 'Prancha lateral', OWN]) await expect(dayExercise(page, name)).toContainText('4 × 45 s');
    await expect(dayExercise(page, 'Corrida')).toContainText('1 × 20:00');
    // Shorter targets, so that the journey sees them get to zero.
    await setTimes(page, 'Prancha', ['12', '20']);
    await setTimes(page, 'Prancha lateral', ['10']);
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino por tempo');
    await button(page, 'Salvar').click();
    await expect(workouts(page).filter({ hasText: 'Treino por tempo' })).toBeVisible(SETTLED);
    await workouts(page).filter({ hasText: 'Treino por tempo' }).click();
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, 'Prancha')).toBeVisible();
  });

  await test.step('contagem regressiva: "Prepare-se" e a contagem começa sozinha; no zero a série fica feita sem nenhum toque, e o descanso começa (EXECUCAO-016 C01 e C02)', async () => {
    await button(page, 'Iniciar contagem').click();
    await expect(clock(page, /^Prancha, Prepare-se, [1-5]$/)).toBeVisible();
    await expect(clock(page, /^Prancha, Série 1 de 4, 0:(12|11|10)$/)).toBeVisible();
    await expect(rest(page)).toBeVisible();
    await expect(clock(page, /^Prancha, /)).toHaveCount(0);
    await expect(setRow(page, 'Prancha', 1)).toContainText('12 s');
    await skipRest(page);
  });

  await test.step('pausar e retomar seguem do mesmo tempo, e o relógio do treino não para; cancelar não registra nada (EXECUCAO-016 C07 e C08)', async () => {
    const workout = button(page, 'Pausar o treino');
    await button(page, 'Iniciar contagem').click();
    await button(page, 'Começar agora').click();
    await expect(clock(page, /^Prancha, Série 2 de 4, 0:1\d$/)).toBeVisible();
    await button(page, 'Pausar').click();
    await expect(clock(page, /^Prancha, Série em pausa, /)).toBeVisible();
    const held = await secondsOn(page, 'Prancha');
    const elapsed = await workout.textContent();
    await expect(workout).not.toHaveText(elapsed);
    await page.waitForTimeout(3_000);
    expect(await secondsOn(page, 'Prancha')).toBe(held);
    await button(page, 'Retomar').click();
    await expect(clock(page, /^Prancha, Série 2 de 4, /)).toBeVisible();
    expect(await secondsOn(page, 'Prancha')).toBeGreaterThanOrEqual(held - 2);
    await button(page, 'Cancelar').click();
    await expect(clock(page, /^Prancha, /)).toHaveCount(0);
    await expect(rest(page)).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Tempo da série 2' })).toHaveValue('20 s');
    await expect(button(page, 'Iniciar contagem')).toBeVisible();
  });

  await test.step('parar antes do fim registra o tempo feito (EXECUCAO-016 C03)', async () => {
    await button(page, 'Iniciar contagem').click();
    await button(page, 'Começar agora').click();
    await expect(clock(page, 'Prancha, Série 2 de 4, 0:14')).toBeVisible();
    await button(page, 'Parar e registrar').click();
    await expect(rest(page)).toBeVisible();
    await expect(setRow(page, 'Prancha', 2)).toContainText(/^2\s*[67] s/);
    await skipRest(page);
  });

  await test.step('digitar o tempo registra sem o relógio (EXECUCAO-016 C09)', async () => {
    await page.getByRole('textbox', { name: 'Tempo da série 3' }).fill('40');
    await button(page, 'Registrar série 3').click();
    await expect(rest(page)).toBeVisible();
    await expect(setRow(page, 'Prancha', 3)).toContainText('40 s');
    await skipRest(page);
  });

  await test.step('um lado de cada vez: a série só é registrada no fim do segundo (EXECUCAO-016 C04)', async () => {
    await button(page, 'Próximo exercício').click();
    await expect(title(page, 'Prancha lateral')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Tempo por lado' })).toBeVisible();
    await button(page, 'Iniciar contagem').click();
    await button(page, 'Começar agora').click();
    await expect(button(page, 'Trocar de lado')).toBeVisible();
    await expect(clock(page, /^Prancha lateral, Troque de lado, [1-5]$/)).toBeVisible();
    await expect(rest(page)).toHaveCount(0);
    await expect(button(page, 'Parar e registrar')).toBeVisible();
    await expect(clock(page, /^Prancha lateral, Série 1 de 4, 0:(10|0\d)$/)).toBeVisible();
    await expect(rest(page)).toBeVisible();
    await expect(setRow(page, 'Prancha lateral', 1)).toContainText('10 s');
    await skipRest(page);
  });

  await test.step('o exercício da família conta para baixo a partir do alvo (EXERCICIO-003 C05)', async () => {
    await button(page, 'Próximo exercício').click();
    await expect(title(page, OWN)).toBeVisible();
    await button(page, 'Iniciar contagem').click();
    await button(page, 'Começar agora').click();
    await expect(clock(page, new RegExp(`^${OWN}, Série 1 de 4, 0:4\\d$`))).toBeVisible();
    await button(page, 'Cancelar').click();
  });

  let running = page;
  await test.step('com o app fechado o cronômetro continua; "Concluir série" registra o tempo (EXECUCAO-016 C05 e C12)', async () => {
    await button(page, 'Próximo exercício').click();
    await expect(title(page, 'Corrida')).toBeVisible();
    await button(page, 'Iniciar cronômetro').click();
    await expect(clock(page, 'Corrida, Série 1 de 1, 0:05')).toBeVisible();
    const address = page.url();
    const closedAt = Date.now();
    await page.close();
    await new Promise((resolve) => setTimeout(resolve, 10_000));
    running = await page.context().newPage();
    running.setDefaultTimeout(30_000);
    await running.goto(address);
    await expect(clock(running, /^Corrida, Série 1 de 1, /)).toBeVisible();
    const away = Math.floor((Date.now() - closedAt) / 1000);
    const shown = await secondsOn(running, 'Corrida');
    expect(shown).toBeGreaterThanOrEqual(5 + 10);
    expect(shown).toBeLessThanOrEqual(5 + away + 2);
    await expect.poll(() => secondsOn(running, 'Corrida')).toBeGreaterThan(shown);
    const before = await secondsOn(running, 'Corrida');
    await button(running, 'Concluir série').click();
    await expect(clock(running, /^Corrida, /)).toHaveCount(0);
    // Its last set was the last to do there: the workout went on to the next exercise with something to do.
    await running.getByRole('button', { name: 'Exercício 4 de 4: Corrida (feito)' }).click();
    const logged = await setRow(running, 'Corrida', 1).textContent();
    const [, minutes, seconds] = /(?:(\d+):)?(\d{2})(?: s)?/.exec(logged.replace(/^\s*1/, ''));
    expect(Number(minutes ?? 0) * 60 + Number(seconds)).toBeGreaterThanOrEqual(before);
  });
});
