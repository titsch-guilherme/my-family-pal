// Journey 01 — The board and the routines. A new family reads what a routine and a chore are, creates its first tasks
// and lives a day on the board: marks, filters, searches, skips, changes, runs the timer, celebrates and deletes.
// Black box against the real dev environment (ADR-0066): only the screens, with empty test accounts; nothing is
// mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-TAR-HABITO-001 · C01 Mês do hábito
//   RF-TAR-HABITO-004 · C01 Contagem até o fim
//   RF-TAR-QUADRO-001 · C01 Um grupo por membro; C02 Progresso do dia; C03 Escolher um membro no celular; C04
//     Mostrar só uma parte do dia; C07 Família sem tarefas
//   RF-TAR-QUADRO-002 · C01 Dia seguinte; C03 Voltar para hoje; C04 Semana
//   RF-TAR-QUADRO-003 · C01 Esconder concluídas; C02 Esconder um membro
//   RF-TAR-QUADRO-004 · C01 Achar pelo nome; C02 Nada encontrado
//   RF-TAR-QUADRO-005 · C01 Marcar com um toque; C02 Desmarcar; C03 Marcar para outra pessoa
//   RF-TAR-QUADRO-006 · C01 Pular; C02 Desfazer
//   RF-TAR-QUADRO-007 · C01 Só esta vez; C02 Desta em diante
//   RF-TAR-QUADRO-008 · C01 Excluir a repetição; C02 Excluir tudo
//   RF-TAR-QUADRO-010 · C01 Última tarefa do dia
//   RF-TAR-ROTINA-001 · C01 Rotina diária; C02 Dias da semana; C04 Campos obrigatórios
//   RF-TAR-ROTINA-002 · C01 No dia seguinte ela volta limpa
//   RF-TAR-ROTINA-003 · C01 Cada um marca a sua
import { expect, test } from '../../support/journey.mjs';
import { main, notice } from '../../support/nutrition.mjs';
import { addDependent, backToToday, circle, dayNumber, choose, fillTask, goTo, group, mark, newChore, newRoutine, openTasks, options, plus, question, row, save, sheet, startFamily, todayOf, unmark, weekday } from '../../support/tasks.mjs';

