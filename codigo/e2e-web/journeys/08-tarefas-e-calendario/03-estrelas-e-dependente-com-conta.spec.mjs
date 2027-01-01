// Journey 03 — Stars and rewards, with a dependent who has an account: the adult gives stars, creates and redeems a
// reward; the dependent marks what is theirs, asks for a reward and reads the calendar without changing it. Black box
// against the real dev environment (ADR-0066): only the screens, with empty test accounts; nothing is mocked or
// intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-TAR-CALENDARIO-007 · C01 O que ele vê; C02 Só leitura
//   RF-TAR-ESTRELA-001 · C01 Tarefa com estrelas
//   RF-TAR-ESTRELA-002 · C01 Tarefa feita
//   RF-TAR-ESTRELA-003 · C01 Saldo e histórico
//   RF-TAR-ESTRELA-004 · C01 Criar uma recompensa; C02 Campos obrigatórios; C04 Excluir
//   RF-TAR-ESTRELA-005 · C01 Adulto resgata; C02 Dependente pede
//   RF-TAR-ESTRELA-006 · C01 Estrelas extras
//   RF-TAR-QUADRO-009 · C01 Marcar as próprias; C02 Pegar uma tarefa livre; C03 Sem criar nem mudar
import { expect, test, tick } from '../../support/journey.mjs';
import { acceptInvite, main, nav, notice, shareLink } from '../../support/nutrition.mjs';
import { addDependent, group, mark, newChore, newRoutine, openOnes, openTasks, options, question, row, save, sheet, startFamily, todayOf } from '../../support/tasks.mjs';

/** What changed on another device comes within 60 seconds (RNF-DESEMP-011). */
const OTHER_DEVICE = { timeout: 65_000 };
const balance = (page) => main(page).getByRole('region', { name: 'Saldo' });
const history = (page) => main(page).getByRole('list', { name: 'Histórico' }).getByRole('listitem');
const reward = (page, name) => main(page).getByRole('article', { name });
const openFromMenu = async (page, name) => {
  await openTasks(page);
  await page.getByRole('button', { name: 'Mais opções' }).click();
  await sheet(page, 'Mais opções').getByRole('link', { name: new RegExp(`^${name}`) }).click();
};
const openStarsOf = async (page, name) => {
  await openFromMenu(page, 'Estrelas');
  await main(page).getByRole('group', { name: 'De quem são as estrelas' }).getByRole('button', { name }).click();
  await expect(balance(page)).toContainText(`estrelas de ${name}`);
};

