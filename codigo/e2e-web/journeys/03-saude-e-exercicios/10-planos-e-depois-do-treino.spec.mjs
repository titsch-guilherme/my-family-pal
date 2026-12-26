// Journey 10 of module 03 — Plans by structure and by weekday, and what a finished workout leaves behind (web). Black
// box against the real dev environment (ADR-0066): an empty test account builds three workouts and the cycle "A B C
// folga A B C folga", walks six sessions through it, moves the rest day, switches the plan to the weekdays and back, and
// opens the library detail of an exercise it has done. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-TREINO-006   · C01 Montar o plano; C02 Próximo treino; C03 Folga
//   RF-SAU-TREINO-010   · C04 Próximo treino pula a folga; C06 Volta ao início; C07 Reordenar o ciclo;
//                         C08 Trocar o modelo do plano
//   RF-SAU-EXERCICIO-002 · C02 Atalho para o histórico
//   RF-SAU-EXERCICIO-005 · C01 Histórico
//   RF-SAU-EXERCICIO-006 · C02 Lista de recordes
// The second and third workouts are made from "Adicionar treino" of the plan and enter the end of the cycle by themselves.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"]');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const days = (page) => page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('listitem');
const plan = (page) => page.getByRole('region', { name: 'Plano de treino ativo' });
const start = (page) => page.getByRole('group', { name: 'Ação principal' }).getByRole('button');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const SETTLED = { timeout: 20_000 };
const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

/** The name of each position of the cycle, in order: the workout, or "Folga". */
const cycle = async (page) => (await days(page).locator('p').filter({ hasText: /^(Treino [ABC]|Folga)$/ }).allInnerTexts());

/** Picks one exercise of the library into the workout being built and saves it with the name. */
const buildWorkout = async (page, name, exercise) => {
  await search(page).fill(exercise);
  await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  await page.getByRole('button', { name: /^Adicionar 1/ }).click();
  await page.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await page.getByRole('button', { name: 'Salvar' }).click();
};