test('[RF-TAR-HABITO-001][RF-TAR-HABITO-004][RF-TAR-QUADRO-001][RF-TAR-QUADRO-002][RF-TAR-QUADRO-003][RF-TAR-QUADRO-004][RF-TAR-QUADRO-005][RF-TAR-QUADRO-006][RF-TAR-QUADRO-007][RF-TAR-QUADRO-008][RF-TAR-QUADRO-010][RF-TAR-ROTINA-001][RF-TAR-ROTINA-002][RF-TAR-ROTINA-003] 01 o quadro do dia e as rotinas', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  let today;
  const bruno = () => group(page, 'Bruno Teste');
  const maya = () => group(page, 'Maya');

  await test.step('pré-voo: conta de teste vazia, família e a dependente Maya, sem conta', async () => {
    await startFamily(page, env, await accounts.create('Bruno Teste'));
    await addDependent(page, 'Maya');
    today = await todayOf(page);
  });

  await test.step('família sem tarefas: explica os dois tipos e oferece criar o primeiro de cada (QUADRO-001 C07)', async () => {
    await openTasks(page);
    await expect(main(page).getByRole('heading', { name: 'Comece pela primeira tarefa' })).toBeVisible();
    await expect(main(page)).toContainText('se passar em branco, volta na próxima vez');
    await expect(main(page)).toContainText('fica pendente até alguém fazer');
    await expect(main(page).getByRole('link', { name: 'Criar uma tarefa doméstica' })).toBeVisible();
    await main(page).getByRole('link', { name: 'Criar uma rotina' }).click();
  });

  await test.step('sem título e sem membro nada é salvo e os campos ficam indicados (ROTINA-001 C04)', async () => {
    await fillTask(page, { members: [] });
    await save(page);
    await expect(main(page)).toContainText('Escreva um título.');
    await expect(main(page)).toContainText('Escolha pelo menos um membro.');
    await expect(page.getByRole('heading', { level: 1, name: 'Nova rotina' })).toBeVisible();
  });

  await test.step('rotina de todo dia, de manhã, do Bruno e da Maya, com início ontem (ROTINA-001 C01)', async () => {
    await fillTask(page, { title: 'Escovar os dentes', members: ['Você', 'Maya'], parts: ['Manhã'], date: plus(today, -1) });
    await save(page);
    await expect(bruno()).toBeVisible();
  });

  await test.step('a de ontem, em branco, não ficou para trás: hoje há uma só, por fazer (ROTINA-002 C01)', async () => {
    for (const member of [bruno(), maya()]) {
      await expect(row(member, 'Escovar os dentes')).toHaveCount(1);
      await expect(circle(member, 'Escovar os dentes')).not.toBeChecked();
      await expect(member).not.toContainText(/Pendentes|Desde/);
    }
  });

  await test.step('rotina só em dois dias da semana, à noite (ROTINA-001 C02)', async () => {
    await newRoutine(page, { title: 'Estudar inglês', members: ['Você'], unit: 'semanas', weekdays: [weekday(today), weekday(plus(today, 2))], parts: ['Noite'] });
    await expect(row(bruno(), 'Estudar inglês')).toBeVisible();
    await expect(maya()).not.toContainText('Estudar inglês');
    await goTo(page, today, plus(today, 1));
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
    await expect(row(bruno(), 'Estudar inglês')).toHaveCount(0);
    await goTo(page, plus(today, 1), plus(today, 2));
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
    await expect(bruno()).toContainText(/Noite.*Estudar inglês/);
    await backToToday(page);
  });

  await test.step('mais tarefas para o quadro: de hoje, pendente, livre e uma rotina com um minuto', async () => {
    await newRoutine(page, { title: 'Alongar', members: ['Você'], parts: ['Tarde'], minutes: 1 });
    await newChore(page, { title: 'Levar o lixo', members: ['Você'], date: today, repeat: true, unit: 'semanas', weekdays: [weekday(today)] });
    await newChore(page, { title: 'Revisar o carro', members: ['Você'], date: plus(today, -2) });
    await newChore(page, { title: 'Regar as plantas', open: true, date: today });
  });

  await test.step('as livres primeiro; depois um grupo por membro, com as pendências, as do dia e as rotinas por parte do dia (QUADRO-001 C01)', async () => {
    await expect(main(page).getByRole('region').filter({ has: page.getByRole('heading', { level: 2 }) }).getByRole('heading', { level: 2 })).toHaveText(['Livres', /^Bruno/, /^Maya/]);
    await expect(bruno()).toContainText('0 de 5');
    await expect(maya()).toContainText('0 de 1');
    await expect(bruno().getByRole('heading', { level: 3 })).toHaveText(['Pendentes', 'Hoje', 'Manhã', 'Tarde', 'Noite']);
    await expect(bruno()).toContainText(/Pendentes.*Revisar o carro.*Hoje.*Levar o lixo.*Manhã.*Escovar os dentes.*Tarde.*Alongar.*Noite.*Estudar inglês/);
  });

  await test.step('um toque marca, com quem e quando; o progresso anda e a da Maya continua por fazer (QUADRO-005 C01, QUADRO-001 C02, ROTINA-003 C01)', async () => {
    await mark(bruno(), 'Escovar os dentes');
    await expect(bruno()).toContainText('1 de 5');
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
    await expect(circle(maya(), 'Escovar os dentes')).not.toBeChecked();
    await expect(maya()).toContainText('0 de 1');
    const opened = await options(page, bruno(), 'Escovar os dentes');
    await expect(opened).toContainText('Feita por Bruno Teste');
    await expect(opened).toContainText(/Marcada por Bruno Teste, hoje às \d+h/);
    await opened.getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('outro toque desmarca (QUADRO-005 C02)', async () => {
    await unmark(bruno(), 'Escovar os dentes');
    await expect(bruno()).toContainText('0 de 5');
    await mark(bruno(), 'Escovar os dentes');
  });

  await test.step('o adulto marca a da Maya: conta para ela e guarda quem marcou (QUADRO-005 C03)', async () => {
    await mark(maya(), 'Escovar os dentes');
    await expect(maya()).toContainText('1 de 1');
    const opened = await options(page, maya(), 'Escovar os dentes');
    await expect(opened).toContainText('Feita por Maya');
    await expect(opened).toContainText(/Marcada por Bruno Teste, hoje às/);
    await opened.getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('esconder a manhã tira as rotinas dela, sem mudar o progresso (QUADRO-001 C04)', async () => {
    await bruno().getByRole('button', { name: /^Manhã/ }).click();
    await expect(row(bruno(), 'Escovar os dentes')).toHaveCount(0);
    await expect(bruno()).toContainText('1 de 5');
    await bruno().getByRole('button', { name: /^Manhã/ }).click();
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
  });

  await test.step('no celular, tocar na Maya mostra só o grupo dela (QUADRO-001 C03)', async () => {
    const before = page.viewportSize();
    await page.setViewportSize({ width: 390, height: 844 });
    await main(page).getByRole('group', { name: 'De quem são as tarefas' }).getByRole('button', { name: 'Maya' }).click();
    await expect(maya()).toBeVisible();
    await expect(bruno()).toBeHidden();
    await main(page).getByRole('group', { name: 'De quem são as tarefas' }).getByRole('button', { name: 'Todos' }).click();
    await expect(bruno()).toBeVisible();
    await page.setViewportSize(before);
  });

  await test.step('filtro: sem as concluídas o progresso fica igual; sem a Maya o grupo dela some (QUADRO-003 C01, C02)', async () => {
    await mark(bruno(), 'Estudar inglês');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    const filter = sheet(page, 'O que mostrar');
    await filter.getByRole('checkbox', { name: 'Concluídas' }).locator('xpath=ancestor::label').click();
    await filter.getByRole('button', { name: 'Mostrar tarefas' }).click();
    await expect(row(bruno(), 'Escovar os dentes')).toHaveCount(0);
    await expect(row(bruno(), 'Estudar inglês')).toHaveCount(0);
    await expect(row(bruno(), 'Levar o lixo')).toBeVisible();
    await expect(bruno()).toContainText('2 de 5');
    await main(page).getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
    await page.getByRole('button', { name: 'Filtrar' }).click();
    await filter.getByRole('checkbox', { name: 'Maya' }).locator('xpath=ancestor::label').click();
    await filter.getByRole('button', { name: 'Mostrar tarefas' }).click();
    await expect(maya()).toHaveCount(0);
    await expect(bruno()).toBeVisible();
    await main(page).getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(maya()).toBeVisible();
  });

  await test.step('amanhã mostra o previsto, sem as pendências de hoje; "Hoje" volta (QUADRO-002 C01, C03)', async () => {
    await goTo(page, today, plus(today, 1));
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
    await expect(main(page)).not.toContainText('Revisar o carro');
    await backToToday(page);
    await expect(row(bruno(), 'Revisar o carro')).toBeVisible();
  });

  await test.step('a semana tem sete dias, de domingo a sábado, com as tarefas de cada um (QUADRO-002 C04)', async () => {
    await main(page).getByRole('button', { name: 'Semana', exact: true }).click();
    const week = main(page).getByRole('table');
    await expect(week.getByRole('columnheader')).toHaveCount(8);
    await expect(week.getByRole('columnheader').nth(1)).toContainText(/^dom/i);
    await expect(week.getByRole('columnheader').nth(7)).toContainText(/^sáb/i);
    await expect(week.locator('th[aria-current="date"]')).toContainText(dayNumber(today));
    await expect(week.getByRole('row', { name: /Bruno/ })).toContainText('Levar o lixo');
    await expect(week.getByRole('row', { name: /Maya/ })).toContainText('Escovar os dentes');
    await main(page).getByRole('button', { name: 'Dia', exact: true }).click();
    await expect(bruno()).toBeVisible();
  });

  await test.step('a busca acha pelo nome, com o tipo, de quem é e a próxima data (QUADRO-004 C01)', async () => {
    await page.getByRole('link', { name: 'Buscar tarefa' }).click();
    await page.getByRole('searchbox').fill('lixo');
    await expect(main(page).getByRole('list', { name: 'Buscar tarefa' }).getByRole('link')).toHaveText([/Levar o lixo.*Tarefa doméstica · Bruno Teste · próxima: hoje/]);
  });

  await test.step('sem nada com o nome, oferece criar uma tarefa com ele (QUADRO-004 C02)', async () => {
    await page.getByRole('searchbox').fill('Trocar a lâmpada');
    await expect(page.getByRole('heading', { name: 'Nada com esse nome' })).toBeVisible();
    await page.getByRole('link', { name: 'Criar “Trocar a lâmpada”' }).click();
    await expect(page.getByLabel('Título', { exact: true })).toHaveValue('Trocar a lâmpada');
    await save(page);
    await expect(row(bruno(), 'Trocar a lâmpada')).toBeVisible();
  });

  await test.step('excluir a que não se repete pede confirmação e a tira do quadro', async () => {
    await choose(page, bruno(), 'Trocar a lâmpada', 'Excluir');
    await question(page, 'Excluir “Trocar a lâmpada”?').getByRole('button', { name: 'Excluir', exact: true }).click();
    await expect(row(bruno(), 'Trocar a lâmpada')).toHaveCount(0);
  });

  await test.step('pular tira da conta do dia e ela volta na próxima semana; desfazer a traz de volta (QUADRO-006 C01, C02)', async () => {
    await choose(page, bruno(), 'Levar o lixo', /^Pular desta vez/);
    await expect(row(bruno(), 'Levar o lixo')).toContainText('Pulada');
    await expect(bruno()).toContainText('2 de 4');
    await goTo(page, today, plus(today, 7));
    await expect(circle(bruno(), 'Levar o lixo').or(row(bruno(), 'Levar o lixo')).first()).toBeVisible();
    await expect(row(bruno(), 'Levar o lixo')).not.toContainText('Pulada');
    await backToToday(page);
    await choose(page, bruno(), 'Levar o lixo', /^Desfazer pulo/);
    await expect(circle(bruno(), 'Levar o lixo')).not.toBeChecked();
    await expect(bruno()).toContainText('2 de 5');
  });

  await test.step('mudar só esta passa a de hoje para amanhã; as próximas ficam no mesmo dia da semana (QUADRO-007 C01)', async () => {
    await choose(page, bruno(), 'Levar o lixo', 'Editar');
    await fillTask(page, { date: plus(today, 1) });
    await save(page);
    await question(page, 'Mudar qual delas?').getByRole('button', { name: 'Só esta, de hoje' }).click();
    await expect(row(bruno(), 'Levar o lixo')).toHaveCount(0);
    await goTo(page, today, plus(today, 1));
    await expect(row(bruno(), 'Levar o lixo')).toBeVisible();
    await goTo(page, plus(today, 1), plus(today, 7));
    await expect(row(bruno(), 'Levar o lixo')).toBeVisible();
  });

  await test.step('mudar o dia da semana vale desta em diante, sem mexer no que já passou (QUADRO-007 C02)', async () => {
    await choose(page, bruno(), 'Levar o lixo', 'Editar');
    await fillTask(page, { weekdays: [weekday(plus(today, 9))] });
    await save(page);
    await question(page, 'Mudar a repetição?').getByRole('button', { name: 'Mudar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Tarefas', exact: true })).toBeVisible();
    await expect(row(bruno(), 'Levar o lixo')).toHaveCount(0);
    await goTo(page, plus(today, 7), plus(today, 9));
    await expect(row(bruno(), 'Levar o lixo')).toBeVisible();
    await backToToday(page);
    await goTo(page, today, plus(today, 1));
    await expect(row(bruno(), 'Levar o lixo')).toBeVisible();
    await backToToday(page);
  });

  await test.step('o cronômetro conta até o fim, avisa e oferece marcar (HABITO-004 C01)', async () => {
    await bruno().getByRole('link', { name: 'Cronômetro de Alongar' }).click();
    await page.getByRole('button', { name: 'Começar' }).click();
    await expect(page.getByRole('timer')).toContainText('faltam');
    await expect(page.getByRole('timer')).toContainText('tempo encerrado', { timeout: 75_000 });
    await expect(main(page)).toContainText('O tempo acabou. A tarefa só fica feita quando você marcar.');
    await page.getByRole('button', { name: 'Marcar como feita' }).click();
    await expect(circle(bruno(), 'Alongar')).toBeChecked();
  });

  await test.step('a última do dia mostra a comemoração no grupo (QUADRO-010 C01)', async () => {
    await expect(bruno()).toContainText('3 de 4');
    await expect(bruno()).not.toContainText('Tudo feito hoje!');
    await mark(bruno(), 'Revisar o carro');
    await expect(bruno()).toContainText('Tudo feito hoje!');
    await expect(bruno()).toContainText('4 de 4, Bruno Teste.');
  });

  await test.step('o mês da rotina mostra os dias feitos e o total (HABITO-001 C01)', async () => {
    await choose(page, bruno(), 'Escovar os dentes', /^Histórico/);
    await expect(page.getByRole('heading', { level: 1, name: 'Escovar os dentes' })).toBeVisible();
    await expect(main(page)).toContainText('No mês1 dia');
    await expect(main(page).getByLabel(`Dia ${dayNumber(today)}, feito`, { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Voltar' }).click();
  });

  await test.step('excluir esta e as próximas: some a partir de hoje e ontem continua no quadro (QUADRO-008 C01)', async () => {
    await unmark(bruno(), 'Escovar os dentes');
    await choose(page, bruno(), 'Escovar os dentes', 'Excluir');
    await question(page, 'Excluir “Escovar os dentes”?').getByRole('button', { name: 'Esta e as próximas' }).click();
    await expect(notice(page, '“Escovar os dentes” não aparece mais a partir de hoje.')).toBeVisible();
    await expect(row(bruno(), 'Escovar os dentes')).toHaveCount(0);
    await goTo(page, today, plus(today, -1));
    await expect(row(bruno(), 'Escovar os dentes')).toBeVisible();
    await backToToday(page);
  });

  await test.step('excluir tudo: a tarefa some, com o que já foi feito (QUADRO-008 C02)', async () => {
    await choose(page, bruno(), 'Alongar', 'Excluir');
    await question(page, 'Excluir “Alongar”?').getByRole('button', { name: 'Excluir tudo' }).click();
    await question(page, 'Excluir tudo de “Alongar”?').getByRole('button', { name: 'Excluir tudo' }).click();
    await expect(row(bruno(), 'Alongar')).toHaveCount(0);
    await page.getByRole('link', { name: 'Buscar tarefa' }).click();
    await page.getByRole('searchbox').fill('Alongar');
    await expect(page.getByRole('heading', { name: 'Nada com esse nome' })).toBeVisible();
  });
});