test('[RF-TAR-CALENDARIO-007][RF-TAR-ESTRELA-001][RF-TAR-ESTRELA-002][RF-TAR-ESTRELA-003][RF-TAR-ESTRELA-004][RF-TAR-ESTRELA-005][RF-TAR-ESTRELA-006][RF-TAR-QUADRO-009] 03 estrelas, recompensas e dependente com conta', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  const theoContext = await browser.newContext({ locale: 'pt-BR' });
  const theo = await theoContext.newPage();
  let link;
  let today;
  const maya = () => group(page, 'Maya');

  await test.step('pré-voo: Ana cria a família, com a Maya sem conta e o Theo, que vincula a conta dele', async () => {
    await startFamily(page, env, await accounts.create('Ana Teste'));
    await addDependent(page, 'Maya');
    await addDependent(page, 'Theo');
    link = await shareLink(page, 'Compartilhar convite de vínculo');
    await acceptInvite(theo, env, await accounts.create('Theo Teste'), link);
    today = await todayOf(page);
  });

  await test.step('a tarefa que vale estrelas diz quantas no quadro (ESTRELA-001 C01)', async () => {
    await openTasks(page);
    await newRoutine(page, { title: 'Arrumar a cama', members: ['Maya', 'Theo'], parts: ['Manhã'], stars: 2 });
    await expect(row(maya(), 'Arrumar a cama')).toContainText(/2 estrelas/);
  });

  await test.step('feita a tarefa, o saldo sobe e o histórico diz por quê (ESTRELA-002 C01)', async () => {
    await mark(maya(), 'Arrumar a cama');
    await openStarsOf(page, 'Maya');
    await expect(balance(page)).toContainText('2');
    await expect(history(page)).toHaveText([/Arrumar a cama.*(Agora|Hoje) · tarefa feita\+2/]);
  });

  await test.step('estrelas extras, com o motivo e quem deu; o histórico vem do mais novo para o mais antigo (ESTRELA-006 C01, ESTRELA-003 C01)', async () => {
    await page.getByRole('button', { name: 'Ajustar' }).click();
    const adjust = sheet(page, 'Ajustar estrelas de Maya');
    for (let n = 1; n < 5; n += 1) await adjust.getByRole('button', { name: 'Mais uma' }).click();
    await adjust.getByLabel('Motivo').fill('Ajudou a avó');
    await adjust.getByRole('button', { name: 'Dar 5 estrelas' }).click();
    await expect(notice(page, 'Maya ganhou 5 estrelas.')).toBeVisible();
    await expect(balance(page)).toContainText('7');
    await expect(history(page)).toHaveText([/Ajudou a avó.*ajuste de Ana Teste\+5/, /Arrumar a cama.*tarefa feita\+2/]);
  });

  await test.step('recompensa sem título nem custo não é criada (ESTRELA-004 C02)', async () => {
    await openFromMenu(page, 'Recompensas');
    await expect(page.getByRole('heading', { level: 1, name: 'Recompensas' })).toBeVisible();
    await page.getByRole('button', { name: 'Nova recompensa' }).click();
    await save(page);
    await expect(main(page)).toContainText('Escreva um título.');
    await expect(main(page)).toContainText('Informe o custo, de 1 a 1.000.');
  });

  await test.step('criada para o Theo e a Maya, aparece nas recompensas dos dois (ESTRELA-004 C01)', async () => {
    await page.getByLabel('Título', { exact: true }).fill('Escolher o filme');
    await page.getByLabel('Custo em estrelas').fill('5');
    const members = main(page).getByRole('group', { name: 'Para quem vale' });
    for (const [name, on] of [['Você', false], ['Maya', true], ['Theo', true]]) {
      const chip = members.getByRole('button', { name });
      if ((await chip.getAttribute('aria-pressed')) !== String(on)) await chip.click();
    }
    await save(page);
    await expect(reward(page, 'Escolher o filme')).toContainText('Maya e Theo');
    for (const name of ['Maya', 'Theo']) {
      await main(page).getByRole('group', { name: 'Para quem' }).getByRole('button', { name }).click();
      await expect(reward(page, 'Escolher o filme').getByRole('button', { name: 'Resgatar' })).toBeVisible();
    }
  });

  await test.step('o adulto resgata para a Maya: o saldo desce e o resgate entra no histórico (ESTRELA-005 C01)', async () => {
    await main(page).getByRole('group', { name: 'Para quem' }).getByRole('button', { name: 'Maya' }).click();
    await expect(reward(page, 'Escolher o filme')).toContainText('Já dá para resgatar');
    await reward(page, 'Escolher o filme').getByRole('button', { name: 'Resgatar' }).click();
    const ask = question(page, 'Resgatar para Maya?');
    await expect(ask).toContainText('“Escolher o filme” custa 5 estrelas. Maya tem 7 e fica com 2.');
    await ask.getByRole('button', { name: 'Resgatar' }).click();
    await expect(notice(page, 'Resgate feito. Maya ficou com 2 estrelas.')).toBeVisible();
    await openStarsOf(page, 'Maya');
    await expect(balance(page)).toContainText('2');
    await expect(history(page).first()).toHaveText(/Escolher o filme.*resgate feito por Ana Teste[-−]5/);
  });

  await test.step('Theo vê o próprio grupo e as livres, e marca a dele (QUADRO-009 C01)', async () => {
    await openTasks(page);
    await newChore(page, { title: 'Regar as plantas', open: true, date: today, stars: 3 });
    await expect(row(openOnes(page), 'Regar as plantas')).toBeVisible();
    await openTasks(theo);
    await expect(group(theo, 'Theo')).toBeVisible();
    await expect(main(theo).getByRole('region', { name: /^Tarefas de (Maya|Ana)/ })).toHaveCount(0);
    await expect(row(openOnes(theo), 'Regar as plantas')).toBeVisible(OTHER_DEVICE);
    await mark(group(theo, 'Theo'), 'Arrumar a cama');
  });

  await test.step('Theo marca a tarefa livre: conta para ele, com as estrelas (QUADRO-009 C02)', async () => {
    await mark(openOnes(theo), 'Regar as plantas');
    await expect(row(openOnes(theo), 'Regar as plantas')).toContainText('Feita por Theo');
  });

  await test.step('Theo não cria, não edita, não pula nem exclui (QUADRO-009 C03)', async () => {
    await expect(theo.getByRole('button', { name: 'Adicionar tarefa' })).toHaveCount(0);
    const opened = await options(theo, group(theo, 'Theo'), 'Arrumar a cama');
    await expect(opened.getByRole('button', { name: 'Desmarcar' })).toBeVisible();
    for (const name of ['Editar', 'Excluir', /^Pular desta vez/, /^Guardar na caixa/]) await expect(opened.getByRole('button', { name })).toHaveCount(0);
    await opened.getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('Theo pede a recompensa: fica aguardando um adulto, com as estrelas reservadas (ESTRELA-005 C02)', async () => {
    await theo.getByRole('link', { name: 'Minhas estrelas' }).click();
    await expect(balance(theo)).toContainText('5');
    await theo.getByRole('link', { name: 'Ver recompensas' }).click();
    await reward(theo, 'Escolher o filme').getByRole('button', { name: 'Pedir' }).click();
    const ask = question(theo, 'Pedir “Escolher o filme”?');
    await expect(ask).toContainText('Um adulto precisa aceitar. Até lá, 5 das suas 5 estrelas ficam reservadas.');
    await ask.getByRole('button', { name: 'Pedir' }).click();
    await expect(reward(theo, 'Escolher o filme')).toContainText('Aguardando um adulto');
    await expect(main(theo)).toContainText('5 reservadas');
  });

  await test.step('excluir a recompensa a tira da lista; o resgate antigo fica no histórico (ESTRELA-004 C04)', async () => {
    await openFromMenu(page, 'Recompensas');
    await page.getByRole('button', { name: 'Opções de Escolher o filme' }).click();
    await sheet(page, 'Escolher o filme').getByRole('button', { name: 'Excluir' }).click();
    await question(page, 'Excluir “Escolher o filme”?').getByRole('button', { name: 'Excluir' }).click();
    await expect(reward(page, 'Escolher o filme')).toHaveCount(0);
    await openStarsOf(page, 'Maya');
    await expect(history(page).first()).toContainText('Escolher o filme');
  });

  await test.step('pré-voo do calendário: um evento do Theo, um da família toda e um só da Ana', async () => {
    await nav(page).getByRole('link', { name: 'Calendário', exact: true }).click();
    for (const [title, people] of [['Natação', ['Theo']], ['Almoço em família', []], ['Reunião', ['Você']]]) {
      await page.getByRole('link', { name: 'Novo evento' }).click();
      await page.getByLabel('Título', { exact: true }).fill(title);
      await tick(main(page).getByRole('checkbox', { name: 'Dia inteiro' }));
      const chips = main(page).getByRole('group', { name: 'Participantes' }).getByRole('button');
      await expect(chips.first()).toBeVisible();
      for (const chip of await chips.all()) {
        const name = (await chip.innerText()).trim().split('\n').at(-1);
        if (((await chip.getAttribute('aria-pressed')) === 'true') !== people.includes(name)) await chip.click();
      }
      await save(page);
      await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
      await expect(main(page).getByRole('link', { name: new RegExp(title) })).toBeVisible();
    }
  });

  await test.step('no Calendário o Theo vê os dele e os da família, não o que é só da Ana (CALENDARIO-007 C01)', async () => {
    await nav(theo).getByRole('link', { name: 'Calendário', exact: true }).click();
    await expect(main(theo).getByRole('link', { name: /Natação/ })).toBeVisible(OTHER_DEVICE);
    await expect(main(theo).getByRole('link', { name: /Almoço em família/ })).toBeVisible(OTHER_DEVICE);
    await expect(main(theo)).not.toContainText('Reunião');
  });

  await test.step('e só lê: não cria, não edita nem exclui (CALENDARIO-007 C02)', async () => {
    await expect(theo.getByRole('link', { name: 'Novo evento' })).toHaveCount(0);
    await main(theo).getByRole('link', { name: /Natação/ }).click();
    const opened = sheet(theo, 'Natação');
    await expect(opened).toContainText('Criado por Ana Teste. Para mudar, fale com um adulto da família.');
    for (const name of ['Editar', 'Excluir']) await expect(opened.getByRole('button', { name })).toHaveCount(0);
  });

  await theoContext.close();
});