/** Runs the session open on the screen with one set at `load` and saves it with the other sets undone. */
const runOneSet = async (page, load, note) => {
  await page.getByRole('textbox', { name: 'Carga da série 1' }).fill(load);
  await page.getByRole('button', { name: 'Registrar série 1' }).click();
  await expect(page.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Última página: resumo do treino' }).first().click();
  const summary = page.getByRole('region', { name: 'Resumo do treino' });
  if (note) await summary.getByRole('textbox', { name: 'Nota do treino (opcional)' }).fill(note);
  await summary.getByRole('button', { name: 'Salvar treino' }).click();
  await page.getByRole('button', { name: 'Salvar assim' }).click();
  await expect(page.getByText(/^Treino salvo\. Próximo: /)).toBeVisible();
};

/** Switches the plan to the weekdays, answering the workout of each day. */
const toWeekdays = async (page, week) => {
  await page.getByRole('button', { name: 'Ações do plano de treino' }).click();
  await dialog(page).getByRole('button', { name: 'Por dia da semana' }).click();
  const ask = page.getByRole('dialog', { name: 'Por dia da semana' });
  for (const [day, workout] of Object.entries(week)) await ask.getByRole('combobox', { name: day }).selectOption({ label: workout.name });
  for (const [day, workout] of Object.entries(week)) if (workout.at) await ask.getByRole('textbox', { name: `Horário de ${day}` }).fill(workout.at);
  await ask.getByRole('button', { name: 'Salvar' }).click();
  await expect(plan(page)).toContainText('Por dia da semana', SETTLED);
};

test('[RF-SAU-TREINO-006][RF-SAU-TREINO-010][RF-SAU-EXERCICIO-002] 10 planos e o que fica depois do treino', async ({ page, env, accounts }) => {
  test.setTimeout(480_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Carla Teste');

  await test.step('pré-voo: conta vazia com a família, o Treino A e um plano por estrutura', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await buildWorkout(page, 'Treino A', 'Agachamento livre');
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toBeVisible(SETTLED);
    await page.getByRole('button', { name: 'Criar plano de treino' }).click();
    await expect(dialog(page).getByRole('radio', { name: 'Por estrutura' })).toBeChecked();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('ABC com folga');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(plan(page)).toContainText('próximo: Dia 1, Treino A', SETTLED);
    for (const [name, exercise] of [['Treino B', 'Supino reto com barra'], ['Treino C', 'Remada curvada com barra']]) {
      await page.getByRole('button', { name: 'Adicionar treino' }).click();
      // It enters the end of the cycle by itself (TREINO-003 C06).
      const count = await days(page).count();
      await expect(dialog(page).getByText(`Entra no fim do plano de treino, como Dia ${count + 1}.`)).toBeVisible();
      await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
      await buildWorkout(page, name, exercise);
      await nav(page).getByRole('link', { name: 'Treinos', exact: true }).click();
      await expect(days(page)).toHaveCount(count + 1, SETTLED);
    }
  });

  await test.step('o ciclo "A B C folga A B C folga": oito dias, seis treinos e duas folgas, e o Dia 1 é o próximo', async () => {
    for (const position of ['Folga', 'Treino A', 'Treino B', 'Treino C', 'Folga']) {
      const count = await days(page).count();
      if (position === 'Folga') await page.getByRole('button', { name: 'Adicionar folga' }).click();
      else {
        await page.getByRole('button', { name: 'Adicionar treino' }).click();
        await dialog(page).getByRole('button', { name: 'Usar um treino que já existe' }).click();
        await dialog(page).getByRole('button', { name: new RegExp(`^${position} `) }).click();
      }
      await expect(days(page)).toHaveCount(count + 1, SETTLED);
    }
    await expect(plan(page)).toContainText('Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas · próximo: Dia 1, Treino A');
    expect(await cycle(page)).toEqual(['Treino A', 'Treino B', 'Treino C', 'Folga', 'Treino A', 'Treino B', 'Treino C', 'Folga']);
  });

  await test.step('feitos os Dias 1, 2 e 3, o Dia 4 é a folga sugerida, o Dia 5 é o próximo, e "Iniciar treino" abre o Treino A (TREINO-010 C04)', async () => {
    for (const [position, load] of [[0, '60'], [1, '40'], [2, '30']]) {
      await days(page).nth(position).getByRole('link').click();
      await page.getByRole('button', { name: 'Iniciar este treino' }).click();
      await runOneSet(page, load, position === 0 ? 'dormi bem' : undefined);
    }
    await expect(plan(page)).toContainText('próximo: Dia 5, Treino A', SETTLED);
    await expect(days(page).nth(3)).toContainText('Folga sugerida');
    await expect(days(page).nth(4)).toContainText('Próximo');
    await expect(days(page).filter({ hasText: 'Próximo' })).toHaveCount(1);
    await expect(start(page)).toHaveText('Iniciar treino · Dia 5');
    await start(page).click();
    await expect(title(page, 'Agachamento livre')).toBeVisible();
    await expect(main(page).locator('strong').filter({ hasText: 'Treino A' })).toBeVisible();
  });

  await test.step('feitos os Dias 5, 6 e 7, o último treino do ciclo, o próximo volta ao Dia 1 (TREINO-010 C06)', async () => {
    await runOneSet(page, '62,5');
    for (const [day, exercise, load] of [['Dia 6, Treino B', 'Supino reto com barra', '42,5'], ['Dia 7, Treino C', 'Remada curvada com barra', '32,5']]) {
      await expect(plan(page)).toContainText(`próximo: ${day}`, SETTLED);
      await start(page).click();
      await expect(title(page, exercise)).toBeVisible();
      await runOneSet(page, load);
    }
    await expect(plan(page)).toContainText('próximo: Dia 1, Treino A', SETTLED);
    await expect(start(page)).toHaveText('Iniciar treino · Dia 1');
    await expect(days(page).nth(0)).toContainText('Próximo');
  });

  await test.step('arrastar a folga do Dia 4 para o Dia 2 renumera o ciclo, e as sessões feitas continuam lá (TREINO-010 C07)', async () => {
    await days(page).nth(3).dragTo(days(page).nth(1));
    await expect.poll(() => cycle(page), SETTLED).toEqual(['Treino A', 'Folga', 'Treino B', 'Treino C', 'Treino A', 'Treino B', 'Treino C', 'Folga']);
    await expect(days(page).nth(1)).toContainText('Folga sugerida entre treinos');
    await expect(plan(page)).toContainText('Ciclo de 8 dias · 6 treinos, 2 folgas');
    for (const position of [0, 2, 3, 4, 5, 6]) await expect(days(page).nth(position)).toContainText('hoje');
    await page.reload();
    await expect.poll(() => cycle(page), SETTLED).toEqual(['Treino A', 'Folga', 'Treino B', 'Treino C', 'Treino A', 'Treino B', 'Treino C', 'Folga']);
  });

  await test.step('trocar para o modelo semanal pede um treino por dia, já com os treinos do ciclo, e os mantém (TREINO-010 C08)', async () => {
    await page.getByRole('button', { name: 'Ações do plano de treino' }).click();
    await dialog(page).getByRole('button', { name: 'Por dia da semana' }).click();
    const ask = page.getByRole('dialog', { name: 'Por dia da semana' });
    for (const day of WEEKDAYS) {
      await expect(ask.getByRole('combobox', { name: day }).getByRole('option')).toHaveText(['Folga', 'Treino A', 'Treino B', 'Treino C']);
      await expect(ask.getByRole('textbox', { name: `Horário de ${day}` })).toBeVisible();
    }
    await expect(ask.getByRole('combobox', { name: 'Segunda-feira' })).toHaveValue(/.+/);
    await ask.getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('A na segunda, B na quarta e C na sexta: a semana mostra A, folga, B, folga, C, folga, folga (TREINO-006 C01 e C03)', async () => {
    const rest = { name: 'Folga' };
    await toWeekdays(page, {
      'Segunda-feira': { name: 'Treino A' }, 'Terça-feira': rest, 'Quarta-feira': { name: 'Treino B' }, 'Quinta-feira': rest,
      'Sexta-feira': { name: 'Treino C' }, Sábado: rest, Domingo: rest,
    });
    const week = page.getByRole('list', { name: 'Semana do plano' }).getByRole('listitem');
    const expected = ['Segunda-feira · Treino A', 'Terça-feira · Folga', 'Quarta-feira · Treino B', 'Quinta-feira · Folga', 'Sexta-feira · Treino C', 'Sábado · Folga', 'Domingo · Folga'];
    await expect(week).toHaveCount(7);
    for (const [i, name] of expected.entries()) await expect(week.nth(i)).toHaveAccessibleName(name);
    await expect(plan(page)).toContainText('Por dia da semana · 3 treinos');
    for (const name of ['Treino A', 'Treino B', 'Treino C']) await expect(days(page).getByRole('link', { name: new RegExp(`^${name} `) })).toBeVisible();
  });

  await test.step('de volta à estrutura e de novo à semana, só com o Treino B amanhã às 18:00: "Próximo treino · amanhã 18:00" (TREINO-006 C02)', async () => {
    await page.getByRole('button', { name: 'Ações do plano de treino' }).click();
    await dialog(page).getByRole('button', { name: 'Por estrutura' }).click();
    await expect(plan(page)).toContainText('Por estrutura', SETTLED);
    const tomorrow = await page.evaluate((names) => names[(new Date().getDay() + 1) % 7], WEEKDAYS);
    await toWeekdays(page, Object.fromEntries(WEEKDAYS.map((day) => [day, day === tomorrow ? { name: 'Treino B', at: '18:00' } : { name: 'Folga' }])));
    await expect(main(page).getByText('Próximo treino · amanhã 18:00 · Treino B', { exact: true })).toBeVisible(SETTLED);
    await expect(plan(page)).toContainText('próximo: amanhã 18:00');
    await expect(page.getByRole('list', { name: 'Semana do plano' }).getByRole('listitem', { name: `${tomorrow} · Treino B` })).toBeVisible();
  });

  await test.step('no detalhe do exercício feito, a última vez com a carga e o 1RM estimado, e o link para o histórico (EXERCICIO-002 C02)', async () => {
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill('Agachamento livre');
    await main(page).getByRole('link', { name: /^Agachamento livre/ }).first().click();
    await expect(title(page, 'Agachamento livre')).toBeVisible();
    const last = page.getByRole('region', { name: 'Sua última vez' });
    await expect(last).toContainText(/\d+ de \S+ · 62,5 kg × 12/, SETTLED);
    // Epley: 62,5 × (1 + 12 ÷ 30) = 87,5.
    await expect(last).toContainText('1RM estimado: 87,5 kg');
    await last.getByRole('link', { name: 'Ver histórico' }).click();
    await expect(page.getByRole('main').getByText(/^Histórico · /)).toBeVisible();
    const done = page.getByRole('list', { name: 'Sessões' }).getByRole('listitem');
    await expect(done).toHaveCount(2);
    // The name the workout had when each session was done (EXERCICIO-005 C01, DIV-221).
    for (const i of [0, 1]) await expect(done.nth(i)).toContainText('Treino A');
    // The four records, the repetitions of the first session included, which the second only repeats (EXERCICIO-006 C02, DIV-220).
    for (const kind of ['Maior carga', '1RM estimado', 'Mais repetições', 'Maior volume']) await expect(main(page).locator('dl').getByText(kind, { exact: true })).toBeVisible();
  });
});
