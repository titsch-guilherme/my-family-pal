// Journey 13 of module 03 — Sets done by time. Black box against the real dev environment (ADR-0066): one empty test
// account finds how each exercise counts its time, creates an exercise of the family that counts down, and does a workout
// of a plank, a side plank, a run and that exercise with the clock of the set. The clock is the real one: the targets are
// short, and what depends on the second is read from the screen. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-EXECUCAO-016  · C01 Iniciar a contagem regressiva; C02 Contagem chega ao fim; C03 Parar antes do fim;
//                          C04 Um lado de cada vez; C05 Registrar com o cronômetro; C07 Pausar o relógio da série;
//                          C08 Cancelar sem registrar; C09 Digitar o tempo; C12 App fechado durante a contagem
//   RF-SAU-EXERCICIO-002 · C03 Como o tempo é contado
//   RF-SAU-EXERCICIO-003 · C05 Exercício por tempo
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

// The base library already has "Cadeirinha na parede".
const OWN = 'Cadeirinha da varanda';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const summaryOf = (page) => page.getByRole('region', { name: 'Resumo do treino' });
const set = (page, exercise, n) => page.getByRole('table', { name: `Séries de ${exercise}` }).getByRole('row').nth(n);
const time = (page, n) => page.getByRole('textbox', { name: `Tempo da série ${n}` });
const clock = (page, name) => page.getByRole('timer', { name });
const rest = (page) => clock(page, /^Descanso: faltam \d+ segundos$/);

/** Seconds on the clock of the set, as the screen says them: "Prancha, Série 1 de 3, 0:18" is 18. */
const secondsOn = async (page, name) => {
  const [, minutes, seconds] = /(\d+):(\d\d)$/.exec(await clock(page, name).getAttribute('aria-label'));
  return Number(minutes) * 60 + Number(seconds);
};
const skipRest = async (page) => {
  await button(page, 'Pular descanso').click();
  await expect(rest(page)).toHaveCount(0);
};
/** A short target typed in the set, as a person who wants less today, and the countdown without the preparation. */
const countDown = async (page, n, seconds) => {
  await time(page, n).fill(String(seconds));
  await button(page, 'Iniciar contagem').click();
  await button(page, 'Começar agora').click();
};

