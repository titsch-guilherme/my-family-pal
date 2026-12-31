// Journey 04 — The workout mode of the assistant (module 04). Black box against the real dev environment (ADR-0066): Ana
// makes a workout with a barbell and a dumbbell exercise, puts it in her plan, starts it from the card of the
// conversation and does it on the panel; then she leads the workout of Lia, a dependent. Almost everything is touched on
// the panel, which never calls the model: only three requests of the journey do.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IA-TREINO-001 · C02 Treino de hoje com botão; C03 Sessão já em andamento; C05 Sair do modo
//   RF-IA-TREINO-002 · C01 O que o painel mostra; C02 Sempre à vista; C06 Mesma sessão da tela de execução;
//                      C07 Treino de dependente
//   RF-IA-TREINO-003 · C01 Um toque; C02 Ajustar antes de registrar; C07 Desfazer; C08 O toque não chama o modelo;
//                      C09 O treino mudou enquanto o assistente respondia
//   RF-IA-TREINO-004 · C01 Começa sozinho; C02 Ajustar e pular; C03 Fim do descanso (o painel)
//   RF-IA-TREINO-007 · C01 Todas as séries feitas; C02 Concluir pelo painel; C06 Opções de atualizar o treino
// Left out of RF-IA-TREINO-002: C03 (the requirement asks for 56 by 56, the approved component for 44 and 48), C04 (nothing
// seen from outside says that the screen stays on) and C05 (there is no phone keyboard here).
import { expect, openSignIn, signInWithPassword, test, tick, watchCommands } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('listitem');
const chat = (page) => page.getByRole('log', { name: 'Assistente' });
const field = (page) => page.getByRole('textbox', { name: 'Mensagem para o assistente' });
const panel = (page) => page.getByRole('region', { name: 'Treino em andamento' });
const value = (page, name) => panel(page).getByRole('group', { name, exact: true });
const whose = (page, name) => page.getByRole('group', { name: 'De quem são os treinos' }).getByRole('link', { name, exact: true });
const register = (page) => panel(page).getByRole('button', { name: 'Registrar série', exact: true });
const rest = (page) => panel(page).getByRole('timer');

/** A whole answer of the model: many times what a screen takes. */
const ANSWER = { timeout: 90_000 };
const SETTLED = { timeout: 20_000 };
const BARBELL = 'Supino reto com barra';
const DUMBBELL = 'Agachamento com halteres';

/** The requests that reach the assistant, watched from outside (no interception). */
const watchAssistant = (page) => {
  let count = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && /\/agent\/v1\/commands\/SendMessage$/.test(request.url())) count += 1;
  });
  return () => count;
};

