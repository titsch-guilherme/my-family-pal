// Journey 11 of module 03 — Cycles of other sizes and a session out of order. Black box against the real dev environment
// (ADR-0066): one empty test account builds five workouts and a plan by structure, makes the cycle "A B C D E", then
// "A B C D folga A B C D folga", starts the Treino C while the Treino A is the next one, lifts more than its target in
// the session, and finds the workout as it was and the session with the load it did. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-TREINO-010   · C02 Exemplos de estrutura; C03 ciclo de <tamanho> dias (the outline, with 5 and 10 days; the
//                         8 days of "A B C folga A B C folga" are in journey 10)
//   RF-SAU-EXECUCAO-001 · C02 Iniciar outro treino
//   RF-SAU-TREINO-007   · C01 Registrar sessão; C02 Sessão com ajustes; C04 Registro rápido sem a execução; C05 Registro rápido de um dia
//                         anterior
//   RF-SAU-TREINO-003   · C06 Entra no plano por padrão; C08 Treino livre
//   RF-SAU-TREINO-017   · C01 Tirar do plano por estrutura
//   RF-SAU-TREINO-018   · C01 Tela de planos de treino; C02 Arquivar o plano ativo; C03 Escolher um plano guardado próprio
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const days = (page) => page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('listitem');
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const plan = (page) => page.getByRole('region', { name: 'Plano de treino ativo' });
/** Treinos livres: the workouts out of the active plan. */
const free = (page) => page.getByRole('list', { name: 'Treinos livres' }).getByRole('link');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const SETTLED = { timeout: 20_000 };
const CYCLE = ['Treino A', 'Treino B', 'Treino C', 'Folga', 'Treino A', 'Treino B', 'Treino C', 'Folga'];
const WORKOUTS = [['Treino A', 'Agachamento livre'], ['Treino B', 'Supino reto com barra'], ['Treino C', 'Remada curvada com barra'], ['Treino D', 'Pullover com halter'], ['Treino E', 'Levantamento terra']];

/** The name of each position of the cycle, in order: the workout, or "Folga". */
const cycle = async (page) => (await days(page).locator('p').filter({ hasText: /^(Treino [A-E]|Folga)$/ }).allInnerTexts());

/** Picks one exercise of the library into the workout being built and saves it with the name. */
const buildWorkout = async (page, name, exercise) => {
  await search(page).fill(exercise);
  await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  await page.getByRole('button', { name: /^Adicionar 1/ }).click();
  await page.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await page.getByRole('button', { name: 'Salvar' }).click();
};

/** Appends positions to the cycle, one by one, waiting for each to show up. */
const append = async (page, positions) => {
  for (const position of positions) {
    const count = await days(page).count();
    if (position === 'Folga') await page.getByRole('button', { name: 'Adicionar folga' }).click();
    else {
      await page.getByRole('button', { name: 'Adicionar treino' }).click();
      await dialog(page).getByRole('button', { name: 'Usar um treino que já existe' }).click();
      await dialog(page).getByRole('button', { name: new RegExp(`^${position} `) }).click();
    }
    await expect(days(page)).toHaveCount(count + 1, SETTLED);
  }
};

/** Opens "Registrar treino feito" from the actions of the workout at a position of the cycle. */
const openLog = async (page, index, workout) => {
  await days(page).nth(index).getByRole('link').click();
  await expect(page.getByRole('region', { name: 'Detalhe do dia' }).getByRole('heading', { name: workout })).toBeVisible();
  await page.getByRole('button', { name: 'Ações do treino' }).click();
  await dialog(page).getByRole('button', { name: /^Registrar como feito/ }).click();
  return page.getByRole('dialog', { name: 'Registrar treino feito' });
};

