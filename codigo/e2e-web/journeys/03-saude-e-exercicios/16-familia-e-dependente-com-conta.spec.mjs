// Journey 16 of module 03 — What each one of a family may see and change. Black box against the real dev environment
// (ADR-0066): Ana creates the family with two dependents, Theo, who links his own account, and Lia, who has none, and
// invites Bruno, another adult. Carla has a family of her own. Ana sets the training defaults of Lia, does a workout of hers and copies her plan to
// Bruno, who finds it without her sessions and reads her history. Theo does and records what is his, and reaches nothing
// of the others, not even by the address. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-TREINO-008    · C03 Quem não é responsável
//   RF-SAU-TREINO-016    · C01 Copiar para outro adulto; C04 Sem permissão
//   RF-SAU-TREINO-019    · C05 Responsável define os do dependente; C07 Outro adulto não muda os padrões (what the app
//                          offers; the refusal of the service has its own tests)
//   RF-SAU-EXERCICIO-005 · C03 Histórico de outro membro
//   RF-SAU-EXECUCAO-010  · C02 Dependente com conta
//   RF-SAU-OBJETIVO-007  · C03 Dependente com conta vinculada
//   RF-SAU-PROGRESSO-003 · C02 Dependente com conta vinculada
//   RF-SAU-PROGRESSO-006 · C02 Dependente com conta registra o próprio; C03 Dependente não registra de outro;
//                          C04 Quem não é da família (what the app offers; the refusal of the service has its own tests)
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const whoseWorkouts = (page) => page.getByRole('group', { name: 'De quem são os treinos' });
const whoseData = (page) => page.getByRole('group', { name: 'De quem são os dados' });
const dayExercise = (page, name) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem').filter({ hasText: name });
const activePlan = (page) => page.getByRole('region', { name: 'Plano de treino ativo' });
const members = (page) => page.getByRole('link', { name: /Conta Google ·|Menor de idade|Convite|É dependente/ });
const tokenOf = (url) => new URL(url).pathname.split('/').pop();
const SETTLED = { timeout: 20_000 };