const openAssistant = async (page) => {
  await nav(page).getByRole('link', { name: 'Assistente', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
};

const ask = async (page, text) => {
  await field(page).fill(text);
  await button(page, 'Enviar').click();
};

/** The answer ended: "Enviar" is back where "Parar" was. */
const answered = (page) => expect(button(page, 'Parar')).toBeHidden(ANSWER);

/** Makes a workout from "Novo treino" with exercises of the library, and saves it. */
const buildWorkout = async (page, name, exercises) => {
  await main(page).getByRole('button', { name: 'Novo treino' }).click();
  await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
  for (const exercise of exercises) {
    await page.getByRole('searchbox', { name: 'Buscar exercício' }).fill(exercise);
    await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  }
  await page.getByRole('button', { name: new RegExp(`^Adicionar ${exercises.length}`) }).click();
  await page.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await button(page, 'Salvar').click();
  await expect(workouts(page).filter({ hasText: name })).toBeVisible(SETTLED);
};

/** What a value of the panel shows, as a number. */
const shown = async (page, name) => Number(/\d+(?:,\d+)?/.exec(await value(page, name).innerText())?.[0].replace(',', '.'));

/** Registers the set on screen and leaves the rest, when there is one. */
const registerAndSkipRest = async (page) => {
  await register(page).click();
  const skip = panel(page).getByRole('button', { name: 'Pular descanso' });
  const over = panel(page).getByRole('button', { name: 'Concluir treino' });
  await expect(skip.or(over)).toBeVisible();
  if (await skip.isVisible()) await skip.click();
};

test('[RF-IA-TREINO-001][RF-IA-TREINO-002][RF-IA-TREINO-003][RF-IA-TREINO-004][RF-IA-TREINO-007] 04 modo treino', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const ana = await accounts.create('Ana Teste');
  const commands = watchCommands(page);
  const asked = watchAssistant(page);

  await test.step('pré-voo: a família com a dependente Lia, um treino da Ana no plano e um da Lia', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, ana);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await button(page, 'Adicionar à família').click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await buildWorkout(page, 'Puxar 1', [BARBELL, DUMBBELL]);
    await button(page, 'Criar plano de treino').click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Plano da Ana');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('region', { name: 'Plano de treino ativo' })).toContainText('próximo: Dia 1, Puxar 1', SETTLED);
    await whose(page, 'Lia').click();
    await buildWorkout(page, 'Treino da Lia', [BARBELL]);
    await commands.settled();
  });

  await test.step('"Qual é meu treino de hoje?" traz o cartão com o nome, os exercícios e "Começar treino"; nada começa antes do toque (TREINO-001 C02)', async () => {
    await openAssistant(page);
    await ask(page, 'Qual é meu treino de hoje?');
    const start = chat(page).getByRole('button', { name: 'Começar treino' });
    await expect(start).toBeVisible(ANSWER);
    await answered(page);
    await expect(chat(page).getByText('Treino de hoje', { exact: true })).toBeVisible();
    await expect(chat(page).getByText('Puxar 1', { exact: true }).first()).toBeVisible();
    await expect(chat(page).getByText(BARBELL).first()).toBeVisible();
    await expect(panel(page)).toHaveCount(0);
    await start.click();
    await expect(panel(page)).toBeVisible(SETTLED);
  });

  await test.step('o painel diz o exercício, a série, a carga e as repetições, onde a pessoa está e há quanto tempo (TREINO-002 C01)', async () => {
    await expect(panel(page)).toContainText(BARBELL);
    await expect(panel(page)).toContainText(/Série 1 de \d/);
    await expect(panel(page)).toContainText(/Exercício 1 de 2 · \d{2}:\d{2} de treino/);
    await expect(value(page, 'Carga')).toBeVisible();
    await expect(value(page, 'Repetições')).toBeVisible();
  });

  let load = 0;
  const before = asked();
  await test.step('"+" e "−" mudam a carga da barra de 2,5 em 2,5 kg, e as repetições de uma em uma (TREINO-003 C02)', async () => {
    const [kg, reps] = [await shown(page, 'Carga'), await shown(page, 'Repetições')];
    for (let steps = 0; steps < 2; steps += 1) await button(page, 'Aumentar carga').click();
    await expect.poll(() => shown(page, 'Carga')).toBe(kg + 5);
    await button(page, 'Diminuir carga').click();
    await expect.poll(() => shown(page, 'Carga')).toBe(kg + 2.5);
    await button(page, 'Diminuir repetições').click();
    await expect.poll(() => shown(page, 'Repetições')).toBe(reps - 1);
    await button(page, 'Aumentar repetições').click();
    await expect.poll(() => shown(page, 'Repetições')).toBe(reps);
    load = kg + 2.5;
  });

  await test.step('um toque registra a série e o descanso começa sozinho, com a próxima série; dá para ajustar e pular (TREINO-003 C01, TREINO-004 C01 e C02)', async () => {
    await register(page).click();
    await expect(rest(page)).toBeVisible();
    await expect(panel(page)).toContainText(/Depois: série 2 · /);
    const seconds = async () => {
      const [, minutes, left] = /(\d+):(\d{2})/.exec(await rest(page).innerText());
      return Number(minutes) * 60 + Number(left);
    };
    const first = await seconds();
    await expect.poll(seconds).toBeLessThan(first);
    const now = await seconds();
    await button(page, 'Mais 15 segundos').click();
    await expect.poll(seconds).toBeGreaterThan(now + 5);
    // Down to nothing: the rest ends by itself, and the set to register is back (TREINO-004 C03).
    for (let left = await seconds(); left > 20; left = await seconds()) await button(page, 'Menos 15 segundos').click();
    await expect(register(page)).toBeVisible({ timeout: 40_000 });
    await expect(panel(page)).toContainText(/Série 2 de \d/);
  });

  await test.step('nada do que foi tocado no painel chamou o assistente (TREINO-003 C08)', async () => {
    await commands.settled();
    expect(before).toBeGreaterThan(0);
    expect(asked()).toBe(before);
  });

  await test.step('a tela de execução mostra a série do painel, e o que é registrado nela aparece no painel (TREINO-002 C06)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    // The screen keeps the member seen last.
    await whose(page, 'Você').click();
    await page.getByRole('status').filter({ hasText: 'Treino em andamento' }).getByRole('link', { name: 'Continuar' }).click();
    await expect(button(page, 'Corrigir série 1')).toBeVisible(SETTLED);
    await expect(main(page)).toContainText(String(load).replace('.', ','));
    await page.getByRole('textbox', { name: 'Carga da série 2' }).fill('5');
    await button(page, 'Registrar série 2').click();
    await expect(button(page, 'Corrigir série 2')).toBeVisible();
    await button(page, 'Pular descanso').click();
    await commands.settled();
    await page.getByRole('link', { name: /^Sair da execução/ }).click();
  });

  await test.step('com a sessão em andamento o assistente mostra a faixa; "Continuar com o assistente" abre o painel onde ela está (TREINO-001 C03)', async () => {
    // Opened again, as who comes back later: the strip is not the panel left open before.
    await page.goto(`${env.appUrl}home`);
    await openAssistant(page);
    await expect(page.getByText('Treino em andamento', { exact: true })).toBeVisible(SETTLED);
    await expect(main(page).getByText('Puxar 1', { exact: true }).last()).toBeVisible();
    await button(page, 'Continuar com o assistente').click();
    await expect(panel(page)).toContainText(/Série 3 de \d/);
  });

  await test.step('"Sair do modo treino" deixa a faixa com "Voltar ao treino", sem perder nada (TREINO-001 C05)', async () => {
    await button(page, 'Sair do modo treino').click();
    await expect(panel(page)).toHaveCount(0);
    await button(page, 'Voltar ao treino').click();
    await expect(panel(page)).toContainText(/Série 3 de \d/);
  });

  await test.step('uma série dita na conversa traz "Desfazer"; o toque a deixa por fazer e o painel volta para ela (TREINO-003 C07)', async () => {
    await ask(page, 'fiz 10 com 30');
    const undo = chat(page).getByRole('button', { name: 'Desfazer', exact: true });
    await expect(undo).toBeVisible(ANSWER);
    await answered(page);
    await expect(panel(page)).not.toContainText(/Série 3 de \d/, SETTLED);
    await undo.click();
    await expect(chat(page).getByText('Desfeito', { exact: true })).toBeVisible(SETTLED);
    await expect(panel(page)).toContainText(/Série 3 de \d/, SETTLED);
  });

  await test.step('com a conversa maior que a tela, o painel segue à vista, acima do campo (TREINO-002 C02)', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(panel(page)).toBeInViewport({ ratio: 1 });
    await chat(page).getByText('fiz 10 com 30').scrollIntoViewIfNeeded();
    await expect(panel(page)).toBeInViewport({ ratio: 1 });
    const [box, typed] = [await panel(page).boundingBox(), await field(page).boundingBox()];
    expect(box.y + box.height).toBeLessThanOrEqual(typed.y + 1);
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  await test.step('a série registrada no painel enquanto o assistente responde vale, e o pedido da conversa não é aplicado (TREINO-003 C09)', async () => {
    await ask(page, 'fiz 9 com 25');
    await register(page).click();
    await expect(chat(page).getByText('Nada foi registrado: o treino mudou enquanto eu respondia.')).toBeVisible(ANSWER);
    await answered(page);
  });

  await test.step('nos halteres o passo da carga é de 1 kg (TREINO-003 C02)', async () => {
    const skip = button(page, 'Pular descanso');
    if (await skip.isVisible()) await skip.click();
    while (!(await panel(page).innerText()).includes(DUMBBELL)) await registerAndSkipRest(page);
    await expect(panel(page)).toContainText(/Exercício 2 de 2/);
    const kg = await shown(page, 'Carga');
    await button(page, 'Aumentar carga').click();
    await expect.poll(() => shown(page, 'Carga')).toBe(kg + 1);
  });

  await test.step('na última série o botão passa a ser "Concluir treino"; o toque salva, fecha o modo e mostra o resumo na conversa (TREINO-007 C01, C02 e C06)', async () => {
    const finish = button(page, 'Concluir treino');
    while (!(await finish.isVisible())) await registerAndSkipRest(page);
    await expect(register(page)).toHaveCount(0);
    await finish.click();
    await expect(chat(page).getByText('Treino concluído', { exact: true })).toBeVisible(SETTLED);
    for (const label of [/^Duração$/, /^Volume$/, /^Séries$/]) await expect(chat(page).getByRole('term').filter({ hasText: label })).toBeVisible();
    await expect(panel(page)).toHaveCount(0);
    await chat(page).getByRole('link', { name: 'Abrir resumo' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Treino concluído' })).toBeVisible(SETTLED);
    // The load went up on the panel, so the option has to be there, and nothing of the plan changes without the person's touch.
    await expect(main(page).getByRole('checkbox', { name: 'Usar as cargas de hoje como alvo' })).not.toBeChecked(SETTLED);
  });

  await test.step('no treino da dependente, o painel diz "Treino de Lia" o tempo todo (TREINO-002 C07)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await whose(page, 'Lia').click();
    await workouts(page).filter({ hasText: 'Treino da Lia' }).click();
    await button(page, 'Iniciar este treino').click();
    await expect(page.getByText(/Lia · registrado por você$/)).toBeVisible();
    await commands.settled();
    await page.goto(`${env.appUrl}home`);
    await openAssistant(page);
    await button(page, 'Continuar com o assistente').click();
    await expect(panel(page).getByText('Treino de Lia', { exact: true })).toBeVisible();
    await register(page).click();
    await expect(rest(page)).toBeVisible();
    await expect(panel(page).getByText('Treino de Lia', { exact: true })).toBeVisible();
  });
});
