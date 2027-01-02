// Journey 06 — The panel of the workout mode with more than one exercise, on a phone screen (module 04). Black box against
// the real dev environment (ADR-0066): Ana starts a workout of three exercises on the Health screen, goes on with the
// assistant, moves between the exercises, closes the page and comes back, skips one and asks how to do another. Only
// "Como fazer" calls the model, once, and what it writes is never compared: only the card the system draws.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IA-TREINO-002 · C03 Alvos grandes
//   RF-IA-TREINO-005 · C01 Como fazer
//   RF-IA-TREINO-006 · C02 Ir para outro exercício; C03 Pular exercício
//   RF-IA-TREINO-008 · C02 Reabrir o app
// Left out of RF-IA-TREINO-002: C04 (nothing seen from outside says that the screen stays on) and C05 (the browser of the
// journeys has no on-screen keyboard).
import { ANSWER, SETTLED, answered, buildWorkout, button, chat, main, nav, openAssistant, panel, watchAssistant, workouts } from '../../support/assistant.mjs';
import { expect, openSignIn, signInWithPassword, skipModuleTour, test, watchCommands } from '../../support/journey.mjs';

const EXERCISES = ['Supino reto com barra', 'Agachamento com halteres', 'Rosca direta'];
const [BENCH, SQUAT, CURL] = EXERCISES;
const PHONE = { width: 390, height: 844 };

/** The segment of an exercise in the progress bar of the panel. */
const segment = (page, number) => panel(page).getByRole('button', { name: `Exercício ${number} de 3: ${EXERCISES[number - 1]}`, exact: true });
/** The panel is on this exercise, at this set. */
const isAt = async (page, number, set) => {
  await expect(panel(page).getByRole('heading', { name: EXERCISES[number - 1] })).toBeVisible(SETTLED);
  await expect(panel(page)).toContainText(new RegExp(`Exercício ${number} de 3 · `));
  await expect(panel(page)).toContainText(new RegExp(`Série ${set} de \\d`));
};
const registerAndSkipRest = async (page) => {
  await button(page, 'Registrar série').click();
  await button(page, 'Pular descanso').click();
};

const heightOf = async (locator) => (await locator.boundingBox()).height;
/** Every button of the panel but the segments of the progress bar, whose touch area the approved StepProgress sets to 24. */
const expectLargeButtons = async (page) => {
  const buttons = panel(page).locator('button:not(ol button), a');
  expect(await buttons.count()).toBeGreaterThan(2);
  for (const each of await buttons.all()) {
    expect(await heightOf(each), await each.evaluate((el) => el.getAttribute('aria-label') ?? el.textContent)).toBeGreaterThanOrEqual(44);
  }
};
const fontSize = (locator) => locator.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));