/** Opens a section of Saúde at its root: "Saúde" alone goes back to where the person was in it. */
const section = async (page, name) => {
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
  await nav(page).getByRole('link', { name, exact: true }).click();
  await expect(title(page, name)).toBeVisible();
};
const refuseCookies = (page) => page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
const shareLink = async (page, name) => {
  await button(page, name).click();
  const field = dialog(page).getByRole('textbox', { name: 'Link do convite' });
  await expect(field).toHaveValue(/\/invite\//);
  const url = await field.inputValue();
  await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
  return url;
};
const signInTo = async (page, env, account, path) => {
  await page.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(path)}`);
  await signInWithPassword(page, account);
};
/** Adds a dependent to the family and gives the address of the profile. */
const addDependent = async (page, name) => {
  await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
  await page.getByRole('link', { name: 'Adicionar membro' }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await tick(page.getByRole('checkbox', { name: /É dependente/ }));
  await button(page, 'Adicionar à família').click();
  await expect(page).toHaveURL(/\/family\/members\//);
  return page.url();
};
/** Makes a workout of one exercise for whoever is chosen in Treinos, and opens it. */
const buildWorkout = async (page, name, exercise) => {
  await button(page, 'Novo treino').click();
  const sheet = page.getByRole('dialog', { name: 'Novo treino' });
  await sheet.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await button(sheet, 'Escolher exercícios').click();
  await search(page).fill(exercise);
  await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  await page.getByRole('button', { name: /^Adicionar 1/ }).click();
  await button(page, 'Salvar').click();
  await main(page).getByRole('link', { name: new RegExp(`^${name}`) }).first().click(SETTLED);
  await expect(dayExercise(page, exercise)).toHaveCount(1, SETTLED);
};
/** Does the first set of the workout on screen and saves it. */
const doWorkout = async (page, exercise, kilos) => {
  await button(page, 'Iniciar este treino').click();
  await expect(title(page, exercise)).toBeVisible();
  if (kilos) await page.getByRole('textbox', { name: 'Carga da série 1' }).fill(kilos);
  await button(page, 'Registrar série 1').click();
  await button(page, 'Última página: resumo do treino').first().click();
  await button(page, 'Salvar treino').click();
  await dialog(page).getByRole('button', { name: 'Salvar assim' }).click();
  await expect(title(page, 'Treinos')).toBeVisible();
  await expect(page.getByText('Treino em andamento')).toHaveCount(0);
};

test('[RF-SAU-TREINO-008][RF-SAU-TREINO-016][RF-SAU-TREINO-019][RF-SAU-EXERCICIO-005][RF-SAU-EXECUCAO-010][RF-SAU-OBJETIVO-007][RF-SAU-PROGRESSO-003][RF-SAU-PROGRESSO-006] 16 família e dependente com conta', async ({ page, env, accounts, browser }) => {
  test.setTimeout(480_000);
  const [admin, adult, theo] = [await accounts.create('Ana Teste'), await accounts.create('Bruno Teste'), await accounts.create('Theo Teste')];
  const outsider = await accounts.create('Carla Teste');
  const brunoContext = await browser.newContext({ locale: 'pt-BR' });
  const theoContext = await browser.newContext({ locale: 'pt-BR' });
  const bruno = await brunoContext.newPage();
  const own = await theoContext.newPage();
  for (const p of [page, bruno, own]) p.setDefaultTimeout(30_000);
  let lia = '';
  let ana = '';
  const at = (path) => new URL(path, env.appUrl).href;

  await test.step('Ana cria a família com Theo e Lia; Bruno aceita o convite e Theo vincula a conta', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await refuseCookies(page);
    await addDependent(page, 'Theo');
    const link = await shareLink(page, 'Compartilhar convite de vínculo');
    lia = await addDependent(page, 'Lia');
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Bruno');
    const invite = await shareLink(page, 'Compartilhar convite');
    await signInTo(bruno, env, adult, `/invite/${tokenOf(invite)}?accept=1`);
    await expect(bruno).toHaveURL(/\/home$/, SETTLED);
    await refuseCookies(bruno);
    await signInTo(own, env, theo, `/invite/${tokenOf(link)}`);
    await button(own, 'Vincular conta').click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await refuseCookies(own);
  });

  await test.step('Ana define 2 séries nos padrões da Lia: valem nos treinos da Lia, e os da Ana não mudam (TREINO-019 C05)', async () => {
    await page.goto(lia);
    await main(page).getByRole('button', { name: /^Padrões de treino/ }).click();
    const sheet = page.getByRole('dialog', { name: 'Padrões de treino' });
    await sheet.getByRole('textbox', { name: 'Séries', exact: true }).fill('2');
    await button(sheet, 'Salvar').click();
    await expect(sheet).toHaveCount(0);
    await section(page, 'Treinos');
    await whoseWorkouts(page).getByRole('link', { name: 'Lia' }).click();
    await buildWorkout(page, 'Treino da Lia', 'Flexão de braços');
    await expect(dayExercise(page, 'Flexão de braços')).toContainText('2 × 12');
    await section(page, 'Treinos');
    await whoseWorkouts(page).getByRole('link', { name: 'Você' }).click();
    await buildWorkout(page, 'Força da Ana', 'Supino reto com barra');
    await expect(dayExercise(page, 'Supino reto com barra')).toContainText('3 × 12');
  });

  await test.step('no perfil do Bruno, adulto, a Ana não encontra "Padrões de treino" (TREINO-019 C07)', async () => {
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await members(page).filter({ hasText: 'Bruno' }).click(SETTLED);
    await expect(page.getByRole('heading', { name: /^Bruno/ }).first()).toBeVisible();
    await expect(main(page).getByRole('button', { name: /^Remover/ }).first()).toBeVisible();
    await expect(main(page).getByText('Padrões de treino')).toHaveCount(0);
  });

  await test.step('Ana treina e copia o plano dela para o Bruno: ele recebe o plano e o treino, sem as sessões dela (TREINO-016 C01)', async () => {
    await section(page, 'Treinos');
    await main(page).getByRole('link', { name: /^Força da Ana/ }).first().click();
    await doWorkout(page, 'Supino reto com barra', '40');
    await button(page, 'Criar plano de treino').click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Plano da Ana');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(activePlan(page)).toContainText('Plano da Ana', SETTLED);
    await button(page, 'Ações do plano de treino').click();
    await dialog(page).getByRole('button', { name: /^Copiar para…/ }).click();
    const copy = page.getByRole('dialog', { name: 'Copiar “Plano da Ana” para…' });
    await tick(copy.getByRole('radio', { name: /^Bruno/ }));
    await button(copy, 'Copiar').click();
    await expect(page.getByText('Plano de treino copiado para Bruno. As mudanças daqui em diante não se propagam.')).toBeVisible();
    await section(bruno, 'Treinos');
    await expect(async () => {
      await bruno.reload();
      await expect(activePlan(bruno)).toContainText('Plano da Ana', { timeout: 8_000 });
    }).toPass({ timeout: 40_000 });
    // The plan says who built it when it was not its owner.
    await expect(activePlan(bruno)).toContainText('montado por Ana');
    const workout = main(bruno).getByRole('link', { name: /Força da Ana/ }).first();
    await expect(workout).toBeVisible();
    await expect(workout).not.toContainText('hoje');
    // Where the copy came from is not on the screen: it is in what the service answers.
    const read = bruno.waitForResponse((r) => r.url().includes('/queries/GetWorkout?') && r.ok());
    await bruno.reload();
    expect((await (await read).json()).copiedFrom).toEqual(expect.any(String));
  });

  await test.step('Bruno, adulto, lê o histórico da Ana no exercício; o dele está vazio (EXERCICIO-005 C03)', async () => {
    await whoseWorkouts(bruno).getByRole('link', { name: 'Ana' }).click();
    await expect(bruno).toHaveURL(/member=/);
    ana = new URL(bruno.url()).searchParams.get('member');
    await bruno.goto(at(`workouts/exercises/barbell-bench-press/history?member=${ana}`));
    await expect(bruno.getByText(/^Histórico · Ana/)).toBeVisible(SETTLED);
    await expect(bruno.getByRole('list', { name: 'Sessões' }).getByRole('listitem')).toHaveCount(1, SETTLED);
    await expect(bruno.getByRole('list', { name: 'Sessões' }).getByRole('listitem')).toContainText('40 × 12');
    await bruno.goto(at('workouts/exercises/barbell-bench-press/history'));
    await expect(bruno.getByText('Histórico · você')).toBeVisible(SETTLED);
    await expect(bruno.getByRole('list', { name: 'Sessões' })).toHaveCount(0);
  });

  await test.step('Theo inicia e salva a própria sessão, e nada oferece excluir a que salvou (EXECUCAO-010 C02)', async () => {
    await section(own, 'Treinos');
    await buildWorkout(own, 'Treino do Theo', 'Flexão de braços');
    await doWorkout(own, 'Flexão de braços');
    await expect(main(own).getByRole('link', { name: /^Treino do Theo/ }).first()).toContainText('hoje', SETTLED);
    await own.goto(at('workouts/exercises/push-up/history'));
    await expect(own.getByRole('list', { name: 'Sessões' }).getByRole('listitem')).toHaveCount(1, SETTLED);
    await expect(own.getByRole('button', { name: /Excluir/ })).toHaveCount(0);
  });

  await test.step('"Copiar para…" só oferece o próprio Theo (TREINO-016 C04)', async () => {
    await section(own, 'Treinos');
    await main(own).getByRole('link', { name: /^Treino do Theo/ }).first().click();
    await button(own, 'Ações do treino').click();
    await dialog(own).getByRole('button', { name: /^Copiar para…/ }).click();
    const copy = own.getByRole('dialog', { name: 'Copiar “Treino do Theo” para…' });
    await expect(copy.getByRole('radio')).toHaveCount(1);
    await expect(copy.getByRole('radio', { name: /Ana|Bruno|Lia/ })).toHaveCount(0);
  });

  await test.step('nem pelo endereço o Theo chega aos treinos da Lia ou ao histórico da Ana (TREINO-008 C03, EXERCICIO-005 C03)', async () => {
    const liaId = new URL(lia).pathname.split('/').pop();
    await own.goto(at(`workouts?member=${liaId}`));
    await expect(main(own).getByRole('link', { name: /^Treino do Theo/ }).first()).toBeVisible(SETTLED);
    await expect(own.getByText('Treino da Lia')).toHaveCount(0);
    await expect(whoseWorkouts(own)).toHaveCount(0);
    await own.goto(at(`workouts/exercises/barbell-bench-press/history?member=${ana}`));
    // Someone the Theo's family does not show: an error, never the history of another person nor his own (DIV-2144).
    await expect(own.getByRole('heading', { name: 'Não foi possível carregar' })).toBeVisible(SETTLED);
    await expect(own.getByText('40 × 12')).toHaveCount(0);
  });

  await test.step('Theo registra o próprio peso, mas não corrige o registro (PROGRESSO-006 C02, PROGRESSO-003 C02)', async () => {
    await section(own, 'Medidas');
    await button(own, 'Registrar medida').click();
    const sheet = own.getByRole('dialog', { name: 'Registrar medida' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('50');
    const sent = own.waitForResponse((r) => r.request().method() === 'POST' && /\/commands\/\w*Progress\w*$/.test(r.url()));
    await button(sheet, 'Salvar registro').click();
    expect((await sent).ok()).toBe(true);
    await main(own).getByRole('link', { name: /^Peso .* 50,0 kg$/ }).click(SETTLED);
    const entries = own.getByRole('list', { name: 'Registros' });
    await expect(entries.getByRole('listitem')).toHaveCount(1, SETTLED);
    await expect(entries.getByRole('button')).toHaveCount(0);
    await expect(own.getByText('Você pode registrar o seu progresso. Para corrigir ou excluir um registro, peça ao seu responsável.')).toBeVisible();
  });

  await test.step('Theo cria e altera o próprio objetivo (OBJETIVO-007 C03)', async () => {
    await main(own).getByRole('link', { name: 'Criar objetivo de peso' }).click();
    await expect(own.getByRole('textbox', { name: 'Valor de partida' })).toHaveValue('50,0');
    await own.getByRole('textbox', { name: 'Alvo' }).fill('52');
    await button(own, 'Criar objetivo').click();
    await main(own).getByRole('link', { name: /^Chegar a 52 kg/ }).click(SETTLED);
    await button(own, 'Mais ações').click();
    await dialog(own).getByRole('link', { name: 'Editar nome, alvo ou prazo' }).click();
    await own.getByRole('textbox', { name: 'Alvo' }).fill('53');
    await button(own, 'Salvar').click();
    await main(own).getByRole('link', { name: /^Chegar a 52 kg/ }).click(SETTLED);
    await expect(own.getByRole('group', { name: 'Alvo' }).or(main(own).locator('dl > div').filter({ hasText: 'Alvo' })).first()).toContainText('53', SETTLED);
  });

  await test.step('nas medidas, o Theo só escolhe a si, e o endereço da Ana mostra as dele (PROGRESSO-006 C03)', async () => {
    await own.goto(at(`measurements?member=${ana}`));
    await expect(title(own, 'Medidas')).toBeVisible(SETTLED);
    await expect(main(own).getByRole('link', { name: /^Peso .* 50,0 kg$/ })).toBeVisible(SETTLED);
    await expect(whoseData(own).getByRole('link', { name: /Ana|Bruno|Lia/ })).toHaveCount(0);
  });

  await test.step('Ana registra o peso do Theo: para ele, o registro diz quem fez (PROGRESSO-006 C01, PROGRESSO-002)', async () => {
    await section(page, 'Medidas');
    await whoseData(page).getByRole('link', { name: /^Theo/ }).click();
    await expect(main(page).getByRole('link', { name: /^Peso .* 50,0 kg$/ })).toBeVisible(SETTLED);
    await button(page, 'Registrar medida').click();
    const sheet = page.getByRole('dialog', { name: 'Registrar medida' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('51');
    await button(sheet, 'Salvar registro').click();
    const entries = (of) => of.getByRole('list', { name: 'Registros' }).getByRole('listitem');
    for (const [who, author] of [[page, 'registrado por você'], [own, 'registrado por Ana']]) {
      const weight = main(who).getByRole('link', { name: /^Peso .* 51,0 kg$/ });
      // The Theo has the list open since before: another person's record comes with the next read.
      await expect(async () => {
        if (who === own) await own.reload();
        await expect(weight).toBeVisible({ timeout: 8_000 });
      }).toPass({ timeout: 40_000 });
      await weight.click();
      await expect(entries(who).filter({ hasText: '51,0' })).toContainText(author, SETTLED);
      // What the Theo recorded himself has no author on it.
      await expect(entries(who).filter({ hasText: '50,0' })).not.toContainText('registrado por');
    }
  });

  await test.step('Carla, de outra família, abre as medidas da Ana pelo endereço e só chega às dela, vazias (PROGRESSO-006 C04)', async () => {
    const carlaContext = await browser.newContext({ locale: 'pt-BR' });
    const carla = await carlaContext.newPage();
    carla.setDefaultTimeout(30_000);
    await openSignIn(carla, env);
    await signInWithPassword(carla, outsider);
    await button(carla, 'Aceitar e criar conta').click();
    await button(carla, 'Criar família').click();
    await expect(carla).toHaveURL(/\/home$/, SETTLED);
    await carla.goto(at(`measurements?member=${ana}`));
    await expect(title(carla, 'Medidas')).toBeVisible(SETTLED);
    await expect(button(carla, 'Registrar medida').first()).toBeVisible(SETTLED);
    await expect(carla.getByText(/\bAna\b/)).toHaveCount(0);
    await expect(whoseData(carla).getByRole('link')).toHaveCount(1);
    await expect(main(carla).getByRole('link', { name: /50,0 kg/ })).toHaveCount(0);
    await carlaContext.close();
  });

  await brunoContext.close();
  await theoContext.close();
});