/** Takes the workout at a position of the cycle out of the plan. */
const takeOut = async (page, index, workout) => {
  await days(page).nth(index).getByRole('link').click();
  await expect(page.getByRole('region', { name: 'Detalhe do dia' }).getByRole('heading', { name: workout })).toBeVisible();
  await page.getByRole('button', { name: 'Ações do treino' }).click();
  await dialog(page).getByRole('button', { name: /^Tirar do plano/ }).click();
  const ask = page.getByRole('dialog', { name: `Tirar “${workout}” do plano?` }).or(page.getByRole('alertdialog', { name: `Tirar “${workout}” do plano?` }));
  await ask.getByRole('button', { name: 'Tirar do plano' }).click();
  await expect(page.getByText(`${workout} saiu do plano e está em Treinos livres.`)).toBeVisible();
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
};

/** Opens "Planos de treino" from the actions of the active plan. */
const openPlans = async (page) => {
  await page.getByRole('button', { name: 'Ações do plano de treino' }).click();
  await dialog(page).getByRole('link', { name: /^Planos de treino/ }).click();
  await expect(title(page, 'Planos de treino')).toBeVisible();
};

test('[RF-SAU-TREINO-010][RF-SAU-EXECUCAO-001][RF-SAU-TREINO-007][RF-SAU-TREINO-003][RF-SAU-TREINO-017][RF-SAU-TREINO-018] 11 ciclos e sessão fora de ordem', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Duda Teste');

  await test.step('pré-voo: conta vazia com a família, o Treino A, um plano por estrutura e os Treinos B a E', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await buildWorkout(page, ...WORKOUTS[0]);
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toBeVisible(SETTLED);
    await page.getByRole('button', { name: 'Criar plano de treino' }).click();
    await expect(dialog(page).getByRole('radio', { name: 'Por estrutura' })).toBeChecked();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Cinco treinos');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(plan(page)).toContainText('próximo: Dia 1, Treino A', SETTLED);
    for (const [name, exercise] of WORKOUTS.slice(1)) {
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

  await test.step('o ciclo "A B C D E": cinco posições, cinco treinos e nenhuma folga (TREINO-010 C02 e C03)', async () => {
    await expect(plan(page)).toContainText('Por estrutura · Ciclo de 5 dias · 5 treinos, 0 folgas · próximo: Dia 1, Treino A');
    expect(await cycle(page)).toEqual(['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Treino E']);
  });

  await test.step('o ciclo "A B C D folga A B C D folga": sem o Treino E, dez posições, oito treinos e duas folgas (TREINO-010 C02 e C03)', async () => {
    await days(page).nth(4).getByRole('link').click();
    await expect(page.getByRole('region', { name: 'Detalhe do dia' }).getByRole('heading', { name: 'Treino E' })).toBeVisible();
    await page.getByRole('button', { name: 'Ações do treino' }).click();
    await dialog(page).getByRole('button', { name: 'Excluir treino' }).click();
    await dialog(page).getByRole('button', { name: /^Excluir/ }).last().click();
    // The position of the deleted workout stays in the cycle as a rest day: "A B C D folga".
    await expect(plan(page)).toContainText('Ciclo de 5 dias · 4 treinos, 1 folga', SETTLED);
    expect(await cycle(page)).toEqual(['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Folga']);
    await append(page, ['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Folga']);
    await expect(plan(page)).toContainText('Por estrutura · Ciclo de 10 dias · 8 treinos, 2 folgas · próximo: Dia 1, Treino A');
    expect(await cycle(page)).toEqual(['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Folga', 'Treino A', 'Treino B', 'Treino C', 'Treino D', 'Folga']);
  });

  await test.step('com o Treino A como próximo, abrir o Treino C e iniciar começa a sessão no Treino C (EXECUCAO-001 C02)', async () => {
    await days(page).nth(2).getByRole('link').click();
    await expect(page.getByRole('region', { name: 'Detalhe do dia' }).getByRole('heading', { name: 'Treino C' })).toBeVisible();
    await expect(dayExercises(page).first()).toHaveText(/^Remada curvada com barra\s*3 × 12/);
    await page.getByRole('button', { name: 'Iniciar este treino' }).click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await expect(main(page).locator('strong').filter({ hasText: 'Treino C' })).toBeVisible();
  });

  await test.step('65 kg na sessão: a sessão guarda a carga feita e o treino continua 3 × 12 (TREINO-007 C02)', async () => {
    await page.getByRole('textbox', { name: 'Carga da série 1' }).fill('65');
    await page.getByRole('button', { name: 'Registrar série 1' }).click();
    await expect(page.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
    await page.getByRole('button', { name: 'Última página: resumo do treino' }).first().click();
    await page.getByRole('region', { name: 'Resumo do treino' }).getByRole('button', { name: 'Salvar treino' }).click();
    await page.getByRole('button', { name: 'Salvar assim' }).click();
    await expect(page.getByText(/^Treino salvo\. Próximo: /)).toBeVisible();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await days(page).nth(2).getByRole('link').click();
    await expect(page.getByRole('region', { name: 'Detalhe do dia' }).getByRole('heading', { name: 'Treino C' })).toBeVisible();
    await expect(dayExercises(page).first()).toHaveText(/^Remada curvada com barra\s*3 × 12/);
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill('Remada curvada com barra');
    await main(page).getByRole('link', { name: /^Remada curvada com barra/ }).first().click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    const last = page.getByRole('region', { name: 'Sua última vez' });
    await expect(last).toContainText(/\d+ de \S+ · 65 kg × 12/, SETTLED);
    await last.getByRole('link', { name: 'Ver histórico' }).click();
    await expect(page.getByRole('list', { name: 'Sessões' }).getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('list', { name: 'Sessões' }).getByRole('listitem').first()).toContainText('65 × 12');
  });

  await test.step('"Registrar como feito" no Dia 4: sem execução, o dia conta como feito hoje e o próximo pula a folga (TREINO-007 C04)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(plan(page)).toContainText('próximo: Dia 4, Treino D', SETTLED);
    // The session of the Treino C counts on its day (TREINO-007 C01).
    await expect(days(page).nth(2)).toContainText('hoje', SETTLED);
    const log = await openLog(page, 3, 'Treino D');
    await expect(log.getByText('Treino D · sem as séries. O Dia 4 conta como feito, e o próximo passa a ser o Dia 6.')).toBeVisible();
    await expect(log.getByRole('button', { name: /^Data/ })).toContainText('Hoje');
    await expect(log.getByLabel('Hora')).toHaveValue(/^\d{2}:\d{2}$/);
    await expect(log.getByLabel('Duração')).toHaveValue(/^\d+$/);
    await log.getByRole('button', { name: 'Registrar', exact: true }).click();
    await expect(page.getByText('Treino D registrado hoje. O próximo é o Dia 6.')).toBeVisible();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(plan(page)).toContainText('próximo: Dia 6, Treino A', SETTLED);
    await expect(days(page).nth(3)).toContainText('hoje', SETTLED);
  });

  await test.step('o Dia 6 registrado para ontem às 18:00: o dia mostra "ontem" (TREINO-007 C05)', async () => {
    const log = await openLog(page, 5, 'Treino A');
    await log.getByRole('button', { name: /^Data/ }).click();
    const calendar = page.getByRole('dialog', { name: 'Data' });
    await expect(calendar.getByText('Até hoje e no máximo 30 dias atrás.')).toBeVisible();
    await calendar.getByRole('button', { name: 'Ontem' }).click();
    await calendar.getByRole('button', { name: /^Usar / }).click();
    await log.getByLabel('Hora').fill('18:00');
    await log.getByRole('button', { name: 'Registrar', exact: true }).click();
    await expect(page.getByText('Treino A registrado ontem. O próximo é o Dia 7.')).toBeVisible();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(plan(page)).toContainText('próximo: Dia 7, Treino B', SETTLED);
    await expect(days(page).nth(5)).toContainText('ontem', SETTLED);
  });

  await test.step('um treino novo marcado "Treino livre" fica fora do plano, em Treinos livres (TREINO-003 C08)', async () => {
    await page.getByRole('button', { name: 'Adicionar treino' }).click();
    await tick(dialog(page).getByRole('checkbox', { name: /^Treino livre/ }));
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await buildWorkout(page, 'Treino F', 'Prancha');
    await expect(page.getByRole('region', { name: 'Detalhe do dia' }).getByRole('heading', { name: 'Treino F' })).toBeVisible(SETTLED);
    await expect(days(page)).toHaveCount(10, SETTLED);
    await openPlans(page);
    await expect(free(page).filter({ hasText: 'Treino F' })).toBeVisible(SETTLED);
  });

  await test.step('tirar o Treino D do plano: o ciclo encolhe, os dias seguintes mudam de número e ele fica em Treinos livres (TREINO-017 C01, TREINO-018 C01)', async () => {
    await nav(page).getByRole('link', { name: 'Treinos', exact: true }).click();
    await takeOut(page, 3, 'Treino D');
    await expect(plan(page)).toContainText('Ciclo de 9 dias · 7 treinos, 2 folgas', SETTLED);
    expect(await cycle(page)).toEqual(['Treino A', 'Treino B', 'Treino C', 'Folga', 'Treino A', 'Treino B', 'Treino C', 'Treino D', 'Folga']);
    await takeOut(page, 7, 'Treino D');
    await expect(plan(page)).toContainText('Ciclo de 8 dias · 6 treinos, 2 folgas · próximo: Dia 6, Treino B', SETTLED);
    expect(await cycle(page)).toEqual(CYCLE);
    await openPlans(page);
    const active = page.getByRole('region', { name: 'Plano de treino ativo' });
    await expect(active).toContainText('Cinco treinos');
    await expect(active).toContainText('Ciclo de 8 dias · 6 treinos, 2 folgas');
    // With what was done of it.
    await expect(free(page).filter({ hasText: 'Treino D' })).toContainText('hoje', SETTLED);
  });

  await test.step('arquivar o plano ativo: ele vai para os guardados e os treinos ficam livres (TREINO-018 C02)', async () => {
    await page.getByRole('region', { name: 'Plano de treino ativo' }).getByRole('button', { name: 'Arquivar' }).click();
    await page.getByRole('dialog', { name: 'Arquivar “Cinco treinos”?' }).getByRole('button', { name: 'Arquivar' }).click();
    await expect(page.getByText('Cinco treinos foi guardado. Os treinos dele estão em Treinos livres.')).toBeVisible();
    await expect(page.getByText('Sem plano de treino', { exact: true })).toBeVisible(SETTLED);
    await expect(page.getByRole('button', { name: 'Criar plano de treino' })).toBeVisible();
    for (const name of ['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Treino F']) await expect(free(page).filter({ hasText: name })).toBeVisible();
  });

  await test.step('com outro plano ativo, voltar ao guardado: os mesmos dias, e o outro vai para os guardados (TREINO-018 C03)', async () => {
    await page.getByRole('button', { name: 'Criar plano de treino' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Outro plano');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(plan(page)).toContainText('Outro plano', SETTLED);
    await openPlans(page);
    const saved = page.getByRole('list', { name: 'Planos guardados da família' }).getByRole('button');
    await expect(saved.filter({ hasText: 'Cinco treinos' })).toContainText('Você · Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas');
    await saved.filter({ hasText: 'Cinco treinos' }).click();
    await dialog(page).getByRole('button', { name: 'Usar este plano de treino' }).click();
    await expect(plan(page)).toContainText('Cinco treinos', SETTLED);
    await expect.poll(() => cycle(page), SETTLED).toEqual(CYCLE);
    await openPlans(page);
    await expect(saved.filter({ hasText: 'Outro plano' })).toBeVisible(SETTLED);
    await expect(saved.filter({ hasText: 'Cinco treinos' })).toHaveCount(0);
  });
});