test('[RF-IA-TREINO-002][RF-IA-TREINO-005][RF-IA-TREINO-006][RF-IA-TREINO-008] 06 treino com vários exercícios', async ({ page: first, env, accounts, context }) => {
  test.setTimeout(420_000);
  first.setDefaultTimeout(30_000);
  const ana = await accounts.create('Ana Teste');
  const saved = watchCommands(first);

  await test.step('pré-voo: um treino de três exercícios, começado na tela de Saúde', async () => {
    await openSignIn(first, env);
    await signInWithPassword(first, ana);
    await button(first, 'Aceitar e criar conta').click();
    await button(first, 'Criar família').click();
    await expect(first).toHaveURL(/\/home$/);
    await first.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(first).getByRole('link', { name: 'Saúde', exact: true }).click();
    await buildWorkout(first, 'Completo', EXERCISES);
    await workouts(first).filter({ hasText: 'Completo' }).click();
    await button(first, 'Iniciar este treino').click();
    await expect(button(first, 'Registrar série 1')).toBeVisible(SETTLED);
    await saved.settled();
    await first.setViewportSize(PHONE);
    await first.goto(`${env.appUrl}home`);
    await openAssistant(first);
    await button(first, 'Continuar com o assistente').click();
    await isAt(first, 1, 1);
  });

  await test.step('no celular, todo botão tem 44 ou mais, "−" e "+" têm 48, e "Registrar série" ocupa a largura com 56 (TREINO-002 C03)', async () => {
    await expectLargeButtons(first);
    for (const name of ['Diminuir carga', 'Aumentar carga', 'Diminuir repetições', 'Aumentar repetições']) {
      expect(await heightOf(button(first, name)), name).toBeGreaterThanOrEqual(48);
    }
    const register = await button(first, 'Registrar série').boundingBox();
    expect(register.height).toBeGreaterThanOrEqual(56);
    const around = await panel(first).evaluate((el) => {
      const style = getComputedStyle(el);
      return el.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
    });
    expect(Math.abs(register.width - around)).toBeLessThanOrEqual(1);
    // To be read at arm's length (RN-IA-TREINO-004).
    expect(await fontSize(panel(first).getByRole('heading', { name: BENCH }))).toBeGreaterThanOrEqual(22);
    for (const name of ['Carga', 'Repetições']) {
      expect(await fontSize(panel(first).getByRole('group', { name, exact: true }).locator('strong')), name).toBeGreaterThanOrEqual(24);
    }
  });

  await test.step('durante o descanso os botões seguem grandes (TREINO-002 C03)', async () => {
    await button(first, 'Registrar série').click();
    await expect(panel(first).getByRole('timer')).toBeVisible();
    await expectLargeButtons(first);
    await button(first, 'Pular descanso').click();
    await isAt(first, 1, 2);
  });

  await test.step('tocar em outro exercício na barra leva a ele, na primeira série por fazer, na ida e na volta (TREINO-006 C02)', async () => {
    await segment(first, 3).click();
    await isAt(first, 3, 1);
    await registerAndSkipRest(first);
    await isAt(first, 3, 2);
    await segment(first, 1).click();
    await isAt(first, 1, 2);
    await segment(first, 3).click();
    await isAt(first, 3, 2);
    await saved.settled();
  });

  const page = await context.newPage();
  await test.step('fechar a página e abrir de novo: a faixa aparece, e o painel reabre no mesmo exercício e na mesma série (TREINO-008 C02)', async () => {
    await first.close();
    page.setDefaultTimeout(30_000);
    // The tour the first page had no time to show opens here over the workout in progress (DIV-2962): closed as a person does.
    await skipModuleTour(page);
    await page.setViewportSize(PHONE);
    await page.goto(`${env.appUrl}home`);
    await openAssistant(page);
    await expect(page.getByText('Treino em andamento', { exact: true })).toBeVisible(SETTLED);
    await expect(panel(page)).toHaveCount(0);
    await button(page, 'Continuar com o assistente').click();
    await isAt(page, 3, 2);
  });

  const commands = watchCommands(page);
  const asked = watchAssistant(page);
  await test.step('"Pular" leva ao próximo e avisa "Exercício pulado"; "Desfazer" o põe de volta (TREINO-006 C03)', async () => {
    await segment(page, 1).click();
    await isAt(page, 1, 2);
    await button(page, 'Pular').click();
    await isAt(page, 2, 1);
    const notice = page.getByRole('status').filter({ hasText: 'Exercício pulado' });
    await expect(notice).toBeVisible();
    await notice.getByRole('button', { name: 'Desfazer' }).click();
    await segment(page, 1).click();
    await isAt(page, 1, 2);
    await expect(button(page, 'Registrar série')).toBeVisible();
  });

  await test.step('o pulado continua pulado depois de recarregar, e não há o que registrar nele (TREINO-006 C03)', async () => {
    await button(page, 'Pular').click();
    await isAt(page, 2, 1);
    await commands.settled();
    await page.reload();
    await button(page, 'Continuar com o assistente').click();
    await segment(page, 1).click();
    await expect(panel(page).getByRole('heading', { name: BENCH })).toBeVisible(SETTLED);
    await expect(panel(page)).toContainText('Exercício pulado');
    await expect(button(page, 'Registrar série')).toHaveCount(0);
    expect(asked()).toBe(0);
  });

  await test.step('"Como fazer" traz o guia do exercício do painel, com os músculos, o equipamento e os passos, e abre a tela dele (TREINO-005 C01)', async () => {
    await segment(page, 2).click();
    await isAt(page, 2, 1);
    await button(page, 'Como fazer').click();
    const open = chat(page).getByRole('link', { name: 'Abrir exercício' });
    await expect(open).toBeVisible(ANSWER);
    await answered(page);
    expect(asked()).toBe(1);
    const guide = chat(page).getByRole('region', { name: SQUAT });
    await expect(guide).toContainText(/Guia do exercício/i);
    await expect(guide).toContainText(SQUAT);
    await expect(guide).toContainText(/Quadríceps/i);
    await expect(guide).toContainText(/Halter/i);
    expect(await guide.getByRole('listitem').count()).toBeGreaterThan(1);
    await open.click();
    await expect(page.getByRole('heading', { level: 1, name: SQUAT })).toBeVisible(SETTLED);
    await expect(main(page).getByText(CURL)).toHaveCount(0);
  });
});