test('[RF-SAU-EXECUCAO-016][RF-SAU-EXERCICIO-002][RF-SAU-EXERCICIO-003] 13 séries por tempo, com contagem regressiva e cronômetro', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');
  let app = page;

  await test.step('conta vazia: a família', async () => {
    await openSignIn(app, env);
    await signInWithPassword(app, admin);
    await app.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await app.getByRole('button', { name: 'Criar família' }).click();
    await expect(app).toHaveURL(/\/home$/);
    await app.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('EXERCICIO-002 C03: a ficha diz como o tempo é contado', async () => {
    await nav(app).getByRole('link', { name: 'Saúde', exact: true }).click();
    await app.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    for (const [name, counted] of [['Prancha', 'Tempo com contagem regressiva'], ['Corrida', 'Distância e tempo (cronômetro)']]) {
      await search(app).fill(name);
      await app.getByRole('link').filter({ has: app.getByText(name, { exact: true }) }).click();
      await expect(title(app, name)).toBeVisible();
      await expect(app.getByText(counted)).toBeVisible();
      await app.goBack();
    }
  });

  await test.step('EXERCICIO-003 C05: um exercício da família com contagem regressiva', async () => {
    await search(app).fill(OWN);
    await app.getByRole('link', { name: 'Criar exercício da família' }).click();
    await expect(app.getByRole('textbox', { name: 'Nome' })).toHaveValue(OWN);
    await app.getByRole('combobox', { name: 'Como registrar' }).selectOption({ label: 'Tempo com contagem regressiva' });
    await button(app, 'Salvar').click();
    await expect(title(app, OWN)).toBeVisible();
    await expect(app.getByText('Tempo com contagem regressiva')).toBeVisible();
  });

  await test.step('um treino com os quatro: a prancha em segundos, a corrida em uma série de 20 minutos', async () => {
    await nav(app).getByRole('link', { name: 'Treinos', exact: true }).click();
    await button(app, 'Novo treino').click();
    await dialog(app).getByRole('button', { name: 'Escolher exercícios' }).click();
    for (const name of ['Prancha', 'Prancha lateral', 'Corrida', OWN]) {
      await search(app).fill(name);
      await tick(app.getByRole('checkbox', { name: `Escolher ${name}`, exact: true }));
    }
    await app.getByRole('button', { name: /^Adicionar 4/ }).click();
    await expect(dayExercises(app)).toHaveCount(4);
    await expect(dayExercises(app).nth(0)).toContainText('3 × 60 s');
    await expect(dayExercises(app).nth(2)).toContainText('20:00');
    await app.getByRole('textbox', { name: 'Nome do treino' }).fill('Core e corrida');
    await button(app, 'Salvar').click();
    await workouts(app).filter({ hasText: 'Core e corrida' }).click();
    await app.getByRole('button', { name: /^Iniciar (este )?treino$/ }).click();
    await expect(title(app, 'Prancha')).toBeVisible();
    await expect(app.getByRole('columnheader', { name: 'Tempo', exact: true })).toBeVisible();
  });

  await test.step('C01 e C08: "Prepare-se" por 5 s e a contagem começa no alvo; cancelar volta ao alvo sem registrar', async () => {
    await button(app, 'Iniciar contagem').click();
    await expect(clock(app, /^Prancha, Prepare-se, [1-5]$/)).toBeVisible();
    await expect(clock(app, /^Prancha, Série 1 de 3, (1:00|0:5\d)$/)).toBeVisible({ timeout: 10_000 });
    await button(app, 'Cancelar').click();
    await expect(app.getByRole('timer')).toHaveCount(0);
    await expect(time(app, 1)).toHaveValue('1:00');
    await expect(button(app, 'Corrigir série 1')).toHaveCount(0);
  });

  await test.step('C02: a contagem chega a zero, a série fica feita sem nenhum toque e o descanso começa', async () => {
    await countDown(app, 1, 8);
    await expect(clock(app, /^Prancha, Série 1 de 3, 0:0\d$/)).toBeVisible();
    await expect(rest(app)).toBeVisible({ timeout: 20_000 });
    await expect(set(app, 'Prancha', 1)).toContainText('8 s');
    await expect(button(app, 'Corrigir série 1')).toBeVisible();
    await skipRest(app);
  });

  await test.step('C07: a pausa segura a contagem, e o relógio do treino segue', async () => {
    await countDown(app, 2, 45);
    await expect(clock(app, /^Prancha, Série 2 de 3, 0:4[0-3]$/)).toBeVisible();
    await button(app, 'Pausar').click();
    const paused = clock(app, /^Prancha, Série em pausa, 0:\d\d$/);
    await expect(paused).toBeVisible();
    const held = await paused.getAttribute('aria-label');
    const workout = await button(app, 'Pausar o treino').textContent();
    await app.waitForTimeout(4_000);
    await expect(paused).toHaveAccessibleName(held);
    await expect(button(app, 'Pausar o treino')).not.toHaveText(workout);
    const left = await secondsOn(app, /^Prancha, Série em pausa/);
    await button(app, 'Retomar').click();
    const running = /^Prancha, Série 2 de 3, 0:\d\d$/;
    await expect(clock(app, running)).toBeVisible();
    // It goes on from where it was: the 4 s of the pause were not counted.
    const now = await secondsOn(app, running);
    expect(now).toBeLessThanOrEqual(left);
    expect(now).toBeGreaterThan(left - 4);
  });

  await test.step('C03: parar antes do fim registra o tempo feito, e o descanso começa', async () => {
    const left = await secondsOn(app, /^Prancha, Série 2 de 3/);
    await button(app, 'Parar e registrar').click();
    await expect(rest(app)).toBeVisible();
    const done = Number(/(\d+) s/.exec(await set(app, 'Prancha', 2).textContent())[1]);
    expect(done).toBeGreaterThanOrEqual(45 - left);
    expect(done).toBeLessThan(45);
    await skipRest(app);
  });

  await test.step('C09: digitar o tempo e tocar no check, sem o relógio', async () => {
    await time(app, 3).fill('1:75');
    await button(app, 'Registrar série 3').click();
    await expect(app.getByText('Use de 1 segundo a 6 horas.')).toBeVisible();
    await time(app, 3).fill('50');
    await button(app, 'Registrar série 3').click();
    // The last set of the exercise: the next one comes up, with the rest.
    await expect(title(app, 'Prancha lateral')).toBeVisible();
    await expect(clock(app, /^Prancha/)).toHaveCount(0);
    await skipRest(app);
    await button(app, 'Exercício anterior').click();
    await expect(title(app, 'Prancha')).toBeVisible();
    await expect(set(app, 'Prancha', 3)).toContainText('50 s');
  });

  await test.step('C04: um lado de cada vez, e a série só é registrada no fim do segundo', async () => {
    await app.getByRole('button', { name: /^Exercício 2 de 4: Prancha lateral/ }).click();
    await expect(title(app, 'Prancha lateral')).toBeVisible();
    await expect(app.getByRole('columnheader', { name: 'Tempo por lado' })).toBeVisible();
    await countDown(app, 1, 8);
    await expect(button(app, 'Trocar de lado')).toBeVisible();
    await expect(clock(app, /^Prancha lateral, Troque de lado, [1-5]$/)).toBeVisible({ timeout: 20_000 });
    await expect(button(app, 'Corrigir série 1')).toHaveCount(0);
    await expect(button(app, 'Parar e registrar')).toBeVisible({ timeout: 10_000 });
    await expect(rest(app)).toBeVisible({ timeout: 20_000 });
    await expect(set(app, 'Prancha lateral', 1)).toContainText('8 s');
    await skipRest(app);
  });

  await test.step('EXERCICIO-003 C05: o exercício da família conta para baixo a partir do alvo', async () => {
    await app.getByRole('button', { name: /^Exercício 4 de 4/ }).click();
    await expect(title(app, OWN)).toBeVisible();
    await countDown(app, 1, 5);
    await expect(clock(app, new RegExp(`^${OWN}, Série 1 de 3, 0:0[0-5]$`))).toBeVisible();
    await expect(rest(app)).toBeVisible({ timeout: 20_000 });
    await expect(set(app, OWN, 1)).toContainText('5 s');
    await skipRest(app);
  });

  await test.step('C12: com o cronômetro correndo o app fecha; reaberto, o tempo não parou', async () => {
    await app.getByRole('button', { name: /^Exercício 3 de 4: Corrida/ }).click();
    await expect(title(app, 'Corrida')).toBeVisible();
    await button(app, 'Iniciar cronômetro').click();
    const running = /^Corrida, Série 1 de 1, 0:\d\d$/;
    await expect(clock(app, /^Corrida, Série 1 de 1, 0:0[3-9]$/)).toBeVisible();
    const before = await secondsOn(app, running);
    const closedAt = Date.now();
    const address = app.url();
    const context = app.context();
    await app.close();
    app = await context.newPage();
    app.setDefaultTimeout(30_000);
    await app.waitForTimeout(6_000);
    await app.goto(address);
    await expect(clock(app, /^Corrida, Série 1 de 1, \d+:\d\d$/)).toBeVisible();
    const after = await secondsOn(app, /^Corrida, Série 1 de 1/);
    const away = Math.floor((Date.now() - closedAt) / 1000);
    expect(after).toBeGreaterThanOrEqual(before + 6);
    expect(after).toBeLessThanOrEqual(before + away + 2);
  });

  await test.step('C05: concluir registra o tempo do cronômetro', async () => {
    const seconds = await secondsOn(app, /^Corrida, Série 1 de 1/);
    await button(app, 'Concluir série').click();
    await expect(clock(app, /^Corrida/)).toHaveCount(0);
    // Its only set: the next exercise comes up.
    await expect(title(app, OWN)).toBeVisible();
    await button(app, 'Exercício anterior').click();
    await expect(button(app, 'Corrigir série 1')).toBeVisible();
    const logged = /(?:(\d+):(\d\d)|(\d+) s)/.exec(await set(app, 'Corrida', 1).textContent().then((text) => text.replace(/^1/, '')));
    const done = logged[3] ? Number(logged[3]) : Number(logged[1]) * 60 + Number(logged[2]);
    expect(done).toBeGreaterThanOrEqual(seconds);
    expect(done).toBeLessThan(seconds + 10);
  });

  await test.step('o resumo mostra os tempos, e o treino salvo fica no histórico do dia', async () => {
    await button(app, 'Última página: resumo do treino').first().click();
    await expect(summaryOf(app).getByRole('button', { name: /^Corrigir a série 3: 50 s/ })).toBeVisible();
    await button(app, 'Salvar treino').click();
    await dialog(app).getByRole('button', { name: 'Salvar assim' }).click();
    await expect(title(app, 'Treinos')).toBeVisible();
    await expect(workouts(app).filter({ hasText: 'Core e corrida' })).toContainText('hoje', { timeout: 20_000 });
  });
});
